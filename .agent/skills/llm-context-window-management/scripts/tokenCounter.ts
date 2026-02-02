/**
 * tokenCounter.ts
 * Token counting and context management utilities
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Token Counting
// ============================================================================

/**
 * Model context window limits
 */
export const MODEL_LIMITS: Record<string, number> = {
    'claude-3-opus-20240229': 200000,
    'claude-3-sonnet-20240229': 200000,
    'claude-sonnet-4-20250514': 200000,
    'claude-3-haiku-20240307': 200000,
    'gpt-4-turbo': 128000,
    'gpt-4': 8192,
    'gpt-4-32k': 32768,
    'gpt-3.5-turbo': 16384,
    'gpt-3.5-turbo-16k': 16384,
};

/**
 * Simple token estimator (approximation)
 * For production, use tiktoken or model-specific tokenizers
 */
export function estimateTokens(text: string): number {
    // Approximation: ~4 characters per token for English
    // More accurate: ~3.5 for code, ~4.5 for prose
    const charCount = text.length;
    const wordCount = text.split(/\s+/).length;

    // Hybrid approach: average of character and word-based estimates
    const charBasedEstimate = charCount / 4;
    const wordBasedEstimate = wordCount * 1.3;

    return Math.ceil((charBasedEstimate + wordBasedEstimate) / 2);
}

/**
 * Estimate tokens for a message array
 */
export function estimateMessageTokens(
    messages: Array<{ role: string; content: string }>
): number {
    let total = 0;

    for (const msg of messages) {
        total += 4; // Message overhead (role, formatting)
        total += estimateTokens(msg.role);
        total += estimateTokens(msg.content);
    }

    total += 2; // Reply prompt overhead
    return total;
}

// ============================================================================
// Context Manager
// ============================================================================

export interface Message {
    role: 'user' | 'assistant' | 'system';
    content: string;
    tokens?: number;
    timestamp?: number;
    priority?: 'critical' | 'high' | 'normal' | 'low';
}

export interface ContextConfig {
    model: string;
    maxContextTokens?: number;
    responseReserve: number;
    summarizationThreshold: number;
}

export class ContextManager {
    private messages: Message[] = [];
    private config: ContextConfig;
    private contextLimit: number;

    constructor(config: Partial<ContextConfig> = {}) {
        this.config = {
            model: 'claude-sonnet-4-20250514',
            responseReserve: 4096,
            summarizationThreshold: 0.7,
            ...config
        };

        this.contextLimit = config.maxContextTokens ||
            MODEL_LIMITS[this.config.model] ||
            100000;
    }

    /**
     * Add a message to context
     */
    addMessage(message: Message): void {
        message.tokens = message.tokens || estimateTokens(message.content);
        message.timestamp = message.timestamp || Date.now();
        this.messages.push(message);
        this.trimToFit();
    }

    /**
     * Get all messages
     */
    getMessages(): Message[] {
        return [...this.messages];
    }

    /**
     * Get current token usage
     */
    getTokenUsage(): {
        used: number;
        limit: number;
        available: number;
        utilization: number;
    } {
        const used = this.calculateTotalTokens();
        const available = this.contextLimit - used - this.config.responseReserve;

        return {
            used,
            limit: this.contextLimit,
            available,
            utilization: used / this.contextLimit
        };
    }

    /**
     * Check if context needs summarization
     */
    needsSummarization(): boolean {
        const usage = this.getTokenUsage();
        return usage.utilization > this.config.summarizationThreshold;
    }

    /**
     * Trim messages to fit context
     */
    private trimToFit(): void {
        while (!this.isWithinLimit() && this.messages.length > 1) {
            const removeIndex = this.findRemovableMessage();
            if (removeIndex === -1) break;
            this.messages.splice(removeIndex, 1);
        }
    }

    /**
     * Find a message that can be removed
     */
    private findRemovableMessage(): number {
        // Never remove: system message (first), last user message
        // Prefer removing: low priority, old messages, assistant messages

        const removable: Array<{ index: number; score: number }> = [];

        for (let i = 1; i < this.messages.length - 1; i++) {
            const msg = this.messages[i];
            if (msg.role === 'system') continue;

            let score = 0;

            // Priority scoring (lower = more removable)
            switch (msg.priority) {
                case 'critical': score += 1000; break;
                case 'high': score += 100; break;
                case 'normal': score += 10; break;
                case 'low': score += 1; break;
                default: score += 10;
            }

            // Older messages more removable
            const age = Date.now() - (msg.timestamp || 0);
            score -= age / 60000; // Subtract 1 per minute old

            // Assistant messages slightly more removable than user
            if (msg.role === 'assistant') score -= 5;

            removable.push({ index: i, score });
        }

        if (removable.length === 0) return -1;

        // Remove lowest scoring (most removable)
        removable.sort((a, b) => a.score - b.score);
        return removable[0].index;
    }

    private isWithinLimit(): boolean {
        const tokens = this.calculateTotalTokens();
        return tokens + this.config.responseReserve < this.contextLimit;
    }

    private calculateTotalTokens(): number {
        return this.messages.reduce((sum, msg) => sum + (msg.tokens || 0), 0);
    }

    /**
     * Clear all messages except system
     */
    clear(): void {
        this.messages = this.messages.filter(m => m.role === 'system');
    }

    /**
     * Set system message
     */
    setSystemMessage(content: string): void {
        const systemIndex = this.messages.findIndex(m => m.role === 'system');
        const message: Message = {
            role: 'system',
            content,
            tokens: estimateTokens(content),
            priority: 'critical'
        };

        if (systemIndex >= 0) {
            this.messages[systemIndex] = message;
        } else {
            this.messages.unshift(message);
        }
    }
}

// ============================================================================
// Summarization Helper
// ============================================================================

/**
 * Create a summary prompt for conversation compression
 */
export function createSummaryPrompt(messages: Message[]): string {
    const conversationText = messages
        .map(m => `${m.role.toUpperCase()}: ${m.content}`)
        .join('\n\n');

    return `Summarize this conversation concisely, capturing:
1. Key topics discussed
2. Important decisions or conclusions
3. Unresolved questions
4. User preferences or context

Keep the summary under 500 words. Use bullet points.

CONVERSATION:
${conversationText}

SUMMARY:`;
}

// ============================================================================
// Priority Context Manager
// ============================================================================

export interface ContextItem {
    id: string;
    content: string;
    priority: 'critical' | 'high' | 'medium' | 'low';
    category: string;
    tokens?: number;
}

export class PriorityContextManager {
    private items: Map<string, ContextItem> = new Map();

    addContext(item: ContextItem): void {
        item.tokens = item.tokens || estimateTokens(item.content);
        this.items.set(item.id, item);
    }

    removeContext(id: string): void {
        this.items.delete(id);
    }

    buildContext(maxTokens: number): string {
        const priorityOrder = ['critical', 'high', 'medium', 'low'];
        const selected: ContextItem[] = [];
        let totalTokens = 0;

        // Group by priority
        const byPriority = new Map<string, ContextItem[]>();
        for (const item of this.items.values()) {
            const list = byPriority.get(item.priority) || [];
            list.push(item);
            byPriority.set(item.priority, list);
        }

        // Select items by priority
        for (const priority of priorityOrder) {
            const items = byPriority.get(priority) || [];
            for (const item of items) {
                if (totalTokens + (item.tokens || 0) <= maxTokens) {
                    selected.push(item);
                    totalTokens += item.tokens || 0;
                }
            }
        }

        return selected.map(i => i.content).join('\n\n');
    }

    getTotalTokens(): number {
        let total = 0;
        for (const item of this.items.values()) {
            total += item.tokens || 0;
        }
        return total;
    }
}

export default ContextManager;
