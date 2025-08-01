import { PriceContext } from '../mcp/types';
export declare class AlphaVantageProvider {
    private apiKey;
    private baseUrl;
    private priceCache;
    private lastUpdate;
    constructor();
    /**
     * Get the current exchange rate for a forex pair
     *
     * @param fromCurrency Base currency (e.g., "EUR")
     * @param toCurrency Quote currency (e.g., "USD")
     * @returns Promise resolving to price context
     */
    getCurrentExchangeRate(fromCurrency: string, toCurrency: string): Promise<PriceContext>;
    /**
     * Get historical data for a forex pair
     *
     * @param fromCurrency Base currency (e.g., "EUR")
     * @param toCurrency Quote currency (e.g., "USD")
     * @param interval Timeframe (e.g., "60min", "daily")
     * @returns Promise resolving to price context with historical data
     */
    getHistoricalData(fromCurrency: string, toCurrency: string, interval?: string): Promise<PriceContext>;
}
