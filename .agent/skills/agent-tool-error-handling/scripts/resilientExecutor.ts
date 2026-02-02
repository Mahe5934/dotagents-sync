/**
 * resilientExecutor.ts
 * Reusable error handling utilities for AI agent tool execution
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Error Classification
// ============================================================================

export enum ErrorCategory {
    TRANSIENT = 'transient',
    RATE_LIMITED = 'rate_limited',
    INVALID_INPUT = 'invalid_input',
    PERMANENT = 'permanent',
    TIMEOUT = 'timeout',
    UNKNOWN = 'unknown'
}

export interface ClassifiedError {
    category: ErrorCategory;
    originalError: Error;
    retryable: boolean;
    suggestedDelay: number;
    userMessage: string;
    technicalMessage: string;
}

/**
 * Classify an error for appropriate handling
 */
export function classifyError(error: unknown): ClassifiedError {
    const err = error instanceof Error ? error : new Error(String(error));
    const message = err.message.toLowerCase();

    // Rate limiting
    if (message.includes('429') || message.includes('rate limit') || message.includes('too many requests')) {
        return {
            category: ErrorCategory.RATE_LIMITED,
            originalError: err,
            retryable: true,
            suggestedDelay: 5000,
            userMessage: 'Service is busy, retrying shortly...',
            technicalMessage: 'Rate limit exceeded'
        };
    }

    // Timeout
    if (message.includes('timeout') || message.includes('etimedout') || message.includes('timed out')) {
        return {
            category: ErrorCategory.TIMEOUT,
            originalError: err,
            retryable: true,
            suggestedDelay: 1000,
            userMessage: 'Request timed out, retrying...',
            technicalMessage: 'Operation timeout'
        };
    }

    // Network/transient errors
    if (message.includes('econnrefused') || message.includes('enotfound') ||
        message.includes('network') || message.includes('socket')) {
        return {
            category: ErrorCategory.TRANSIENT,
            originalError: err,
            retryable: true,
            suggestedDelay: 2000,
            userMessage: 'Connection issue, retrying...',
            technicalMessage: 'Network error'
        };
    }

    // Invalid input
    if (message.includes('invalid') || message.includes('validation') ||
        message.includes('required') || message.includes('must be')) {
        return {
            category: ErrorCategory.INVALID_INPUT,
            originalError: err,
            retryable: false,
            suggestedDelay: 0,
            userMessage: 'Invalid input provided',
            technicalMessage: err.message
        };
    }

    // Authentication/Authorization (permanent)
    if (message.includes('401') || message.includes('403') ||
        message.includes('unauthorized') || message.includes('forbidden')) {
        return {
            category: ErrorCategory.PERMANENT,
            originalError: err,
            retryable: false,
            suggestedDelay: 0,
            userMessage: 'Access denied',
            technicalMessage: 'Authentication or authorization failed'
        };
    }

    // Not found (permanent)
    if (message.includes('404') || message.includes('not found') || message.includes('enoent')) {
        return {
            category: ErrorCategory.PERMANENT,
            originalError: err,
            retryable: false,
            suggestedDelay: 0,
            userMessage: 'Resource not found',
            technicalMessage: err.message
        };
    }

    // Unknown
    return {
        category: ErrorCategory.UNKNOWN,
        originalError: err,
        retryable: false,
        suggestedDelay: 0,
        userMessage: 'An unexpected error occurred',
        technicalMessage: err.message
    };
}

// ============================================================================
// Retry Logic
// ============================================================================

export interface RetryConfig {
    maxAttempts: number;
    baseDelay: number;
    maxDelay: number;
    backoffMultiplier: number;
    jitter: boolean;
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
    maxAttempts: 3,
    baseDelay: 1000,
    maxDelay: 30000,
    backoffMultiplier: 2,
    jitter: true
};

/**
 * Execute an operation with retry logic
 */
export async function withRetry<T>(
    operation: () => Promise<T>,
    config: Partial<RetryConfig> = {},
    onRetry?: (attempt: number, error: ClassifiedError, delay: number) => void
): Promise<T> {
    const { maxAttempts, baseDelay, maxDelay, backoffMultiplier, jitter } = {
        ...DEFAULT_RETRY_CONFIG,
        ...config
    };

    let lastError: ClassifiedError | undefined;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            return await operation();
        } catch (error) {
            lastError = classifyError(error);

            if (!lastError.retryable || attempt === maxAttempts) {
                throw lastError;
            }

            // Calculate delay with exponential backoff
            let delay = Math.min(
                lastError.suggestedDelay || baseDelay * Math.pow(backoffMultiplier, attempt - 1),
                maxDelay
            );

            // Add jitter to prevent thundering herd
            if (jitter) {
                delay = delay * (0.5 + Math.random() * 0.5);
            }

            onRetry?.(attempt, lastError, delay);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }

    throw lastError;
}

// ============================================================================
// Circuit Breaker
// ============================================================================

export interface CircuitBreakerConfig {
    failureThreshold: number;
    resetTimeout: number;
    halfOpenRequests: number;
}

type CircuitState = 'closed' | 'open' | 'half-open';

export class CircuitBreaker {
    private state: CircuitState = 'closed';
    private failures = 0;
    private lastFailure = 0;
    private halfOpenSuccesses = 0;
    private config: CircuitBreakerConfig;

    constructor(config: Partial<CircuitBreakerConfig> = {}) {
        this.config = {
            failureThreshold: 5,
            resetTimeout: 60000,
            halfOpenRequests: 3,
            ...config
        };
    }

    async execute<T>(operation: () => Promise<T>): Promise<T> {
        if (this.state === 'open') {
            if (Date.now() - this.lastFailure > this.config.resetTimeout) {
                this.state = 'half-open';
                this.halfOpenSuccesses = 0;
            } else {
                throw new Error('Circuit breaker is open');
            }
        }

        try {
            const result = await operation();
            this.onSuccess();
            return result;
        } catch (error) {
            this.onFailure();
            throw error;
        }
    }

    private onSuccess(): void {
        if (this.state === 'half-open') {
            this.halfOpenSuccesses++;
            if (this.halfOpenSuccesses >= this.config.halfOpenRequests) {
                this.state = 'closed';
                this.failures = 0;
            }
        } else {
            this.failures = 0;
        }
    }

    private onFailure(): void {
        this.failures++;
        this.lastFailure = Date.now();
        if (this.failures >= this.config.failureThreshold) {
            this.state = 'open';
        }
    }

    getState(): CircuitState {
        return this.state;
    }

    reset(): void {
        this.state = 'closed';
        this.failures = 0;
        this.halfOpenSuccesses = 0;
    }
}

// ============================================================================
// Resilient Executor
// ============================================================================

export interface ToolDefinition<TInput, TOutput> {
    name: string;
    execute: (input: TInput) => Promise<TOutput>;
    fallback?: (input: TInput, error: ClassifiedError) => Promise<TOutput>;
    retryConfig?: Partial<RetryConfig>;
    circuitBreaker?: boolean;
}

export class ResilientExecutor {
    private circuitBreakers: Map<string, CircuitBreaker> = new Map();
    private errorLog: Array<{ tool: string; error: ClassifiedError; timestamp: number }> = [];

    /**
     * Execute a tool with full error handling
     */
    async execute<TInput, TOutput>(
        tool: ToolDefinition<TInput, TOutput>,
        input: TInput
    ): Promise<{ success: boolean; result?: TOutput; error?: ClassifiedError }> {
        const circuitBreaker = tool.circuitBreaker
            ? this.getCircuitBreaker(tool.name)
            : null;

        const operation = async () => {
            if (circuitBreaker) {
                return circuitBreaker.execute(() => tool.execute(input));
            }
            return tool.execute(input);
        };

        try {
            const result = await withRetry(
                operation,
                tool.retryConfig,
                (attempt, error, delay) => {
                    console.log(`[${tool.name}] Retry ${attempt}: ${error.userMessage} (waiting ${delay}ms)`);
                }
            );
            return { success: true, result };
        } catch (error) {
            const classified = error as ClassifiedError;
            this.logError(tool.name, classified);

            // Try fallback
            if (tool.fallback) {
                try {
                    const fallbackResult = await tool.fallback(input, classified);
                    return { success: true, result: fallbackResult };
                } catch (fallbackError) {
                    // Fallback also failed
                    console.error(`[${tool.name}] Fallback failed:`, fallbackError);
                }
            }

            return { success: false, error: classified };
        }
    }

    private getCircuitBreaker(name: string): CircuitBreaker {
        if (!this.circuitBreakers.has(name)) {
            this.circuitBreakers.set(name, new CircuitBreaker());
        }
        return this.circuitBreakers.get(name)!;
    }

    private logError(tool: string, error: ClassifiedError): void {
        this.errorLog.push({ tool, error, timestamp: Date.now() });

        // Keep only last 100 errors
        if (this.errorLog.length > 100) {
            this.errorLog = this.errorLog.slice(-100);
        }
    }

    /**
     * Get error statistics
     */
    getStats(): {
        total: number;
        byTool: Record<string, number>;
        byCategory: Record<string, number>;
    } {
        const byTool: Record<string, number> = {};
        const byCategory: Record<string, number> = {};

        for (const entry of this.errorLog) {
            byTool[entry.tool] = (byTool[entry.tool] || 0) + 1;
            byCategory[entry.error.category] = (byCategory[entry.error.category] || 0) + 1;
        }

        return { total: this.errorLog.length, byTool, byCategory };
    }
}

export default ResilientExecutor;
