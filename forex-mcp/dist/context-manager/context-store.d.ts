import { Context } from '../mcp/types';
/**
 * Simple context store for managing active contexts
 */
export declare class ContextStore {
    private contexts;
    constructor();
    /**
     * Add or update a context
     */
    addContext(context: Context): void;
    /**
     * Get a context by ID
     */
    getContext(id: string): Context | undefined;
    /**
     * Get all contexts
     */
    getAllContexts(): Context[];
    /**
     * Remove a context
     */
    removeContext(id: string): boolean;
    /**
     * Clean up expired contexts
     */
    cleanupExpired(): void;
}
