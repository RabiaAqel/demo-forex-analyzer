"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContextStore = void 0;
/**
 * Simple context store for managing active contexts
 */
class ContextStore {
    constructor() {
        this.contexts = new Map();
    }
    /**
     * Add or update a context
     */
    addContext(context) {
        this.contexts.set(context.id, context);
    }
    /**
     * Get a context by ID
     */
    getContext(id) {
        return this.contexts.get(id);
    }
    /**
     * Get all contexts
     */
    getAllContexts() {
        return Array.from(this.contexts.values());
    }
    /**
     * Remove a context
     */
    removeContext(id) {
        return this.contexts.delete(id);
    }
    /**
     * Clean up expired contexts
     */
    cleanupExpired() {
        const now = Date.now();
        for (const [id, context] of this.contexts.entries()) {
            if (context.ttl && now > context.timestamp + (context.ttl * 1000)) {
                this.contexts.delete(id);
            }
        }
    }
}
exports.ContextStore = ContextStore;
