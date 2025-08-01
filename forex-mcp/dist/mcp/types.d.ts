export declare enum ContextPriority {
    CRITICAL = "critical",// Must be considered (e.g., real-time price data)
    HIGH = "high",// Very important (e.g., significant market move)
    MEDIUM = "medium",// Important but not critical (e.g., technical indicators)
    LOW = "low",// Background information (e.g., historical patterns)
    BACKGROUND = "background"
}
export declare enum ContextType {
    PRICE_DATA = "price_data",// Current and historical prices
    TECHNICAL_INDICATOR = "technical",// Technical analysis indicators
    MARKET_NEWS = "news",// Relevant market news
    USER_PROFILE = "user_profile",// User preferences and history
    EXPERT_KNOWLEDGE = "expert_knowledge"
}
export interface Context {
    id: string;
    type: ContextType;
    priority: ContextPriority;
    timestamp: number;
    ttl?: number;
    metadata?: Record<string, any>;
}
export interface PriceContext extends Context {
    type: ContextType.PRICE_DATA;
    instrument: string;
    timeframe: string;
    data: {
        bid: number;
        ask: number;
        spread: number;
        time: string;
        volume?: number;
    };
    historical?: {
        prices: Array<{
            time: string;
            open: number;
            high: number;
            low: number;
            close: number;
        }>;
        period: string;
    };
}
export interface TechnicalContext extends Context {
    type: ContextType.TECHNICAL_INDICATOR;
    instrument: string;
    timeframe: string;
    indicators: Record<string, any>;
}
export interface MCPMessage {
    contexts: Context[];
    query: string;
    conversationId: string;
    timestamp: number;
}
