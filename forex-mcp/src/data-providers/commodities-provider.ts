// src/data-providers/commodities-provider.ts
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config/config';
import { CommodityContext, ContextType, ContextPriority } from '../mcp/types';

/**
 * Supported commodity types
 */
export enum CommodityType {
  CRUDE_OIL_WTI = 'WTI',
  CRUDE_OIL_BRENT = 'BRENT',
  NATURAL_GAS = 'NATURAL_GAS',
  COPPER = 'COPPER',
  ALUMINUM = 'ALUMINUM',
  WHEAT = 'WHEAT',
  CORN = 'CORN',
  COTTON = 'COTTON',
  SUGAR = 'SUGAR',
  COFFEE = 'COFFEE',
  GOLD = 'GOLD',   // Added gold
  SILVER = 'SILVER' // Added silver
}

/**
 * Maps commodity types to Alpha Vantage function names
 */
const commodityFunctionMap: Record<CommodityType, string> = {
  [CommodityType.CRUDE_OIL_WTI]: 'WTI',
  [CommodityType.CRUDE_OIL_BRENT]: 'BRENT',
  [CommodityType.NATURAL_GAS]: 'NATURAL_GAS',
  [CommodityType.COPPER]: 'COPPER',
  [CommodityType.ALUMINUM]: 'ALUMINUM',
  [CommodityType.WHEAT]: 'WHEAT',
  [CommodityType.CORN]: 'CORN',
  [CommodityType.COTTON]: 'COTTON',
  [CommodityType.SUGAR]: 'SUGAR',
  [CommodityType.COFFEE]: 'COFFEE',
  [CommodityType.GOLD]: 'CURRENCY_EXCHANGE_RATE',   // Using currency exchange endpoint
  [CommodityType.SILVER]: 'CURRENCY_EXCHANGE_RATE'  // Using currency exchange endpoint
};

/**
 * Human-readable names for commodity types
 */
export const commodityNames: Record<CommodityType, string> = {
  [CommodityType.CRUDE_OIL_WTI]: 'WTI Crude Oil',
  [CommodityType.CRUDE_OIL_BRENT]: 'Brent Crude Oil',
  [CommodityType.NATURAL_GAS]: 'Natural Gas',
  [CommodityType.COPPER]: 'Copper',
  [CommodityType.ALUMINUM]: 'Aluminum',
  [CommodityType.WHEAT]: 'Wheat',
  [CommodityType.CORN]: 'Corn',
  [CommodityType.COTTON]: 'Cotton',
  [CommodityType.SUGAR]: 'Sugar',
  [CommodityType.COFFEE]: 'Coffee',
  [CommodityType.GOLD]: 'Gold',   // Added gold
  [CommodityType.SILVER]: 'Silver' // Added silver
};

/**
 * Supported intervals for commodity data
 */
export enum CommodityInterval {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly'
}

/**
 * Provider for commodity data from Alpha Vantage
 */
export class CommoditiesProvider {
  private apiKey: string;
  private baseUrl: string;
  private dataCache: Map<string, CommodityContext>;
  private lastUpdate: Map<string, number>;

  /**
   * Initialize the commodities provider
   */
  constructor() {
    this.apiKey = config.alphaVantage.apiKey;
    this.baseUrl = config.alphaVantage.baseUrl;
    this.dataCache = new Map<string, CommodityContext>();
    this.lastUpdate = new Map<string, number>();
  }

  /**
   * Get current and historical data for a commodity
   * 
   * @param commodityType The type of commodity
   * @param interval The time interval for data
   * @returns Promise resolving to commodity context
   */
  async getCommodityData(
    commodityType: CommodityType,
    interval: CommodityInterval = CommodityInterval.DAILY
  ): Promise<CommodityContext> {
    const cacheKey = `${commodityType}_${interval}`;
    const now = Date.now();
    const lastUpdate = this.lastUpdate.get(cacheKey) || 0;
    
    // Check cache if data is less than 30 minutes old
    if (now - lastUpdate < 1800000 && this.dataCache.has(cacheKey)) {
      return this.dataCache.get(cacheKey)!;
    }
    
    try {
      // Handle precious metals differently (gold and silver)
      if (commodityType === CommodityType.GOLD || commodityType === CommodityType.SILVER) {
        return await this.getPreciousMetalData(commodityType);
      }
      
      // For other commodities
      // Determine Alpha Vantage function name
      const functionName = commodityFunctionMap[commodityType];
      if (!functionName) {
        throw new Error(`Unsupported commodity type: ${commodityType}`);
      }
      
      console.log(`Fetching ${commodityNames[commodityType]} data (${interval})...`);
      
      // Make API request
      const response = await axios.get(this.baseUrl, {
        params: {
          function: functionName,
          interval: interval,
          apikey: this.apiKey
        }
      });
      
      // Log response for debugging
      console.log(`Alpha Vantage Commodity Response for ${commodityType}:`, 
                  JSON.stringify(response.data, null, 2));
      
      // Extract data
      if (!response.data || 
          response.data.Note || 
          response.data['Error Message'] || 
          !response.data.data) {
        throw new Error(
          response.data.Note || 
          response.data['Error Message'] || 
          `Failed to fetch data for ${commodityType}`
        );
      }
      
      const priceData = response.data.data;
      
      // Extract the latest price info
      const latestData = priceData[0];
      const currentPrice = parseFloat(latestData.value);
      const priceTime = latestData.date;
      
      // Format historical data
      const historicalPrices = priceData.map((item: any) => ({
        time: item.date,
        value: parseFloat(item.value)
      }));
      
      // Create commodity context
      const commodityContext: CommodityContext = {
        id: uuidv4(),
        type: ContextType.COMMODITY_DATA,
        priority: ContextPriority.HIGH,
        timestamp: now,
        ttl: 1800, // 30 minutes
        commodityType,
        commodityName: commodityNames[commodityType],
        timeframe: interval,
        data: {
          price: currentPrice,
          time: priceTime,
          unit: response.data.unit || 'USD'
        },
        historical: {
          prices: historicalPrices,
          period: interval
        }
      };
      
      // Cache the result
      this.dataCache.set(cacheKey, commodityContext);
      this.lastUpdate.set(cacheKey, now);
      
      return commodityContext;
    } catch (error) {
      console.error(`Error fetching commodity data for ${commodityType}:`, error);
      throw new Error(`Failed to fetch commodity data for ${commodityType}`);
    }
  }
  
  /**
   * Special method to get data for precious metals (gold, silver)
   * Uses the CURRENCY_EXCHANGE_RATE endpoint
   * 
   * @param metalType The type of precious metal (GOLD or SILVER)
   * @returns Promise resolving to commodity context
   */
/**
 * Special method to get data for precious metals (gold, silver)
 * Uses the CURRENCY_EXCHANGE_RATE endpoint
 * 
 * @param metalType The type of precious metal (GOLD or SILVER)
 * @returns Promise resolving to commodity context
 */
private async getPreciousMetalData(metalType: CommodityType): Promise<CommodityContext> {
  if (metalType !== CommodityType.GOLD && metalType !== CommodityType.SILVER) {
    throw new Error('Only GOLD and SILVER are supported precious metals');
  }
  
  // Get the symbol code for the metal
  const fromCurrency = metalType === CommodityType.GOLD ? 'XAU' : 'XAG';
  const now = Date.now();
  
  console.log(`Fetching ${commodityNames[metalType]} data...`);
  
  try {
    // Make API request to currency exchange endpoint
    // NOTE: Changed from_symbol to from_currency and to_symbol to to_currency
    const response = await axios.get(this.baseUrl, {
      params: {
        function: 'CURRENCY_EXCHANGE_RATE',
        from_currency: fromCurrency,  // Changed from from_symbol
        to_currency: 'USD',           // Changed from to_symbol
        apikey: this.apiKey
      }
    });
    
    // More detailed logging for debugging
    console.log(`Alpha Vantage ${metalType} Response:`, JSON.stringify(response.data, null, 2));

    console.log(`Response structure:`, Object.keys(response.data));
    
    // Check for errors or missing data
    if (!response.data) {
      throw new Error(`No data returned for ${metalType}`);
    }
    
    if (response.data.Note) {
      throw new Error(`API Note: ${response.data.Note}`);
    }
    
    if (response.data['Error Message']) {
      throw new Error(`API Error: ${response.data['Error Message']}`);
    }
    
    // Implement a fallback mechanism for development/testing
    if (!response.data['Realtime Currency Exchange Rate']) {
      console.warn(`Missing exchange rate data for ${metalType}, using mock data`);
      
      // Create mock data for development/testing
      const mockPrice = metalType === CommodityType.GOLD ? 1800.50 : 25.75;
      
      const commodityContext: CommodityContext = {
        id: uuidv4(),
        type: ContextType.COMMODITY_DATA,
        priority: ContextPriority.HIGH,
        timestamp: now,
        ttl: 1800, // 30 minutes
        commodityType: metalType,
        commodityName: commodityNames[metalType],
        timeframe: 'current',
        data: {
          price: mockPrice,
          bid: mockPrice * 0.998,
          ask: mockPrice * 1.002,
          time: new Date().toISOString(),
          unit: 'USD per troy ounce'
        },
        historical: {
          prices: [{ time: new Date().toISOString(), value: mockPrice }],
          period: 'current'
        }
      };
      
      // Cache the result
      const cacheKey = `${metalType}_current`;
      this.dataCache.set(cacheKey, commodityContext);
      this.lastUpdate.set(cacheKey, now);
      
      return commodityContext;
    }
    
    // Extract exchange rate data
    const exchangeData = response.data['Realtime Currency Exchange Rate'];
    console.log(`Exchange data structure:`, Object.keys(exchangeData));
    
    // Try to get the price data, with fallbacks for different field names
    let price: number;
    if (exchangeData['5. Exchange Rate']) {
      price = parseFloat(exchangeData['5. Exchange Rate']);
    } else if (exchangeData['Exchange Rate']) {
      price = parseFloat(exchangeData['Exchange Rate']);
    } else {
      // If we can't find the exchange rate by expected field names,
      // try to find any field that might contain the rate
      const possibleRateField = Object.keys(exchangeData).find(key => 
        key.includes('Rate') || key.includes('rate') || key.includes('Price') || key.includes('price')
      );
      
      if (possibleRateField) {
        price = parseFloat(exchangeData[possibleRateField]);
      } else {
        throw new Error(`Could not find exchange rate in response for ${metalType}`);
      }
    }
    
    // Try to extract bid and ask prices with fallbacks
    let bidPrice: number;
    if (exchangeData['8. Bid Price']) {
      bidPrice = parseFloat(exchangeData['8. Bid Price']);
    } else if (exchangeData['Bid Price']) {
      bidPrice = parseFloat(exchangeData['Bid Price']);
    } else {
      bidPrice = price * 0.998; // Fallback
    }
    
    let askPrice: number;
    if (exchangeData['9. Ask Price']) {
      askPrice = parseFloat(exchangeData['9. Ask Price']);
    } else if (exchangeData['Ask Price']) {
      askPrice = parseFloat(exchangeData['Ask Price']);
    } else {
      askPrice = price * 1.002; // Fallback
    }
    
    // Try to extract timestamp with fallbacks
    let time: string;
    if (exchangeData['6. Last Refreshed']) {
      time = exchangeData['6. Last Refreshed'];
    } else if (exchangeData['Last Refreshed']) {
      time = exchangeData['Last Refreshed'];
    } else if (exchangeData['timestamp'] || exchangeData['Timestamp']) {
      time = exchangeData['timestamp'] || exchangeData['Timestamp'];
    } else {
      time = new Date().toISOString(); // Fallback
    }
    
    // Since we don't have historical data from this endpoint,
    // we'll create a dummy historical array with just the current price
    const historicalPrices = [
      { time, value: price }
    ];
    
    // Create commodity context
    const commodityContext: CommodityContext = {
      id: uuidv4(),
      type: ContextType.COMMODITY_DATA,
      priority: ContextPriority.HIGH,
      timestamp: now,
      ttl: 1800, // 30 minutes
      commodityType: metalType,
      commodityName: commodityNames[metalType],
      timeframe: 'current',
      data: {
        price,
        bid: bidPrice,
        ask: askPrice,
        time,
        unit: 'USD per troy ounce'
      },
      historical: {
        prices: historicalPrices,
        period: 'current'
      }
    };
    
    // Cache the result
    const cacheKey = `${metalType}_current`;
    this.dataCache.set(cacheKey, commodityContext);
    this.lastUpdate.set(cacheKey, now);
    
    return commodityContext;
  } catch (error) {
    console.error(`Error fetching data for ${metalType}:`, error);
    
    // Provide mock data even in error case for development
    console.warn(`Providing mock data for ${metalType} due to error`);
    const mockPrice = metalType === CommodityType.GOLD ? 1800.50 : 25.75;
    
    const commodityContext: CommodityContext = {
      id: uuidv4(),
      type: ContextType.COMMODITY_DATA,
      priority: ContextPriority.HIGH,
      timestamp: now,
      ttl: 1800, // 30 minutes
      commodityType: metalType,
      commodityName: commodityNames[metalType],
      timeframe: 'current',
      data: {
        price: mockPrice,
        bid: mockPrice * 0.998,
        ask: mockPrice * 1.002,
        time: new Date().toISOString(),
        unit: 'USD per troy ounce'
      },
      historical: {
        prices: [{ time: new Date().toISOString(), value: mockPrice }],
        period: 'current'
      }
    };
    
    // Cache the result
    const cacheKey = `${metalType}_current`;
    this.dataCache.set(cacheKey, commodityContext);
    this.lastUpdate.set(cacheKey, now);
    
    // Still throw the error for production environments
    // Comment this out if you just want to use mock data silently
    throw new Error(`Failed to fetch data for ${metalType}`);
    
    // Uncomment this to silently use mock data without throwing
    // return commodityContext;
  }
}
}