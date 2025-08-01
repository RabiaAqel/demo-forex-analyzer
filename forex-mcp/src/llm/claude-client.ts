// src/llm/claude-client.ts
import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config/config';
import { MCPMessage } from '../mcp/types';

export class ClaudeClient {
  private client: Anthropic;
  
  constructor() {
    this.client = new Anthropic({
      apiKey: config.claude.apiKey
    });
  }
  
  /*
  * Process an MCP formatted message with Claude
  * @param formattedMessage The pre-formatted MCP message
  * @returns The AI's response
  */
 async processFormattedMessage(formattedMessage: string): Promise<string> {
   try {
     const message = await this.client.messages.create({
       model: "claude-3-sonnet-20240229", // Or another appropriate Claude model
       max_tokens: 1000,
       temperature: 0.3,
       system: "You are a forex trading assistant with expertise in analyzing currency markets.",
       messages: [
         {
           role: "user",
           content: formattedMessage
         }
       ]
     });
     
     return message.content[0].type === 'text' ? message.content[0].text : '';
   } catch (error) {
     console.error("Error calling Claude:", error);
     throw new Error("Failed to process message with Claude");
   }
 }
 
 
  /**
   * Process an MCP message with Claude
   * @param mcpMessage The formatted MCP message
   * @returns The AI's response
   */
  async processMessage(mcpMessage: string): Promise<string> {
    try {
      const message = await this.client.messages.create({
        model: "claude-3-sonnet-20240229", // Or another appropriate Claude model
        max_tokens: 1000,
        temperature: 0.3,
        system: "You are a forex trading assistant with expertise in analyzing currency markets. Use the provided market data context to give informed responses.",
        messages: [
          {
            role: "user",
            content: mcpMessage
          }
        ]
      });
      
      return message.content[0].type === 'text' ? message.content[0].text : '';
    } catch (error) {
      console.error("Error calling Claude:", error);
      throw new Error("Failed to process message with Claude");
    }
  }
}

