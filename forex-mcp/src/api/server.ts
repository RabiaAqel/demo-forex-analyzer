// src/api/server.ts
import express, { Request, Response } from 'express';
import { config } from '../config/config';
import { AlphaVantageProvider } from '../data-providers/alpha-vantage-provider';
import { CommoditiesProvider, CommodityType, CommodityInterval } from '../data-providers/commodities-provider';
import { MCPProtocol } from '../mcp/protocol';
import { LLMService } from '../llm/llm-service';

// Initialize Express app
const app = express();
app.use(express.json());

// Initialize providers and services
const alphaVantageProvider = new AlphaVantageProvider();
const commoditiesProvider = new CommoditiesProvider();
const mcpProtocol = new MCPProtocol();
const llmService = new LLMService(mcpProtocol);

// Type definitions for request bodies
interface ForexRequest {
  baseCurrency: string;
  quoteCurrency: string;
  query: string;
  llmProvider?: string;
}

interface CommodityRequest {
  commodityType: CommodityType;
  interval?: CommodityInterval;
  query: string;
  llmProvider?: string;
}

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  const alphaVantageConfigured = !!config.alphaVantage.apiKey;
  
  res.status(200).json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    services: {
      alphaVantage: alphaVantageConfigured ? 'CONFIGURED' : 'NOT_CONFIGURED',
      openai: !!config.openai?.apiKey ? 'CONFIGURED' : 'NOT_CONFIGURED',
      claude: !!config.claude?.apiKey ? 'CONFIGURED' : 'NOT_CONFIGURED'
    }
  });
});
// Endpoint to analyze forex data with MCP and LLM
app.post('/api/forex/analyze', async (req: Request<{}, {}, ForexRequest>, res: Response) => {
  try {
    // Set a timeout for the entire operation
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Request timed out')), 25000)
    );
    
    // Your existing code to process the request
    const analysisPromise = async () => {
      const { baseCurrency, quoteCurrency, query, llmProvider } = req.body;
      
      console.log(`Alpha Vantage API Key configured: ${!!config.alphaVantage.apiKey}`);
      
      // Get current exchange rate
      const exchangeRateContext = await alphaVantageProvider.getCurrentExchangeRate(
        baseCurrency, 
        quoteCurrency
      );
      
      // Add to MCP context
      mcpProtocol.addContext(exchangeRateContext);
      
      // Get historical data
      const historicalContext = await alphaVantageProvider.getHistoricalData(
        baseCurrency,
        quoteCurrency,
        'daily'
      );
      
      // Add to MCP context
      mcpProtocol.addContext(historicalContext);
      
      // Process with LLM
      const llmResponse = await llmService.processQuery(query, llmProvider);
      
      return {
        baseCurrency,
        quoteCurrency,
        query,
        response: llmResponse,
        currentRate: exchangeRateContext.data,
        historicalData: historicalContext.historical,
        timestamp: new Date().toISOString()
      };
    };
    
    // Race between timeout and actual processing
    const result = await Promise.race([analysisPromise(), timeoutPromise]);
     res.json(result);
  } catch (error) {
    console.error('Error processing request:', error);
     res.status(500).json({ 
      error: 'Server error', 
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
});

// Endpoint to get MCP formatted message for forex data
app.post('/api/forex/mcp-context', async (req: Request<{}, {}, ForexRequest>, res: Response): Promise<void> => {
  try {
    const { baseCurrency, quoteCurrency, query } = req.body;
    
    if (!baseCurrency || !quoteCurrency || !query) {
      res.status(400).json({ error: 'Missing required parameters' });
      return;
    }
    
    // Get current exchange rate
    const exchangeRateContext = await alphaVantageProvider.getCurrentExchangeRate(
      baseCurrency, 
      quoteCurrency
    );
    mcpProtocol.addContext(exchangeRateContext);
    
    // Get historical data
    const historicalContext = await alphaVantageProvider.getHistoricalData(
      baseCurrency,
      quoteCurrency,
      'daily'
    );
    mcpProtocol.addContext(historicalContext);
    
    // Create and format MCP message
    const mcpMessage = mcpProtocol.createMessage(query);
    const formattedMessage = mcpProtocol.formatForLLM(mcpMessage);
    
    // Return the formatted message
    res.json({
      mcpFormattedMessage: formattedMessage,
      rawData: {
        currentRate: exchangeRateContext.data,
        historical: historicalContext.historical
      }
    });
  } catch (error) {
    console.error('Error processing request:', error);
    res.status(500).json({ 
      error: 'Server error', 
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
});

// Endpoint to analyze commodity data with MCP and LLM
app.post('/api/commodity/analyze', async (req: Request<{}, {}, CommodityRequest>, res: Response): Promise<void> => {
  try {
    // Set a timeout for the entire operation
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Request timed out')), 25000)
    );
    
    // Process the request
    const analysisPromise = async () => {
      const { commodityType, interval, query, llmProvider } = req.body;
      
      if (!commodityType || !query) {
        throw new Error('Missing required parameters: commodityType and query are required');
      }
      
      console.log(`Analyzing commodity: ${commodityType}`);
      
      // Get commodity data
      const commodityContext = await commoditiesProvider.getCommodityData(
        commodityType,
        interval
      );
      
      // Add to MCP context
      mcpProtocol.addContext(commodityContext);
      
      // Process with LLM
      const llmResponse = await llmService.processQuery(query, llmProvider);
      
      return {
        commodityType,
        commodityName: commodityContext.commodityName,
        query,
        response: llmResponse,
        currentPrice: commodityContext.data,
        historicalData: commodityContext.historical,
        timestamp: new Date().toISOString()
      };
    };
    
    // Race between timeout and actual processing
    const result = await Promise.race([analysisPromise(), timeoutPromise]);
    res.json(result); // No return keyword
  } catch (error) {
    console.error('Error processing request:', error);
    res.status(500).json({ 
      error: 'Server error', 
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
});

// Endpoint to get MCP formatted message for commodity data
app.post('/api/commodity/mcp-context', async (req: Request<{}, {}, CommodityRequest>, res: Response): Promise<void> => {
  try {
    const { commodityType, interval, query } = req.body;
    
    if (!commodityType || !query) {
      res.status(400).json({ error: 'Missing required parameters: commodityType and query are required' });
      return;
    }
    
    // Get commodity data
    const commodityContext = await commoditiesProvider.getCommodityData(
      commodityType,
      interval
    );
    mcpProtocol.addContext(commodityContext);
    
    // Create and format MCP message
    const mcpMessage = mcpProtocol.createMessage(query);
    const formattedMessage = mcpProtocol.formatForLLM(mcpMessage);
    
    // Return the formatted message
    res.json({
      mcpFormattedMessage: formattedMessage,
      rawData: {
        currentPrice: commodityContext.data,
        historical: commodityContext.historical
      }
    });
  } catch (error) {
    console.error('Error processing request:', error);
    res.status(500).json({ 
      error: 'Server error', 
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
});

// Endpoint to get supported commodity types
app.get('/api/commodity/types', (req: Request, res: Response): void => {
  try {
    // Get all available commodity types with their names
    const commodityTypes = Object.keys(CommodityType).map(key => ({
      type: key,
      name: CommodityType[key as keyof typeof CommodityType]
    }));
    
    res.json({
      commodityTypes
    });
  } catch (error) {
    console.error('Error fetching commodity types:', error);
    res.status(500).json({ 
      error: 'Server error', 
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
});

// Start the server
const PORT = config.app.port;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;