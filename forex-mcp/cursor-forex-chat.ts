// cursor-forex-chat.ts
/**
 * This file demonstrates how to use your Forex MCP system with Cursor Chat
 * 
 * Cursor Chat is an AI assistant built into Cursor IDE. 
 * You can feed it context from your MCP system and ask it to analyze forex data.
 */

import axios from 'axios';
import * as fs from 'fs';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables directly
const envPath = path.resolve(process.cwd(), '.env');
dotenv.config({ path: envPath });

console.log('Environment loaded from:', envPath);
console.log('Alpha Vantage API Key configured:', !!process.env.ALPHA_VANTAGE_API_KEY);

/**
 * Gets MCP-formatted forex context for a currency pair
 */
async function getForexMCPContext(baseCurrency: string, quoteCurrency: string, query: string) {
  try {
    const response = await axios.post('http://localhost:3002/api/forex/mcp-context', {
      baseCurrency,
      quoteCurrency,
      query
    });
    
    return response.data.mcpFormattedMessage;
  } catch (error) {
    console.error('Error getting MCP context:', error);
    return null;
  }
}

/**
 * Main function to demonstrate Cursor Chat integration
 */
async function cursorChatDemo() {
  // Step 1: Get MCP context for EUR/USD
  console.log('Getting EUR/USD MCP context...');
  const context = await getForexMCPContext('EUR', 'USD', 'What is the current trend?');
  
  if (!context) {
    console.error('Failed to get MCP context');
    return;
  }
  
  // Step 2: Save context to a file that you can reference in Cursor Chat
  fs.writeFileSync('forex-context.txt', context);
  console.log('MCP context saved to forex-context.txt');
  
  // Step 3: Instructions for using with Cursor Chat
  console.log('\nTo use this context with Cursor Chat:');
  console.log('1. Open Cursor IDE');
  console.log('2. Open the forex-context.txt file');
  console.log('3. Highlight the entire content');
  console.log('4. Press Ctrl+L (or Cmd+L on Mac) to open Cursor Chat');
  console.log('5. Type: "Based on this forex data context, analyze the EUR/USD trend"');
  console.log('6. Cursor\'s AI will respond with analysis based on the highlighted context');
}

// Run the demo
cursorChatDemo().catch(console.error);

/**
 * Alternative: Direct approach using Cursor extensions API
 * Note: This is conceptual and would require Cursor extension development
 * 
 * const vscode = require('vscode');
 * 
 * // Register a command that fetches MCP context and sends to Cursor Chat
 * vscode.commands.registerCommand('forexMCP.analyzeWithCursor', async () => {
 *   // Get user input for currency pair and query
 *   const baseCurrency = await vscode.window.showInputBox({ prompt: 'Enter base currency (e.g., EUR)' });
 *   const quoteCurrency = await vscode.window.showInputBox({ prompt: 'Enter quote currency (e.g., USD)' });
 *   const query = await vscode.window.showInputBox({ prompt: 'Enter your forex analysis question' });
 *   
 *   // Get MCP context
 *   const context = await getForexMCPContext(baseCurrency, quoteCurrency, query);
 *   
 *   // Send to Cursor Chat (this would require Cursor extension API access)
 *   // cursorAPI.openChat(context + '\n\n' + query);
 * });
 */