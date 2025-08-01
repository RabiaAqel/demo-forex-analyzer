"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MCPProtocol = void 0;
const uuid_1 = require("uuid");
const types_1 = require("./types");
class MCPProtocol {
    constructor() {
        this.activeContexts = new Map();
        this.conversationId = (0, uuid_1.v4)();
    }
    /**
     * Add or update a context in the active context store
     */
    addContext(context) {
        this.activeContexts.set(context.id, context);
        return context.id;
    }
    /**
     * Remove a context from the active context store
     */
    removeContext(contextId) {
        if (this.activeContexts.has(contextId)) {
            this.activeContexts.delete(contextId);
        }
    }
    /**
     * Get all active contexts
     */
    getAllContexts() {
        return Array.from(this.activeContexts.values());
    }
    /**
     * Clean up expired contexts based on TTL
     */
    cleanupExpiredContexts() {
        const now = Date.now();
        for (const [id, context] of this.activeContexts.entries()) {
            if (context.ttl) {
                const expiryTime = context.timestamp + (context.ttl * 1000);
                if (now > expiryTime) {
                    this.activeContexts.delete(id);
                }
            }
        }
    }
    /**
     * Create an MCP message with relevant contexts for a user query
     */
    createMessage(query) {
        // Clean up expired contexts first
        this.cleanupExpiredContexts();
        // Get all active contexts
        const contexts = this.getAllContexts();
        // Create MCP message
        return {
            contexts,
            query,
            conversationId: this.conversationId,
            timestamp: Date.now()
        };
    }
    /**
     * Format an MCP message for sending to an LLM
     */
    formatForLLM(message) {
        // Sort contexts by priority
        const sortedContexts = [...message.contexts].sort((a, b) => {
            const priorityOrder = {
                [types_1.ContextPriority.CRITICAL]: 0,
                [types_1.ContextPriority.HIGH]: 1,
                [types_1.ContextPriority.MEDIUM]: 2,
                [types_1.ContextPriority.LOW]: 3,
                [types_1.ContextPriority.BACKGROUND]: 4
            };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        });
        // Build the prompt
        let prompt = `[MCP SYSTEM MESSAGE]
You are a forex trading assistant with access to current market data.
The following contexts are provided to help you answer the user's query.
Each context is labeled with its type and priority.

`;
        // Add each context
        for (const context of sortedContexts) {
            prompt += `---\n`;
            prompt += `CONTEXT TYPE: ${context.type}\n`;
            prompt += `PRIORITY: ${context.priority}\n`;
            // Add specific details based on context type
            // (Implementation for different context types would go here)
            prompt += `---\n\n`;
        }
        // Add the user query
        prompt += `USER QUERY: ${message.query}\n\n`;
        return prompt;
    }
}
exports.MCPProtocol = MCPProtocol;
