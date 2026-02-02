---
name: llm-context-window-management
description: Manage LLM context windows effectively. Covers token counting, conversation summarization, sliding windows, RAG integration, and context prioritization. Use when building applications that need to work within context limits.
license: Apache-2.0
compatibility: Works with Claude, GPT-4, and other modern LLMs with context window limits.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: meta
  runtime: multi
  platform: multi
  tags: [llm, context-window, tokens, summarization, rag, memory]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# LLM Context Window Management

## When to use this skill

Use this skill when building LLM applications that need to manage context effectively, especially for long conversations or large documents.

**Primary Use Cases:**
- Managing long conversational agents
- Building document Q&A systems
- Implementing agents with memory
- Optimizing token usage for cost
- Handling large codebases

**Trigger Keywords:**
context window, token limit, conversation history, context overflow, summarization, sliding window, RAG context, token count, context management

## Prerequisites

### Required Packages
```bash
npm install @anthropic-ai/sdk tiktoken
```

## Instructions

### Step 1: Implement Token Counting

```typescript
// tokenCounter.ts
import { Tiktoken, encoding_for_model } from 'tiktoken';

class TokenCounter {
  private encoder: Tiktoken;
  private modelLimit: number;

  constructor(model: string = 'gpt-4') {
    this.encoder = encoding_for_model(model as any);
    this.modelLimit = this.getModelLimit(model);
  }

  private getModelLimit(model: string): number {
    const limits: Record<string, number> = {
      'claude-sonnet-4-20250514': 200000,
      'claude-3-opus-20240229': 200000,
      'gpt-4-turbo': 128000,
      'gpt-4': 8192,
      'gpt-3.5-turbo': 16384,
    };
    return limits[model] || 8192;
  }

  count(text: string): number {
    return this.encoder.encode(text).length;
  }

  countMessages(messages: Array<{ role: string; content: string }>): number {
    let total = 0;
    for (const msg of messages) {
      total += 4; // Message overhead
      total += this.count(msg.role);
      total += this.count(msg.content);
    }
    total += 2; // Reply prompt
    return total;
  }

  getRemainingTokens(usedTokens: number): number {
    return this.modelLimit - usedTokens;
  }

  isWithinLimit(tokens: number, reserveForResponse: number = 4096): boolean {
    return tokens + reserveForResponse < this.modelLimit;
  }
}

// Usage
const counter = new TokenCounter('claude-sonnet-4-20250514');
const tokens = counter.countMessages(conversationHistory);
console.log(`Using ${tokens} tokens, ${counter.getRemainingTokens(tokens)} remaining`);
```

### Step 2: Implement Sliding Window

```typescript
// slidingWindow.ts
interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

class SlidingWindowManager {
  private messages: Message[] = [];
  private counter: TokenCounter;
  private maxTokens: number;
  private responseReserve: number;

  constructor(
    model: string,
    maxTokens?: number,
    responseReserve: number = 4096
  ) {
    this.counter = new TokenCounter(model);
    this.maxTokens = maxTokens || this.counter.getRemainingTokens(0);
    this.responseReserve = responseReserve;
  }

  addMessage(message: Message): void {
    this.messages.push(message);
    this.trimToFit();
  }

  private trimToFit(): void {
    while (!this.isWithinLimit() && this.messages.length > 1) {
      // Never remove system message (first) or last user message
      const removeIndex = this.findRemovableMessage();
      if (removeIndex === -1) break;
      this.messages.splice(removeIndex, 1);
    }
  }

  private findRemovableMessage(): number {
    // Find oldest non-system message that isn't the last
    for (let i = 1; i < this.messages.length - 1; i++) {
      if (this.messages[i].role !== 'system') {
        return i;
      }
    }
    return -1;
  }

  private isWithinLimit(): boolean {
    const tokens = this.counter.countMessages(this.messages);
    return tokens + this.responseReserve < this.maxTokens;
  }

  getMessages(): Message[] {
    return [...this.messages];
  }

  getTokenUsage(): { used: number; limit: number; available: number } {
    const used = this.counter.countMessages(this.messages);
    return {
      used,
      limit: this.maxTokens,
      available: this.maxTokens - used - this.responseReserve,
    };
  }
}
```

### Step 3: Implement Conversation Summarization

```typescript
// conversationSummarizer.ts
import Anthropic from '@anthropic-ai/sdk';

class ConversationSummarizer {
  private client: Anthropic;
  private counter: TokenCounter;

  constructor() {
    this.client = new Anthropic();
    this.counter = new TokenCounter('claude-sonnet-4-20250514');
  }

  async summarize(messages: Message[]): Promise<string> {
    const conversationText = messages
      .map((m) => `${m.role}: ${m.content}`)
      .join('\n\n');

    const response = await this.client.messages.create({
      model: 'claude-3-haiku-20240307', // Use fast model for summarization
      max_tokens: 1000,
      system: `Summarize this conversation concisely. Capture:
1. Key topics discussed
2. Important decisions or conclusions
3. Unresolved questions
4. User preferences or context

Keep the summary under 500 words. Use bullet points.`,
      messages: [{ role: 'user', content: conversationText }],
    });

    const text = response.content[0];
    return text.type === 'text' ? text.text : '';
  }
}

class SummarizingWindowManager extends SlidingWindowManager {
  private summarizer: ConversationSummarizer;
  private summarizationThreshold: number;

  constructor(model: string, summarizationThreshold: number = 0.7) {
    super(model);
    this.summarizer = new ConversationSummarizer();
    this.summarizationThreshold = summarizationThreshold;
  }

  async addMessageWithSummarization(message: Message): Promise<void> {
    this.addMessage(message);

    const usage = this.getTokenUsage();
    const utilizationRatio = usage.used / usage.limit;

    if (utilizationRatio > this.summarizationThreshold) {
      await this.collapseHistory();
    }
  }

  private async collapseHistory(): Promise<void> {
    const messages = this.getMessages();
    if (messages.length < 5) return; // Not enough to summarize

    // Keep system message and recent messages
    const systemMessage = messages[0];
    const recentMessages = messages.slice(-4);
    const toSummarize = messages.slice(1, -4);

    if (toSummarize.length < 3) return;

    const summary = await this.summarizer.summarize(toSummarize);

    // Replace with summary
    this.messages = [
      systemMessage,
      {
        role: 'assistant',
        content: `[Previous conversation summary]\n${summary}`,
        timestamp: Date.now(),
      },
      ...recentMessages,
    ];
  }
}
```

### Step 4: Implement RAG Context Management

```typescript
// ragContextManager.ts
interface RetrievedChunk {
  content: string;
  source: string;
  relevanceScore: number;
  tokens: number;
}

class RAGContextManager {
  private counter: TokenCounter;
  private maxContextTokens: number;

  constructor(model: string, maxContextTokens: number) {
    this.counter = new TokenCounter(model);
    this.maxContextTokens = maxContextTokens;
  }

  selectChunks(
    chunks: RetrievedChunk[],
    query: string
  ): RetrievedChunk[] {
    // Sort by relevance
    const sorted = [...chunks].sort(
      (a, b) => b.relevanceScore - a.relevanceScore
    );

    const selected: RetrievedChunk[] = [];
    let totalTokens = 0;

    for (const chunk of sorted) {
      if (totalTokens + chunk.tokens > this.maxContextTokens) {
        continue; // Skip if doesn't fit
      }
      selected.push(chunk);
      totalTokens += chunk.tokens;
    }

    return selected;
  }

  buildContextPrompt(
    chunks: RetrievedChunk[],
    query: string
  ): string {
    const contexts = chunks
      .map(
        (c, i) =>
          `[Source ${i + 1}: ${c.source}]\n${c.content}`
      )
      .join('\n\n---\n\n');

    return `Answer the following question based on the provided context.
If the context doesn't contain enough information, say so.

## Context
${contexts}

## Question
${query}

## Answer`;
  }

  deduplicateChunks(chunks: RetrievedChunk[]): RetrievedChunk[] {
    const seen = new Set<string>();
    return chunks.filter((chunk) => {
      const key = chunk.content.slice(0, 100);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
}
```

### Step 5: Implement Priority-Based Context

```typescript
// priorityContext.ts
interface ContextItem {
  content: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  tokens?: number;
}

class PriorityContextManager {
  private counter: TokenCounter;
  private items: Map<string, ContextItem> = new Map();

  constructor(model: string) {
    this.counter = new TokenCounter(model);
  }

  addContext(id: string, item: ContextItem): void {
    item.tokens = this.counter.count(item.content);
    this.items.set(id, item);
  }

  removeContext(id: string): void {
    this.items.delete(id);
  }

  buildContext(maxTokens: number): string {
    const priorityOrder = ['critical', 'high', 'medium', 'low'];

    // Group by priority
    const byPriority = new Map<string, ContextItem[]>();
    for (const item of this.items.values()) {
      const list = byPriority.get(item.priority) || [];
      list.push(item);
      byPriority.set(item.priority, list);
    }

    // Select items by priority
    const selected: ContextItem[] = [];
    let totalTokens = 0;

    for (const priority of priorityOrder) {
      const items = byPriority.get(priority) || [];
      for (const item of items) {
        if (totalTokens + (item.tokens || 0) > maxTokens) {
          if (priority === 'critical') {
            // Critical items must fit - truncate if needed
            const truncated = this.truncateToFit(
              item.content,
              maxTokens - totalTokens
            );
            selected.push({ ...item, content: truncated });
          }
          continue;
        }
        selected.push(item);
        totalTokens += item.tokens || 0;
      }
    }

    return selected.map((i) => i.content).join('\n\n');
  }

  private truncateToFit(content: string, maxTokens: number): string {
    const words = content.split(' ');
    let result = '';
    
    for (const word of words) {
      const test = result + ' ' + word;
      if (this.counter.count(test) > maxTokens) break;
      result = test;
    }
    
    return result.trim() + '...';
  }
}
```

## Examples

### Example 1: Long Document Chat

```typescript
const docChat = new SummarizingWindowManager('claude-sonnet-4-20250514');

// Add document as system context
docChat.addMessage({
  role: 'system',
  content: 'You are a document assistant. Answer questions about the following document...',
  timestamp: Date.now(),
});

// Conversation continues, summarization happens automatically
await docChat.addMessageWithSummarization({
  role: 'user',
  content: 'What are the main findings?',
  timestamp: Date.now(),
});
```

### Example 2: Code Context for Agent

```typescript
const codeContext = new PriorityContextManager('claude-sonnet-4-20250514');

// Critical: Current file being edited
codeContext.addContext('current-file', {
  content: currentFileContent,
  priority: 'critical',
  category: 'current-work',
});

// High: Related files
for (const file of relatedFiles) {
  codeContext.addContext(file.path, {
    content: file.content,
    priority: 'high',
    category: 'related',
  });
}

// Medium: Project structure
codeContext.addContext('structure', {
  content: projectStructure,
  priority: 'medium',
  category: 'context',
});

const context = codeContext.buildContext(50000); // 50k tokens for context
```

## Edge Cases

### Case 1: Single Message Exceeds Limit

```typescript
function handleOversizedMessage(content: string, maxTokens: number): string {
  const tokens = counter.count(content);
  if (tokens <= maxTokens) return content;

  // Truncate with indication
  const truncated = truncateToFit(content, maxTokens - 100);
  return truncated + '\n\n[Content truncated due to length]';
}
```

### Case 2: System Prompt Too Large

```typescript
function validateSystemPrompt(prompt: string, model: string): void {
  const counter = new TokenCounter(model);
  const tokens = counter.count(prompt);
  const limit = counter.getRemainingTokens(0) * 0.2; // Max 20% for system

  if (tokens > limit) {
    throw new Error(
      `System prompt too large: ${tokens} tokens (limit: ${limit})`
    );
  }
}
```

## Troubleshooting

### Issue 1: Running Out of Context

**Solution**: Implement aggressive summarization.
```typescript
if (utilizationRatio > 0.6) {
  await summarizeOldMessages();
}
```

### Issue 2: Important Context Lost

**Solution**: Use priority system.
```typescript
markAsCritical(importantContextId);
// Critical items are never evicted
```

## Best Practices

### 1. Reserve Space for Response
```typescript
const responseReserve = 4096; // Don't use all context
const usableContext = contextLimit - responseReserve;
```

### 2. Count Tokens Before Sending
```typescript
const tokens = counter.countMessages(messages);
if (!counter.isWithinLimit(tokens)) {
  await trimContext();
}
```

### 3. Use Cheaper Models for Summarization
```typescript
// Use Haiku for summarization, Sonnet for main task
const summaryModel = 'claude-3-haiku-20240307';
```

## Success Criteria

- [ ] Token counting is accurate
- [ ] Context never exceeds limits
- [ ] Important context is preserved
- [ ] Summarization maintains key information
- [ ] RAG chunks are relevance-ranked
- [ ] Performance is acceptable

## References

- [Anthropic Context Windows](https://docs.anthropic.com/claude/docs/models-overview)
- [Tiktoken Library](https://github.com/openai/tiktoken)
