// src/mcp/types.ts
/**
 * Core types for the Model Context Protocol implementation
 */

// Priority levels for context information
export enum ContextPriority {
  CRITICAL = 'critical',   // Must be considered (e.g., real-time price data)
  HIGH = 'high',           // Very important (e.g., significant market move)
  MEDIUM = 'medium',       // Important but not critical (e.g., technical indicators)
  LOW = 'low',             // Background information (e.g., historical patterns)
  BACKGROUND = 'background' // Just for context (e.g., general market conditions)
}

// Types of context we can provide
export enum ContextType {
  PRICE_DATA = 'price_data',           // Forex current and historical prices
  COMMODITY_DATA = 'commodity_data',   // Commodity prices and data
  TECHNICAL_INDICATOR = 'technical',   // Technical analysis indicators
  MARKET_NEWS = 'news',                // Relevant market news
  USER_PROFILE = 'user_profile',       // User preferences and history
  EXPERT_KNOWLEDGE = 'expert_knowledge' // Trading rules and patterns
}

// Base context interface
export interface Context {
  id: string;               // Unique identifier
  type: ContextType;        // Type of context
  priority: ContextPriority; // How important is this context
  timestamp: number;        // When was this context generated
  ttl?: number;             // Time-to-live in seconds (how long is this valid)
  metadata?: Record<string, any>; // Additional metadata
}

// Price data context for forex
export interface PriceContext extends Context {
  type: ContextType.PRICE_DATA;
  instrument: string;      // Forex pair (e.g., "EUR_USD")
  timeframe: string;       // M1, M5, H1, D1, etc.
  data: {
    bid: number;           // Current bid price
    ask: number;           // Current ask price
    spread: number;        // Current spread
    time: string;          // Timestamp of the price
    volume?: number;       // Optional volume data if available
  };
  historical?: {
    prices: Array<{time: string, bid: number, ask: number}>;
    period: string;        // Period covered (e.g., "1H", "1D", "1W")
  };
}

// Commodity data context
export interface CommodityContext extends Context {
  type: ContextType.COMMODITY_DATA;
  commodityType: string;    // Type of commodity (e.g., "CRUDE_OIL_WTI")
  commodityName: string;    // Human-readable name (e.g., "WTI Crude Oil")
  timeframe: string;        // daily, weekly, monthly, etc.
  data: {
    price: number;          // Current price
    bid?: number;           // Current bid price (for precious metals)
    ask?: number;           // Current ask price (for precious metals)
    time: string;           // Timestamp of the price
    unit: string;           // Unit of measurement (e.g., "USD per barrel")
  };
  historical?: {
    prices: Array<{time: string, value: number}>;
    period: string;        // Period covered (e.g., "1D", "1W", "1M")
  };
}

// Technical indicator context
export interface TechnicalContext extends Context {
  type: ContextType.TECHNICAL_INDICATOR;
  instrument: string;      // Forex pair or commodity type
  timeframe: string;       // M1, M5, H1, D1, etc.
  indicators: Record<string, any>; // Flexible structure for different indicators
}

// Market news context
export interface NewsContext extends Context {
  type: ContextType.MARKET_NEWS;
  relatedInstruments: string[]; // Related forex pairs or commodities
  headlines: Array<{
    title: string;
    summary: string;
    impact: 'high' | 'medium' | 'low';
    timestamp: string;
    url?: string;
  }>;
}

// User profile context
export interface UserProfileContext extends Context {
  type: ContextType.USER_PROFILE;
  riskTolerance: 'high' | 'medium' | 'low';
  tradingStyle: 'scalping' | 'day' | 'swing' | 'position';
  preferredInstruments: string[];
  tradingHistory?: {
    winRate: number;
    averageProfit: number;
    averageLoss: number;
  };
}

// Expert knowledge context
export interface ExpertKnowledgeContext extends Context {
  type: ContextType.EXPERT_KNOWLEDGE;
  topic: string;
  content: string;
  source?: string;
  confidence: number; // 0-1 scale
}

// Complete MCP message that gets sent to the LLM
export interface MCPMessage {
  contexts: Context[];      // All relevant contexts
  query: string;           // The user's query
  conversationId: string;  // To track conversation state
  timestamp: number;       // When the message was created
}