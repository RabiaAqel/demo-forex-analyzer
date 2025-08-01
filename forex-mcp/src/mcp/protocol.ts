// src/mcp/protocol.ts
import { v4 as uuidv4 } from 'uuid';
import {
  Context,
  ContextPriority,
  ContextType,
  MCPMessage,
  PriceContext,
  CommodityContext,
  TechnicalContext,
  NewsContext,
  UserProfileContext,
  ExpertKnowledgeContext
} from './types';

/**
 * Core MCP Protocol implementation for managing context and formatting for LLMs
 */
export class MCPProtocol {
  private activeContexts: Map<string, Context>;
  private conversationId: string;
  
  constructor() {
    this.activeContexts = new Map<string, Context>();
    this.conversationId = uuidv4();
  }
  
  /**
   * Add or update a context in the active context store
   * 
   * @param context The context to add or update
   * @returns The ID of the added/updated context
   */
  addContext(context: Context): string {
    // Check if context already exists
    if (this.activeContexts.has(context.id)) {
      // Update existing context
      this.activeContexts.set(context.id, {
        ...context,
        timestamp: Date.now() // Update timestamp
      });
    } else {
      // Add new context
      this.activeContexts.set(context.id, context);
    }
    
    return context.id;
  }
  
  /**
   * Remove a context from the active context store
   * 
   * @param contextId The ID of the context to remove
   */
  removeContext(contextId: string): void {
    if (this.activeContexts.has(contextId)) {
      this.activeContexts.delete(contextId);
    }
  }
  
  /**
   * Get all active contexts
   * 
   * @returns Array of all active contexts
   */
  getAllContexts(): Context[] {
    return Array.from(this.activeContexts.values());
  }
  
  /**
   * Get contexts filtered by type
   * 
   * @param type The context type to filter by
   * @returns Array of contexts of the specified type
   */
  getContextsByType(type: ContextType): Context[] {
    return this.getAllContexts().filter(context => context.type === type);
  }
  
  /**
   * Clear expired contexts based on TTL
   */
  cleanupExpiredContexts(): void {
    const now = Date.now();
    
    for (const [id, context] of this.activeContexts.entries()) {
      if (context.ttl) {
        const expiryTime = context.timestamp + (context.ttl * 1000);
        if (now > expiryTime) {
          this.activeContexts.delete(id);
        }
      }
    }
  }
  
  /**
   * Create an MCP message with relevant contexts for a user query
   * 
   * @param query The user's query text
   * @returns Complete MCP message with contexts
   */
  createMessage(query: string): MCPMessage {
    // Clean up expired contexts first
    this.cleanupExpiredContexts();
    
    // Get all active contexts
    const contexts = this.getAllContexts();
    
    // Create MCP message
    return {
      contexts,
      query,
      conversationId: this.conversationId,
      timestamp: Date.now()
    };
  }
  
  /**
   * Format an MCP message for sending to an LLM
   * 
   * @param message The MCP message to format
   * @returns Formatted string for the LLM prompt
   */
  formatForLLM(message: MCPMessage): string {
    // Sort contexts by priority
    const sortedContexts = [...message.contexts].sort((a, b) => {
      const priorityOrder = {
        [ContextPriority.CRITICAL]: 0,
        [ContextPriority.HIGH]: 1,
        [ContextPriority.MEDIUM]: 2,
        [ContextPriority.LOW]: 3,
        [ContextPriority.BACKGROUND]: 4
      };
      
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
    
    // Begin building the prompt
    let prompt = `[MCP SYSTEM MESSAGE]
You are a financial market assistant with access to current market data.
The following contexts are provided to help you answer the user's query.
Each context is labeled with its type and priority.

`;
    
    // Format each context based on its type
    for (const context of sortedContexts) {
      prompt += `---\n`;
      prompt += `CONTEXT TYPE: ${context.type}\n`;
      prompt += `PRIORITY: ${context.priority}\n`;
      
      switch (context.type) {
        case ContextType.PRICE_DATA:
          const priceContext = context as PriceContext;
          prompt += `INSTRUMENT: ${priceContext.instrument}\n`;
          prompt += `TIMEFRAME: ${priceContext.timeframe}\n`;
          prompt += `CURRENT PRICE: Bid=${priceContext.data.bid.toFixed(5)}, Ask=${priceContext.data.ask.toFixed(5)}, Spread=${priceContext.data.spread.toFixed(5)}\n`;
          prompt += `TIMESTAMP: ${priceContext.data.time}\n`;
          
          if (priceContext.historical && priceContext.historical.prices.length > 0) {
            prompt += `HISTORICAL DATA: Available for ${priceContext.historical.period}\n`;
            // Include a sample of historical data
            const sampleSize = Math.min(5, priceContext.historical.prices.length);
            prompt += `RECENT HISTORY (last ${sampleSize} points):\n`;
            
            for (let i = Math.max(0, priceContext.historical.prices.length - sampleSize); i < priceContext.historical.prices.length; i++) {
              const price = priceContext.historical.prices[i];
              prompt += `  - ${price.time}: Bid=${price.bid.toFixed(5)}, Ask=${price.ask.toFixed(5)}\n`;
            }
          }
          break;
        
        case ContextType.COMMODITY_DATA:
          const commodityContext = context as CommodityContext;
          prompt += `COMMODITY: ${commodityContext.commodityName} (${commodityContext.commodityType})\n`;
          prompt += `TIMEFRAME: ${commodityContext.timeframe}\n`;
          
          // Format differently based on whether it's a precious metal (with bid/ask) or not
          if (commodityContext.data.bid && commodityContext.data.ask) {
            prompt += `CURRENT PRICE: ${commodityContext.data.price.toFixed(5)} (Bid=${commodityContext.data.bid.toFixed(5)}, Ask=${commodityContext.data.ask.toFixed(5)})\n`;
          } else {
            prompt += `CURRENT PRICE: ${commodityContext.data.price.toFixed(5)}\n`;
          }
          
          prompt += `UNIT: ${commodityContext.data.unit}\n`;
          prompt += `TIMESTAMP: ${commodityContext.data.time}\n`;
          
          if (commodityContext.historical && commodityContext.historical.prices.length > 0) {
            prompt += `HISTORICAL DATA: Available for ${commodityContext.historical.period}\n`;
            // Include a sample of historical data
            const sampleSize = Math.min(5, commodityContext.historical.prices.length);
            prompt += `RECENT HISTORY (last ${sampleSize} points):\n`;
            
            for (let i = Math.max(0, commodityContext.historical.prices.length - sampleSize); i < commodityContext.historical.prices.length; i++) {
              const price = commodityContext.historical.prices[i];
              prompt += `  - ${price.time}: Price=${price.value.toFixed(5)}\n`;
            }
          }
          break;
        
        case ContextType.TECHNICAL_INDICATOR:
          const technicalContext = context as TechnicalContext;
          prompt += `INSTRUMENT: ${technicalContext.instrument}\n`;
          prompt += `TIMEFRAME: ${technicalContext.timeframe}\n`;
          prompt += `INDICATORS:\n`;
          
          for (const [indicator, value] of Object.entries(technicalContext.indicators)) {
            prompt += `  - ${indicator}: ${JSON.stringify(value)}\n`;
          }
          break;
        
        case ContextType.MARKET_NEWS:
          const newsContext = context as NewsContext;
          prompt += `RELATED INSTRUMENTS: ${newsContext.relatedInstruments.join(', ')}\n`;
          prompt += `HEADLINES:\n`;
          
          for (const headline of newsContext.headlines) {
            prompt += `  - [${headline.impact.toUpperCase()}] ${headline.title}\n`;
            prompt += `    Summary: ${headline.summary}\n`;
            prompt += `    Time: ${headline.timestamp}\n`;
          }
          break;
        
        case ContextType.USER_PROFILE:
          const userContext = context as UserProfileContext;
          prompt += `RISK TOLERANCE: ${userContext.riskTolerance}\n`;
          prompt += `TRADING STYLE: ${userContext.tradingStyle}\n`;
          prompt += `PREFERRED INSTRUMENTS: ${userContext.preferredInstruments.join(', ')}\n`;
          
          if (userContext.tradingHistory) {
            prompt += `TRADING HISTORY:\n`;
            prompt += `  - Win Rate: ${(userContext.tradingHistory.winRate * 100).toFixed(2)}%\n`;
            prompt += `  - Average Profit: ${userContext.tradingHistory.averageProfit.toFixed(2)}\n`;
            prompt += `  - Average Loss: ${userContext.tradingHistory.averageLoss.toFixed(2)}\n`;
          }
          break;
        
        case ContextType.EXPERT_KNOWLEDGE:
          const knowledgeContext = context as ExpertKnowledgeContext;
          prompt += `TOPIC: ${knowledgeContext.topic}\n`;
          prompt += `CONTENT: ${knowledgeContext.content}\n`;
          
          if (knowledgeContext.source) {
            prompt += `SOURCE: ${knowledgeContext.source}\n`;
          }
          
          prompt += `CONFIDENCE: ${(knowledgeContext.confidence * 100).toFixed(2)}%\n`;
          break;
      }
      
      prompt += `---\n\n`;
    }
    
    // Add the user query
    prompt += `USER QUERY: ${message.query}\n\n`;
    prompt += `Based on the provided market data contexts, please provide a detailed and helpful response to the user's query.\n`;
    
    return prompt;
  }
}