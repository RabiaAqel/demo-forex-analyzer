import { OpenAIClient } from './openai-client';
import { ClaudeClient } from './claude-client';
import { MCPProtocol } from '../mcp/protocol';

export type LLMProvider = 'openai' | 'claude' | string;

export class LLMService {
  private openAIClient: OpenAIClient;
  private claudeClient: ClaudeClient;
  private mcpProtocol: MCPProtocol;
  
  constructor(mcpProtocol: MCPProtocol) {
    this.openAIClient = new OpenAIClient();
    this.claudeClient = new ClaudeClient();
    this.mcpProtocol = mcpProtocol;
  }
  
  /**
   * Process a user query with MCP context
   * @param query The user's forex query
   * @param provider The LLM provider to use
   * @returns The AI's response
   */
  async processQuery(query: string, provider: LLMProvider = 'openai'): Promise<string> {
    try {
      // Create MCP message
      const mcpMessage = this.mcpProtocol.createMessage(query);
      
      // Format message for LLM
      const formattedMessage = this.mcpProtocol.formatForLLM(mcpMessage);
      
      // Process with selected provider
      let response: string;
      
      switch (provider) {
        case 'claude':
          response = await this.claudeClient.processMessage(formattedMessage);
          break;
        case 'openai':
        default:
          response = await this.openAIClient.processMessage(formattedMessage);
          break;
      }
      
      return response;
    } catch (error) {
      console.error(`Error processing query with ${provider}:`, error);
      throw new Error(`Failed to process query with ${provider}`);
    }
  }

  /**
   * Process a pre-formatted MCP message
   * @param formattedMessage The pre-formatted MCP message
   * @param provider The LLM provider to use
   * @returns The AI's response
   */
  async processFormattedMessage(formattedMessage: string, provider: LLMProvider = 'claude'): Promise<string> {
    try {
      // Process with selected provider
      let response: string;
      
      switch (provider) {
        case 'claude':
          response = await this.claudeClient.processFormattedMessage(formattedMessage);
          break;
        case 'openai':
        default:
          response = await this.openAIClient.processFormattedMessage(formattedMessage);
          break;
      }
      
      return response;
    } catch (error) {
      console.error(`Error processing formatted message with ${provider}:`, error);
      throw new Error(`Failed to process message with ${provider}`);
    }
  }
}