import { Context } from '../mcp/types';

/**
 * Simple context store for managing active contexts
 */
export class ContextStore {
  private contexts: Map<string, Context>;
  
  constructor() {
    this.contexts = new Map<string, Context>();
  }
  
  /**
   * Add or update a context
   */
  addContext(context: Context): void {
    this.contexts.set(context.id, context);
  }
  
  /**
   * Get a context by ID
   */
  getContext(id: string): Context | undefined {
    return this.contexts.get(id);
  }
  
  /**
   * Get all contexts
   */
  getAllContexts(): Context[] {
    return Array.from(this.contexts.values());
  }
  
  /**
   * Remove a context
   */
  removeContext(id: string): boolean {
    return this.contexts.delete(id);
  }
  
  /**
   * Clean up expired contexts
   */
  cleanupExpired(): void {
    const now = Date.now();
    
    for (const [id, context] of this.contexts.entries()) {
      if (context.ttl && now > context.timestamp + (context.ttl * 1000)) {
        this.contexts.delete(id);
      }
    }
  }
}