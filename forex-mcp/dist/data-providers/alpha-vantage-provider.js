"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AlphaVantageProvider = void 0;
const axios_1 = __importDefault(require("axios"));
const uuid_1 = require("uuid");
const config_1 = require("../config/config");
const types_1 = require("../mcp/types");
class AlphaVantageProvider {
    constructor() {
        this.apiKey = config_1.config.alphaVantage.apiKey;
        this.baseUrl = config_1.config.alphaVantage.baseUrl;
        this.priceCache = new Map();
        this.lastUpdate = new Map();
    }
    /**
     * Get the current exchange rate for a forex pair
     *
     * @param fromCurrency Base currency (e.g., "EUR")
     * @param toCurrency Quote currency (e.g., "USD")
     * @returns Promise resolving to price context
     */
    async getCurrentExchangeRate(fromCurrency, toCurrency) {
        const instrument = `${fromCurrency}${toCurrency}`;
        const now = Date.now();
        const lastUpdate = this.lastUpdate.get(instrument) || 0;
        // Check cache first (if data is less than 60 seconds old)
        if (now - lastUpdate < 60000 && this.priceCache.has(instrument)) {
            return this.priceCache.get(instrument);
        }
        try {
            const response = await axios_1.default.get(this.baseUrl, {
                params: {
                    function: 'CURRENCY_EXCHANGE_RATE',
                    from_currency: fromCurrency,
                    to_currency: toCurrency,
                    apikey: this.apiKey
                }
            });
            const data = response.data['Realtime Currency Exchange Rate'];
            // Extract exchange rate data
            const bid = parseFloat(data['5. Exchange Rate']) * 0.999; // Approximate bid
            const ask = parseFloat(data['5. Exchange Rate']) * 1.001; // Approximate ask
            const spread = ask - bid;
            const time = data['6. Last Refreshed'];
            // Create price context
            const priceContext = {
                id: (0, uuid_1.v4)(),
                type: types_1.ContextType.PRICE_DATA,
                priority: types_1.ContextPriority.CRITICAL,
                timestamp: now,
                ttl: 60, // Valid for 60 seconds
                instrument,
                timeframe: 'current',
                data: {
                    bid,
                    ask,
                    spread,
                    time
                }
            };
            // Cache the result
            this.priceCache.set(instrument, priceContext);
            this.lastUpdate.set(instrument, now);
            return priceContext;
        }
        catch (error) {
            console.error(`Error fetching exchange rate for ${instrument}:`, error);
            throw new Error(`Failed to fetch exchange rate data for ${instrument}`);
        }
    }
    /**
     * Get historical data for a forex pair
     *
     * @param fromCurrency Base currency (e.g., "EUR")
     * @param toCurrency Quote currency (e.g., "USD")
     * @param interval Timeframe (e.g., "60min", "daily")
     * @returns Promise resolving to price context with historical data
     */
    async getHistoricalData(fromCurrency, toCurrency, interval = 'daily') {
        const instrument = `${fromCurrency}${toCurrency}`;
        let functionName;
        // Map interval to Alpha Vantage function
        switch (interval) {
            case 'daily':
                functionName = 'FX_DAILY';
                break;
            case 'weekly':
                functionName = 'FX_WEEKLY';
                break;
            case 'monthly':
                functionName = 'FX_MONTHLY';
                break;
            default:
                functionName = 'FX_INTRADAY';
                break;
        }
        try {
            const params = {
                function: functionName,
                from_symbol: fromCurrency,
                to_symbol: toCurrency,
                apikey: this.apiKey,
                outputsize: 'compact' // Limited data points for free tier
            };
            // Add interval parameter for intraday data
            if (functionName === 'FX_INTRADAY') {
                params.interval = interval;
            }
            const response = await axios_1.default.get(this.baseUrl, { params });
            const now = Date.now();
            // Extract time series data
            const timeSeriesKey = Object.keys(response.data).find(key => key.includes('Time Series'));
            if (!timeSeriesKey) {
                throw new Error('Time series data not found in response');
            }
            const timeSeries = response.data[timeSeriesKey];
            const timePoints = Object.keys(timeSeries).sort().reverse(); // Most recent first
            // Get latest price for current data
            const latestPoint = timeSeries[timePoints[0]];
            const close = parseFloat(latestPoint['4. close']);
            // Approximate bid/ask for demonstration (typically we'd get this from real-time data)
            const bid = close * 0.999;
            const ask = close * 1.001;
            const spread = ask - bid;
            // Format historical data
            const historical = {
                prices: timePoints.map(timePoint => ({
                    time: timePoint,
                    open: parseFloat(timeSeries[timePoint]['1. open']),
                    high: parseFloat(timeSeries[timePoint]['2. high']),
                    low: parseFloat(timeSeries[timePoint]['3. low']),
                    close: parseFloat(timeSeries[timePoint]['4. close'])
                })),
                period: interval
            };
            // Create price context with historical data
            const priceContext = {
                id: (0, uuid_1.v4)(),
                type: types_1.ContextType.PRICE_DATA,
                priority: types_1.ContextPriority.HIGH,
                timestamp: now,
                ttl: 300, // Valid for 5 minutes
                instrument,
                timeframe: interval,
                data: {
                    bid,
                    ask,
                    spread,
                    time: timePoints[0]
                },
                historical
            };
            return priceContext;
        }
        catch (error) {
            console.error(`Error fetching historical data for ${instrument}:`, error);
            throw new Error(`Failed to fetch historical data for ${instrument}`);
        }
    }
}
exports.AlphaVantageProvider = AlphaVantageProvider;
