"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("./config/config");
const alpha_vantage_provider_1 = require("./data-providers/alpha-vantage-provider");
const protocol_1 = require("./mcp/protocol");
async function main() {
    try {
        // Validate configuration
        (0, config_1.validateConfig)();
        console.log('Starting Forex MCP System with Alpha Vantage...');
        // Initialize MCP protocol
        const mcp = new protocol_1.MCPProtocol();
        // Initialize Alpha Vantage provider
        const alphaVantageProvider = new alpha_vantage_provider_1.AlphaVantageProvider();
        // Example: Get current exchange rate for EUR/USD
        console.log('Fetching EUR/USD exchange rate...');
        const eurUsdContext = await alphaVantageProvider.getCurrentExchangeRate('EUR', 'USD');
        // Add to MCP context
        mcp.addContext(eurUsdContext);
        // Get historical data for EUR/USD
        console.log('Fetching historical EUR/USD data...');
        const eurUsdHistorical = await alphaVantageProvider.getHistoricalData('EUR', 'USD', 'daily');
        // Add to MCP context
        mcp.addContext(eurUsdHistorical);
        // Create an MCP message for a sample query
        const message = mcp.createMessage('What is the current trend for EUR/USD?');
        // Format the message for an LLM
        const llmPrompt = mcp.formatForLLM(message);
        console.log('\nFormatted LLM Prompt:');
        console.log(llmPrompt);
    }
    catch (error) {
        console.error('Error starting application:', error);
        process.exit(1);
    }
}
// Run the application
main();
