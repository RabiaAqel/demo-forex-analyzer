import { Context, MCPMessage } from './types';
export declare class MCPProtocol {
    private activeContexts;
    private conversationId;
    constructor();
    /**
     * Add or update a context in the active context store
     */
    addContext(context: Context): string;
    /**
     * Remove a context from the active context store
     */
    removeContext(contextId: string): void;
    /**
     * Get all active contexts
     */
    getAllContexts(): Context[];
    /**
     * Clean up expired contexts based on TTL
     */
    cleanupExpiredContexts(): void;
    /**
     * Create an MCP message with relevant contexts for a user query
     */
    createMessage(query: string): MCPMessage;
    /**
     * Format an MCP message for sending to an LLM
     */
    formatForLLM(message: MCPMessage): string;
}
