---
name: agent-tool-error-handling
description: Robust error handling patterns for AI agent tool calls. Covers retry strategies, fallback mechanisms, error classification, graceful degradation, and user-facing error messages. Use when agents fail tool calls or need resilient tool execution.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+ and async programming knowledge.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: meta
  runtime: multi
  platform: multi
  tags: [ai-agent, error-handling, tools, retry, fallback, resilience]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Agent Tool Error Handling

## When to use this skill

Use this skill when building robust AI agents that need to handle tool execution failures gracefully without crashing or confusing users.

**Primary Use Cases:**
- Implementing retry logic for flaky tool calls
- Creating fallback strategies when primary tools fail
- Classifying and routing different error types
- Providing meaningful error messages to users
- Building self-healing agent systems

**Trigger Keywords:**
tool error, agent failure, retry logic, fallback, error handling, graceful degradation, tool timeout, API error, agent recovery, error classification

**Applicable Situations:**
- **Network Failures**: API timeouts, connection drops
- **Rate Limiting**: 429 errors from external services
- **Invalid Inputs**: Malformed tool parameters from LLM
- **Resource Exhaustion**: Memory or quota limits
- **Transient Errors**: Temporary service unavailability

## Prerequisites

### Required Knowledge
- TypeScript async/await patterns
- Error handling best practices
- Agent tool calling concepts

### Required Packages
```bash
npm install @anthropic-ai/sdk zod
```

## Instructions

### Step 1: Define Error Classification

```typescript
// errorClassification.ts
enum ErrorCategory {
  TRANSIENT = 'transient',      // Retry immediately
  RATE_LIMITED = 'rate_limited', // Retry with backoff
  INVALID_INPUT = 'invalid_input', // Fix input and retry
  PERMANENT = 'permanent',       // Don't retry, use fallback
  UNKNOWN = 'unknown'            // Log and investigate
}

interface ClassifiedError {
  category: ErrorCategory;
  originalError: Error;
  retryable: boolean;
  suggestedDelay: number;
  userMessage: string;
}

function classifyError(error: unknown): ClassifiedError {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    
    // Rate limiting
    if (message.includes('429') || message.includes('rate limit')) {
      return {
        category: ErrorCategory.RATE_LIMITED,
        originalError: error,
        retryable: true,
        suggestedDelay: 5000,
        userMessage: 'Service is busy, retrying shortly...'
      };
    }

    // Network errors
    if (message.includes('timeout') || message.includes('econnrefused')) {
      return {
        category: ErrorCategory.TRANSIENT,
        originalError: error,
        retryable: true,
        suggestedDelay: 1000,
        userMessage: 'Connection issue, retrying...'
      };
    }

    // Invalid input
    if (message.includes('invalid') || message.includes('validation')) {
      return {
        category: ErrorCategory.INVALID_INPUT,
        originalError: error,
        retryable: true,
        suggestedDelay: 0,
        userMessage: 'Adjusting approach...'
      };
    }

    // Authentication errors
    if (message.includes('401') || message.includes('403')) {
      return {
        category: ErrorCategory.PERMANENT,
        originalError: error,
        retryable: false,
        suggestedDelay: 0,
        userMessage: 'Access denied - please check credentials'
      };
    }
  }

  return {
    category: ErrorCategory.UNKNOWN,
    originalError: error instanceof Error ? error : new Error(String(error)),
    retryable: false,
    suggestedDelay: 0,
    userMessage: 'An unexpected error occurred'
  };
}
```

### Step 2: Implement Retry with Exponential Backoff

```typescript
// retryStrategy.ts
interface RetryConfig {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxAttempts: 3,
  baseDelay: 1000,
  maxDelay: 30000,
  backoffMultiplier: 2
};

async function withRetry<T>(
  operation: () => Promise<T>,
  config: Partial<RetryConfig> = {}
): Promise<T> {
  const { maxAttempts, baseDelay, maxDelay, backoffMultiplier } = {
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

      const delay = Math.min(
        lastError.suggestedDelay || baseDelay * Math.pow(backoffMultiplier, attempt - 1),
        maxDelay
      );

      console.log(`Attempt ${attempt} failed: ${lastError.userMessage}. Retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}
```

### Step 3: Create Tool Executor with Error Handling

```typescript
// resilientToolExecutor.ts
import Anthropic from '@anthropic-ai/sdk';

interface Tool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<string>;
  fallback?: (params: Record<string, unknown>, error: ClassifiedError) => Promise<string>;
}

class ResilientToolExecutor {
  private tools: Map<string, Tool> = new Map();
  private errorLog: ClassifiedError[] = [];

  registerTool(tool: Tool): void {
    this.tools.set(tool.name, tool);
  }

  async execute(
    toolName: string,
    params: Record<string, unknown>
  ): Promise<{ success: boolean; result: string; error?: ClassifiedError }> {
    const tool = this.tools.get(toolName);
    if (!tool) {
      return {
        success: false,
        result: '',
        error: {
          category: ErrorCategory.PERMANENT,
          originalError: new Error(`Unknown tool: ${toolName}`),
          retryable: false,
          suggestedDelay: 0,
          userMessage: `Tool "${toolName}" not found`
        }
      };
    }

    try {
      const result = await withRetry(
        () => tool.execute(params),
        { maxAttempts: 3 }
      );
      return { success: true, result };
    } catch (error) {
      const classified = error as ClassifiedError;
      this.errorLog.push(classified);

      // Try fallback if available
      if (tool.fallback) {
        try {
          const fallbackResult = await tool.fallback(params, classified);
          return {
            success: true,
            result: `[Fallback] ${fallbackResult}`
          };
        } catch (fallbackError) {
          // Even fallback failed
        }
      }

      return {
        success: false,
        result: classified.userMessage,
        error: classified
      };
    }
  }

  getErrorStats(): { total: number; byCategory: Record<string, number> } {
    const byCategory: Record<string, number> = {};
    for (const error of this.errorLog) {
      byCategory[error.category] = (byCategory[error.category] || 0) + 1;
    }
    return { total: this.errorLog.length, byCategory };
  }
}
```

### Step 4: Integrate with Agent Loop

```typescript
// errorAwareAgent.ts
class ErrorAwareAgent {
  private client: Anthropic;
  private executor: ResilientToolExecutor;
  private consecutiveErrors = 0;
  private maxConsecutiveErrors = 3;

  constructor() {
    this.client = new Anthropic();
    this.executor = new ResilientToolExecutor();
    this.setupTools();
  }

  private setupTools(): void {
    this.executor.registerTool({
      name: 'search_web',
      description: 'Search the web for information',
      inputSchema: { type: 'object', properties: { query: { type: 'string' } } },
      execute: async (params) => {
        // Actual implementation
        return `Results for: ${params.query}`;
      },
      fallback: async (params) => {
        // Fallback to cached results or simplified search
        return `Cached results for: ${params.query}`;
      }
    });
  }

  async run(userMessage: string): Promise<string> {
    const messages: Anthropic.MessageParam[] = [
      { role: 'user', content: userMessage }
    ];

    while (true) {
      const response = await this.client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2000,
        tools: this.getToolDefinitions(),
        messages
      });

      // Check for tool use
      const toolUse = response.content.find(b => b.type === 'tool_use');
      
      if (!toolUse || toolUse.type !== 'tool_use') {
        // No tool use, return text response
        const text = response.content.find(b => b.type === 'text');
        return text?.type === 'text' ? text.text : '';
      }

      // Execute tool with error handling
      const result = await this.executor.execute(
        toolUse.name,
        toolUse.input as Record<string, unknown>
      );

      if (!result.success) {
        this.consecutiveErrors++;
        
        if (this.consecutiveErrors >= this.maxConsecutiveErrors) {
          // Too many errors, gracefully exit
          return `I encountered multiple issues while processing your request. ${result.result}. Please try again later or rephrase your request.`;
        }
      } else {
        this.consecutiveErrors = 0;
      }

      // Add tool result to conversation
      messages.push({
        role: 'assistant',
        content: response.content
      });
      messages.push({
        role: 'user',
        content: [{
          type: 'tool_result',
          tool_use_id: toolUse.id,
          content: result.result,
          is_error: !result.success
        }]
      });
    }
  }

  private getToolDefinitions(): Anthropic.Tool[] {
    return [
      {
        name: 'search_web',
        description: 'Search the web for information',
        input_schema: {
          type: 'object' as const,
          properties: { query: { type: 'string' } },
          required: ['query']
        }
      }
    ];
  }
}
```

## Examples

### Example 1: File Operation with Fallback

```typescript
executor.registerTool({
  name: 'read_file',
  description: 'Read file contents',
  inputSchema: {},
  execute: async (params) => {
    const fs = await import('fs/promises');
    return await fs.readFile(params.path as string, 'utf-8');
  },
  fallback: async (params, error) => {
    if (error.category === ErrorCategory.PERMANENT) {
      return `File "${params.path}" not found or inaccessible`;
    }
    // Try reading from backup location
    const fs = await import('fs/promises');
    const backupPath = (params.path as string).replace('/data/', '/backup/');
    return await fs.readFile(backupPath, 'utf-8');
  }
});
```

### Example 2: API Call with Circuit Breaker

```typescript
class CircuitBreaker {
  private failures = 0;
  private lastFailure = 0;
  private threshold = 5;
  private resetTimeout = 60000;

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.isOpen()) {
      throw new Error('Circuit breaker is open');
    }

    try {
      const result = await operation();
      this.failures = 0;
      return result;
    } catch (error) {
      this.failures++;
      this.lastFailure = Date.now();
      throw error;
    }
  }

  private isOpen(): boolean {
    if (this.failures < this.threshold) return false;
    if (Date.now() - this.lastFailure > this.resetTimeout) {
      this.failures = 0;
      return false;
    }
    return true;
  }
}
```

## Edge Cases

### Case 1: LLM Generates Invalid Tool Parameters

```typescript
function validateToolInput(
  toolName: string,
  params: unknown,
  schema: z.ZodSchema
): { valid: boolean; params?: Record<string, unknown>; error?: string } {
  const result = schema.safeParse(params);
  
  if (!result.success) {
    return {
      valid: false,
      error: `Invalid parameters for ${toolName}: ${result.error.message}`
    };
  }

  return { valid: true, params: result.data };
}
```

### Case 2: Tool Timeout

```typescript
async function withTimeout<T>(
  operation: () => Promise<T>,
  timeoutMs: number
): Promise<T> {
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('Operation timed out')), timeoutMs);
  });

  return Promise.race([operation(), timeoutPromise]);
}

// Usage
const result = await withTimeout(
  () => tool.execute(params),
  30000 // 30 second timeout
);
```

## Troubleshooting

### Issue 1: Infinite Retry Loop

**Cause**: Error never classified as non-retryable.

**Solution**: Add max retry limit and total timeout.
```typescript
const startTime = Date.now();
const maxTotalTime = 60000;

for (let attempt = 1; attempt <= maxAttempts; attempt++) {
  if (Date.now() - startTime > maxTotalTime) {
    throw new Error('Total retry time exceeded');
  }
  // ... retry logic
}
```

### Issue 2: Silent Failures

**Cause**: Errors swallowed without logging.

**Solution**: Always log errors before handling.
```typescript
catch (error) {
  console.error(`Tool ${toolName} failed:`, error);
  // Then handle...
}
```

## Best Practices

### 1. Fail Fast for Permanent Errors
```typescript
if (error.category === ErrorCategory.PERMANENT) {
  throw error; // Don't waste time retrying
}
```

### 2. Provide Context in Error Messages
```typescript
const userMessage = `Failed to ${toolName}: ${error.message}. Tried ${attempts} times.`;
```

### 3. Monitor Error Rates
```typescript
const stats = executor.getErrorStats();
if (stats.total > 10 && stats.byCategory.permanent > 5) {
  alertOperations('High permanent error rate detected');
}
```

## Success Criteria

- [ ] All tools have defined fallback strategies
- [ ] Transient errors trigger retry with backoff
- [ ] Permanent errors fail fast without retry
- [ ] Error logs include classification and context
- [ ] User-facing messages are helpful, not technical
- [ ] Circuit breaker prevents cascade failures

## References

- [Anthropic Tool Use](https://docs.anthropic.com/claude/docs/tool-use)
- [Retry Pattern - Microsoft](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)
- [Circuit Breaker Pattern](https://martinfowler.com/bliki/CircuitBreaker.html)
