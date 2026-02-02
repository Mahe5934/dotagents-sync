---
name: agent-memory-vector-stores
description: Implement persistent and shared memory for AI agents using vector stores. Covers embedding strategies, retrieval patterns, memory hierarchies, and cross-agent knowledge sharing. Use when agents need long-term memory, context beyond window limits, or shared knowledge bases.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, vector database access (Pinecone, Qdrant, or local).
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: infrastructure
  runtime: nodejs
  platform: multi
  tags: [ai-agent, memory, vector-store, embeddings, rag, knowledge-base]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Agent Memory with Vector Stores

## When to use this skill

Use this skill when implementing persistent memory for AI agents that need to recall information across sessions or share knowledge between agents.

**Primary Use Cases:**
- Long-term agent memory beyond context window
- Shared knowledge bases for multi-agent systems
- Retrieval-augmented generation (RAG) for agents
- Episodic memory for conversation history
- Semantic search over agent experiences

**Trigger Keywords:**
agent memory, vector store, embeddings, RAG, long-term memory, knowledge base, semantic search, Pinecone, Qdrant, ChromaDB, memory retrieval, agent recall

**Applicable Situations:**
- **Context Overflow**: Agent needs more context than window allows
- **Cross-Session Persistence**: Remember user preferences across conversations
- **Multi-Agent Knowledge**: Share learnings between specialized agents
- **Experience Replay**: Learn from past successful interactions
- **Document Grounding**: Agent needs access to large document collections

**Related Skills:**
- `llm-context-window-management` - Managing context limits
- `agent-single-vs-multi-patterns` - Multi-agent architectures
- `agent-orchestration-strategies` - Agent coordination

**When NOT to use:**
- Simple stateless Q&A without memory requirements
- When full context fits in model window
- Real-time applications where retrieval latency is prohibitive

## Prerequisites

### Required Packages
```bash
npm install @anthropic-ai/sdk openai @pinecone-database/pinecone
# Or for local development
npm install chromadb
```

### Environment Variables
```bash
ANTHROPIC_API_KEY=your_anthropic_key
OPENAI_API_KEY=your_openai_key  # For embeddings
PINECONE_API_KEY=your_pinecone_key
PINECONE_INDEX=your_index_name
```

## Instructions

### Step 1: Set Up Vector Store Client

```typescript
// vectorStore.ts
import { Pinecone } from '@pinecone-database/pinecone';
import OpenAI from 'openai';

interface MemoryEntry {
  id: string;
  content: string;
  metadata: {
    timestamp: number;
    agentId: string;
    type: 'episodic' | 'semantic' | 'procedural';
    importance: number;
  };
  embedding?: number[];
}

class VectorMemoryStore {
  private pinecone: Pinecone;
  private openai: OpenAI;
  private indexName: string;

  constructor() {
    this.pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY!
    });
    this.openai = new OpenAI();
    this.indexName = process.env.PINECONE_INDEX!;
  }

  async embed(text: string): Promise<number[]> {
    const response = await this.openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: text
    });
    return response.data[0].embedding;
  }

  async store(entry: MemoryEntry): Promise<void> {
    const embedding = await this.embed(entry.content);
    const index = this.pinecone.index(this.indexName);

    await index.upsert([{
      id: entry.id,
      values: embedding,
      metadata: {
        content: entry.content,
        ...entry.metadata
      }
    }]);
  }

  async retrieve(
    query: string,
    options: { topK?: number; filter?: Record<string, unknown> } = {}
  ): Promise<MemoryEntry[]> {
    const embedding = await this.embed(query);
    const index = this.pinecone.index(this.indexName);

    const results = await index.query({
      vector: embedding,
      topK: options.topK || 5,
      includeMetadata: true,
      filter: options.filter
    });

    return results.matches?.map(match => ({
      id: match.id,
      content: match.metadata?.content as string,
      metadata: {
        timestamp: match.metadata?.timestamp as number,
        agentId: match.metadata?.agentId as string,
        type: match.metadata?.type as 'episodic' | 'semantic' | 'procedural',
        importance: match.metadata?.importance as number
      }
    })) || [];
  }

  async delete(id: string): Promise<void> {
    const index = this.pinecone.index(this.indexName);
    await index.deleteOne(id);
  }
}
```

### Step 2: Implement Memory-Augmented Agent

```typescript
// memoryAgent.ts
import Anthropic from '@anthropic-ai/sdk';
import { v4 as uuidv4 } from 'uuid';

class MemoryAugmentedAgent {
  private client: Anthropic;
  private memory: VectorMemoryStore;
  private agentId: string;
  private conversationHistory: Anthropic.MessageParam[] = [];

  constructor(agentId: string) {
    this.client = new Anthropic();
    this.memory = new VectorMemoryStore();
    this.agentId = agentId;
  }

  async run(userMessage: string): Promise<string> {
    // Step 1: Retrieve relevant memories
    const memories = await this.memory.retrieve(userMessage, {
      topK: 5,
      filter: { agentId: this.agentId }
    });

    const memoryContext = memories.length > 0
      ? `\n\nRelevant memories:\n${memories.map(m => `- ${m.content}`).join('\n')}`
      : '';

    // Step 2: Generate response with memory context
    this.conversationHistory.push({
      role: 'user',
      content: userMessage
    });

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      system: `You are a helpful assistant with access to your memories.${memoryContext}`,
      messages: this.conversationHistory
    });

    const text = response.content[0];
    const responseText = text.type === 'text' ? text.text : '';

    this.conversationHistory.push({
      role: 'assistant',
      content: responseText
    });

    // Step 3: Store important information as new memories
    await this.extractAndStoreMemories(userMessage, responseText);

    return responseText;
  }

  private async extractAndStoreMemories(
    userMessage: string,
    response: string
  ): Promise<void> {
    // Use LLM to extract memorable information
    const extraction = await this.client.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 500,
      system: `Extract key facts worth remembering from this exchange. 
Output JSON: {"memories": [{"content": "fact", "importance": 1-10, "type": "episodic|semantic|procedural"}]}
Return empty array if nothing worth remembering.`,
      messages: [{
        role: 'user',
        content: `User: ${userMessage}\nAssistant: ${response}`
      }]
    });

    const text = extraction.content[0];
    if (text.type !== 'text') return;

    try {
      const { memories } = JSON.parse(text.text);
      
      for (const mem of memories) {
        if (mem.importance >= 5) { // Only store important memories
          await this.memory.store({
            id: uuidv4(),
            content: mem.content,
            metadata: {
              timestamp: Date.now(),
              agentId: this.agentId,
              type: mem.type,
              importance: mem.importance
            }
          });
        }
      }
    } catch (e) {
      // Parsing failed, skip memory storage
    }
  }
}
```

### Step 3: Implement Memory Hierarchies

```typescript
// hierarchicalMemory.ts
interface MemoryLayer {
  name: string;
  capacity: number;
  ttlMs: number;
  store: Map<string, MemoryEntry>;
}

class HierarchicalMemory {
  private layers: MemoryLayer[];
  private vectorStore: VectorMemoryStore;

  constructor() {
    this.layers = [
      { name: 'working', capacity: 10, ttlMs: 60000, store: new Map() },
      { name: 'short-term', capacity: 100, ttlMs: 3600000, store: new Map() },
      { name: 'long-term', capacity: Infinity, ttlMs: Infinity, store: new Map() }
    ];
    this.vectorStore = new VectorMemoryStore();
  }

  async remember(entry: MemoryEntry): Promise<void> {
    // Start in working memory
    this.addToLayer('working', entry);
    
    // Important memories go directly to long-term
    if (entry.metadata.importance >= 8) {
      await this.promoteToLongTerm(entry);
    }
  }

  private addToLayer(layerName: string, entry: MemoryEntry): void {
    const layer = this.layers.find(l => l.name === layerName);
    if (!layer) return;

    // Evict if at capacity (LRU)
    if (layer.store.size >= layer.capacity) {
      const oldest = [...layer.store.entries()]
        .sort((a, b) => a[1].metadata.timestamp - b[1].metadata.timestamp)[0];
      
      if (oldest) {
        layer.store.delete(oldest[0]);
        this.demoteToNextLayer(layerName, oldest[1]);
      }
    }

    layer.store.set(entry.id, entry);
  }

  private demoteToNextLayer(currentLayer: string, entry: MemoryEntry): void {
    const layerIndex = this.layers.findIndex(l => l.name === currentLayer);
    if (layerIndex < this.layers.length - 1) {
      const nextLayer = this.layers[layerIndex + 1];
      this.addToLayer(nextLayer.name, entry);
    }
  }

  private async promoteToLongTerm(entry: MemoryEntry): Promise<void> {
    await this.vectorStore.store(entry);
    this.addToLayer('long-term', entry);
  }

  async recall(query: string): Promise<MemoryEntry[]> {
    const results: MemoryEntry[] = [];

    // Check in-memory layers first (fastest)
    for (const layer of this.layers) {
      for (const entry of layer.store.values()) {
        if (entry.content.toLowerCase().includes(query.toLowerCase())) {
          results.push(entry);
        }
      }
    }

    // Then semantic search in vector store
    const vectorResults = await this.vectorStore.retrieve(query, { topK: 5 });
    results.push(...vectorResults);

    // Deduplicate and sort by importance
    const unique = [...new Map(results.map(r => [r.id, r])).values()];
    return unique.sort((a, b) => b.metadata.importance - a.metadata.importance);
  }
}
```

### Step 4: Implement Cross-Agent Memory Sharing

```typescript
// sharedMemory.ts
class SharedAgentMemory {
  private vectorStore: VectorMemoryStore;
  private subscriptions: Map<string, (entry: MemoryEntry) => void> = new Map();

  constructor() {
    this.vectorStore = new VectorMemoryStore();
  }

  async publish(
    entry: MemoryEntry,
    visibility: 'private' | 'team' | 'global' = 'team'
  ): Promise<void> {
    const enrichedEntry = {
      ...entry,
      metadata: {
        ...entry.metadata,
        visibility
      }
    };

    await this.vectorStore.store(enrichedEntry);

    // Notify subscribers
    if (visibility !== 'private') {
      for (const [agentId, callback] of this.subscriptions) {
        if (agentId !== entry.metadata.agentId) {
          callback(enrichedEntry);
        }
      }
    }
  }

  subscribe(agentId: string, callback: (entry: MemoryEntry) => void): void {
    this.subscriptions.set(agentId, callback);
  }

  async queryShared(
    query: string,
    requestingAgentId: string
  ): Promise<MemoryEntry[]> {
    const results = await this.vectorStore.retrieve(query, {
      topK: 10,
      filter: {
        $or: [
          { agentId: requestingAgentId },
          { visibility: 'team' },
          { visibility: 'global' }
        ]
      }
    });

    return results;
  }
}
```

## Examples

### Example 1: Personal Assistant with Memory

```typescript
const assistant = new MemoryAugmentedAgent('personal-assistant');

// First conversation
await assistant.run("My name is Alex and I prefer dark mode.");
// Stores: "User's name is Alex", "User prefers dark mode"

// Later conversation (memories retrieved)
await assistant.run("What theme should you use for me?");
// Response: "Based on your preference, I'll use dark mode, Alex!"
```

### Example 2: Knowledge-Sharing Agent Team

```typescript
const sharedMemory = new SharedAgentMemory();

const researcher = new MemoryAugmentedAgent('researcher');
const writer = new MemoryAugmentedAgent('writer');

// Researcher publishes findings
await sharedMemory.publish({
  id: uuidv4(),
  content: 'React 19 introduces use() hook for promises',
  metadata: {
    timestamp: Date.now(),
    agentId: 'researcher',
    type: 'semantic',
    importance: 8
  }
}, 'team');

// Writer queries shared knowledge
const memories = await sharedMemory.queryShared(
  'React hooks',
  'writer'
);
// Returns researcher's findings
```

## Edge Cases

### Case 1: Embedding Rate Limits

**Handling:**
```typescript
async embedWithRetry(text: string, retries = 3): Promise<number[]> {
  for (let i = 0; i < retries; i++) {
    try {
      return await this.embed(text);
    } catch (error) {
      if (error.status === 429) {
        await new Promise(r => setTimeout(r, 1000 * (i + 1)));
        continue;
      }
      throw error;
    }
  }
  throw new Error('Embedding failed after retries');
}
```

### Case 2: Memory Pollution

**Prevention:**
```typescript
async storeWithValidation(entry: MemoryEntry): Promise<boolean> {
  // Check for duplicates
  const existing = await this.retrieve(entry.content, { topK: 1 });
  if (existing.length > 0 && this.similarity(existing[0], entry) > 0.95) {
    return false; // Skip duplicate
  }

  // Validate content quality
  if (entry.content.length < 10 || entry.metadata.importance < 3) {
    return false; // Skip low-quality
  }

  await this.store(entry);
  return true;
}
```

## Troubleshooting

### Issue 1: Slow Retrieval

**Solution**: Add caching layer.
```typescript
const cache = new Map<string, { results: MemoryEntry[]; timestamp: number }>();
const CACHE_TTL = 60000;

async retrieveWithCache(query: string): Promise<MemoryEntry[]> {
  const cached = cache.get(query);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.results;
  }

  const results = await this.retrieve(query);
  cache.set(query, { results, timestamp: Date.now() });
  return results;
}
```

### Issue 2: Irrelevant Memories Retrieved

**Solution**: Increase similarity threshold.
```typescript
const results = await index.query({
  vector: embedding,
  topK: 10,
  includeMetadata: true
});

return results.matches
  ?.filter(m => m.score && m.score > 0.75) // Minimum similarity
  .map(/* ... */);
```

## Best Practices

### 1. Batch Embeddings
```typescript
async embedBatch(texts: string[]): Promise<number[][]> {
  const response = await this.openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: texts
  });
  return response.data.map(d => d.embedding);
}
```

### 2. Implement Memory Decay
```typescript
function calculateRelevance(entry: MemoryEntry): number {
  const ageHours = (Date.now() - entry.metadata.timestamp) / 3600000;
  const decayFactor = Math.exp(-ageHours / 168); // 1 week half-life
  return entry.metadata.importance * decayFactor;
}
```

### 3. Use Namespaces for Isolation
```typescript
const index = this.pinecone.index(this.indexName);
const namespaced = index.namespace(`agent-${this.agentId}`);
```

## Success Criteria

- [ ] Memories persist across agent sessions
- [ ] Retrieval returns relevant memories (>70% relevance)
- [ ] Memory hierarchy correctly promotes/demotes entries
- [ ] Cross-agent memory sharing works with visibility rules
- [ ] Embedding latency < 500ms
- [ ] Retrieval latency < 200ms for cached queries

## References

- [Pinecone Documentation](https://docs.pinecone.io/)
- [OpenAI Embeddings](https://platform.openai.com/docs/guides/embeddings)
- [ChromaDB](https://docs.trychroma.com/)
