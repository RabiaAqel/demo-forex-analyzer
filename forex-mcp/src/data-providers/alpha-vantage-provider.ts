import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config/config';
import { PriceContext, ContextType, ContextPriority } from '../mcp/types';

export class AlphaVantageProvider {
  private apiKey: string;
  private baseUrl: string;
  private priceCache: Map<string, PriceContext>;
  private lastUpdate: Map<string, number>;

  constructor() {
    this.apiKey = config.alphaVantage.apiKey;
    this.baseUrl = config.alphaVantage.baseUrl;
    this.priceCache = new Map<string, PriceContext>();
    this.lastUpdate = new Map<string, number>();
  }

  /**
   * Get the current exchange rate for a forex pair
   * 
   * @param fromCurrency Base currency (e.g., "EUR")
   * @param toCurrency Quote currency (e.g., "USD")
   * @returns Promise resolving to price context
   */
  async getCurrentExchangeRate(fromCurrency: string, toCurrency: string): Promise<PriceContext> {
    const instrument = `${fromCurrency}${toCurrency}`;
    const now = Date.now();
    const lastUpdate = this.lastUpdate.get(instrument) || 0;
    
    // Check cache first (if data is less than 60 seconds old)
    if (now - lastUpdate < 60000 && this.priceCache.has(instrument)) {
      return this.priceCache.get(instrument)!;
    }
    
    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          function: 'CURRENCY_EXCHANGE_RATE',
          from_currency: fromCurrency,
          to_currency: toCurrency,
          apikey: this.apiKey
        }
      });
      
      console.log('Alpha Vantage Response:', JSON.stringify(response.data, null, 2));
      
      const data = response.data['Realtime Currency Exchange Rate'];
      
      // Extract exchange rate data - use exact field names as in the response
      const exchangeRate = parseFloat(data['5. Exchange Rate']);
      const bid = parseFloat(data['8. Bid Price']);
      const ask = parseFloat(data['9. Ask Price']);
      const spread = ask - bid;
      const time = data['6. Last Refreshed'];
      
      // Create price context
      const priceContext: PriceContext = {
        id: uuidv4(),
        type: ContextType.PRICE_DATA,
        priority: ContextPriority.CRITICAL,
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
    } catch (error) {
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
  async getHistoricalData(
    fromCurrency: string,
    toCurrency: string,
    interval: string = 'daily'
  ): Promise<PriceContext> {
    const instrument = `${fromCurrency}${toCurrency}`;
    let functionName: string;
    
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
      const params: Record<string, string> = {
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
      
      const response = await axios.get(this.baseUrl, { params });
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
          bid: parseFloat(timeSeries[timePoint]['4. close']) * 0.999,
          ask: parseFloat(timeSeries[timePoint]['4. close']) * 1.001
        })),
        period: interval
      };
      
      // Create price context with historical data
      const priceContext: PriceContext = {
        id: uuidv4(),
        type: ContextType.PRICE_DATA,
        priority: ContextPriority.HIGH,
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
    } catch (error) {
      console.error(`Error fetching historical data for ${instrument}:`, error);
      throw new Error(`Failed to fetch historical data for ${instrument}`);
    }
  }
}
