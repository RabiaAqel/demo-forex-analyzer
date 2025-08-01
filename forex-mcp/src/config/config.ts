import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from multiple possible locations
const envPath = path.resolve(process.cwd(), '.env');
dotenv.config({ path: envPath });

// Log the environment variables (without sensitive data)
console.log('Environment loaded from:', envPath);
console.log('Alpha Vantage API Key configured:', !!process.env.ALPHA_VANTAGE_API_KEY);

export const config = {
  alphaVantage: {
    apiKey: process.env.ALPHA_VANTAGE_API_KEY || '',
    baseUrl: 'https://www.alphavantage.co/query'
  },
  app: {
    port: 3002
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY || ''
  },
  claude: {
    apiKey: process.env.CLAUDE_API_KEY || ''
  }
};

export function validateConfig() {
  if (!config.alphaVantage.apiKey) {
    throw new Error('ALPHA_VANTAGE_API_KEY is required in .env file');
  }
  return true;
}

