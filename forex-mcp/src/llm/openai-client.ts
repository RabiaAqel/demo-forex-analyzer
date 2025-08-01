import OpenAI from 'openai';
import { config } from '../config/config';
import { MCPMessage } from '../mcp/types';

export class OpenAIClient {
  private client: OpenAI;
  
  constructor() {
    this.client = new OpenAI({
      apiKey: config.openai.apiKey
    });
  }
  

  /**
   * Process an MCP formatted message with OpenAI
   * @param formattedMessage The pre-formatted MCP message
   * @returns The AI's response
   */
  async processFormattedMessage(formattedMessage: string): Promise<string> {
    try {
      const completion = await this.client.chat.completions.create({
        model: "gpt-4", // Or another appropriate model
        messages: [
          {
            role: "system",
            content: "You are a forex trading assistant with expertise in analyzing currency markets."
          },
          {
            role: "user",
            content: formattedMessage
          }
        ],
        temperature: 0.3, // Lower temperature for more focused responses
        max_tokens: 1000
      });
      
      return completion.choices[0].message.content || "No response generated";
    } catch (error) {
      console.error("Error calling OpenAI:", error);
      throw new Error("Failed to process message with OpenAI");
    }
  }
  
  /**
   * Process an MCP message with OpenAI
   * @param mcpMessage The formatted MCP message
   * @returns The AI's response
   */
  async processMessage(mcpMessage: string): Promise<string> {
    try {
      const completion = await this.client.chat.completions.create({
        model: "gpt-4", // Or another appropriate model
        messages: [
          {
            role: "system",
            content: "You are a forex trading assistant with expertise in analyzing currency markets. Use the provided market data context to give informed responses."
          },
          {
            role: "user",
            content: mcpMessage
          }
        ],
        temperature: 0.3, // Lower temperature for more focused responses
        max_tokens: 1000
      });
      
      return completion.choices[0].message.content || "No response generated";
    } catch (error) {
      console.error("Error calling OpenAI:", error);
      throw new Error("Failed to process message with OpenAI");
    }
  }
}