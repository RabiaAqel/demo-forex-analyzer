// src/services/api.ts
import axios from 'axios';

/**
 * Current rate data structure for forex
 */
export interface CurrentRateData {
  bid: number;
  ask: number;
  spread: number;
  time: string;
}

/**
 * Historical price point structure for forex
 */
export interface PricePoint {
  time: string;
  bid: number;
  ask: number;
}

/**
 * Historical data structure for forex
 */
export interface HistoricalData {
  prices: PricePoint[];
  period: string;
}

/**
 * Analysis result from the API for forex
 */
export interface ForexAnalysisResult {
  baseCurrency: string;
  quoteCurrency: string;
  query: string;
  response: string;
  currentRate: CurrentRateData;
  historicalData?: HistoricalData;
  timestamp: string;
}

/**
 * MCP context response from the API for forex
 */
export interface ForexMCPContextResponse {
  mcpFormattedMessage: string;
  rawData: {
    currentRate: CurrentRateData;
    historical?: HistoricalData;
  };
}

/**
 * Current price data structure for commodities
 */
export interface CommodityPriceData {
  price: number;
  bid?: number;
  ask?: number;
  time: string;
  unit: string;
}

/**
 * Historical price point for commodities
 */
export interface CommodityPricePoint {
  time: string;
  value: number;
}

/**
 * Historical data structure for commodities
 */
export interface CommodityHistoricalData {
  prices: CommodityPricePoint[];
  period: string;
}

/**
 * Analysis result from the API for commodities
 */
export interface CommodityAnalysisResult {
  commodityType: string;
  commodityName: string;
  query: string;
  response: string;
  currentPrice: CommodityPriceData;
  historicalData?: CommodityHistoricalData;
  timestamp: string;
}

/**
 * MCP context response from the API for commodities
 */
export interface CommodityMCPContextResponse {
  mcpFormattedMessage: string;
  rawData: {
    currentPrice: CommodityPriceData;
    historical?: CommodityHistoricalData;
  };
}

// Creating axios instance with default configuration
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

/**
 * Analyze forex data using direct LLM integration
 * @param baseCurrency - Base currency code (e.g., 'EUR')
 * @param quoteCurrency - Quote currency code (e.g., 'USD')
 * @param query - The forex analysis question
 * @param llmProvider - The LLM provider to use ('openai' or 'claude')
 * @returns Promise resolving to the analysis response
 */
export const analyzeForex = async (
  baseCurrency: string, 
  quoteCurrency: string, 
  query: string, 
  llmProvider: string = 'openai'
): Promise<ForexAnalysisResult> => {
  try {
    const response = await api.post('/forex/analyze', {
      baseCurrency,
      quoteCurrency,
      query,
      llmProvider
    }, {
      timeout: 30000 // 30 seconds timeout
    });
    return response.data;
  } catch (error) {
    console.error('Error analyzing forex data:', error);
    throw error;
  }
};

/**
 * Get MCP-formatted context for manual copy/paste for forex
 * @param baseCurrency - Base currency code (e.g., 'EUR')
 * @param quoteCurrency - Quote currency code (e.g., 'USD')
 * @param query - The forex analysis question
 * @returns Promise resolving to the MCP context
 */
export const getForexMCPContext = async (
  baseCurrency: string, 
  quoteCurrency: string, 
  query: string
): Promise<ForexMCPContextResponse> => {
  try {
    const response = await api.post('/forex/mcp-context', {
      baseCurrency,
      quoteCurrency,
      query
    }, {
      timeout: 15000 // 15 seconds timeout
    });
    return response.data;
  } catch (error) {
    console.error('Error getting MCP context:', error);
    throw error;
  }
};

/**
 * Analyze commodity data using direct LLM integration
 * @param commodityType - Type of commodity (e.g., 'WTI', 'GOLD')
 * @param interval - Time interval for data ('daily', 'weekly', 'monthly')
 * @param query - The commodity analysis question
 * @param llmProvider - The LLM provider to use ('openai' or 'claude')
 * @returns Promise resolving to the analysis response
 */
export const analyzeCommodity = async (
  commodityType: string, 
  interval: string, 
  query: string, 
  llmProvider: string = 'openai'
): Promise<CommodityAnalysisResult> => {
  try {
    const response = await api.post('/commodity/analyze', {
      commodityType,
      interval,
      query,
      llmProvider
    }, {
      timeout: 30000 // 30 seconds timeout
    });
    return response.data;
  } catch (error) {
    console.error('Error analyzing commodity data:', error);
    throw error;
  }
};

/**
 * Get MCP-formatted context for manual copy/paste for commodities
 * @param commodityType - Type of commodity (e.g., 'WTI', 'GOLD')
 * @param interval - Time interval for data ('daily', 'weekly', 'monthly')
 * @param query - The commodity analysis question
 * @returns Promise resolving to the MCP context
 */
export const getCommodityMCPContext = async (
  commodityType: string, 
  interval: string, 
  query: string
): Promise<CommodityMCPContextResponse> => {
  try {
    const response = await api.post('/commodity/mcp-context', {
      commodityType,
      interval,
      query
    }, {
      timeout: 15000 // 15 seconds timeout
    });
    return response.data;
  } catch (error) {
    console.error('Error getting commodity MCP context:', error);
    throw error;
  }
};

/**
 * Get supported commodity types
 * @returns Promise resolving to list of supported commodity types
 */
export const getCommodityTypes = async () => {
  try {
    const response = await api.get('/commodity/types');
    return response.data.commodityTypes;
  } catch (error) {
    console.error('Error fetching commodity types:', error);
    throw error;
  }
};

/**
 * Check server health
 * @returns Promise resolving to boolean indicating if server is healthy
 */
export const checkServerHealth = async (): Promise<boolean> => {
  try {
    const response = await api.get('/health', { timeout: 5000 });
    return response.status === 200 && response.data.status === 'UP';
  } catch (error) {
    console.error('Server health check failed:', error);
    return false;
  }
};