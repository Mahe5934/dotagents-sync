/**
 * vectorMemoryStore.ts
 * Vector-based memory store for AI agents
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export interface MemoryEntry {
    id: string;
    content: string;
    embedding?: number[];
    metadata: MemoryMetadata;
    createdAt: number;
    accessedAt: number;
    accessCount: number;
}

export interface MemoryMetadata {
    type: 'fact' | 'preference' | 'context' | 'decision' | 'interaction';
    source: string;
    tags: string[];
    importance: number;  // 0-1
    ttl?: number;        // Time to live in ms
}

export interface SearchResult {
    entry: MemoryEntry;
    score: number;
}

export interface MemoryStats {
    totalEntries: number;
    byType: Record<string, number>;
    averageImportance: number;
    oldestEntry: number;
    newestEntry: number;
}

// ============================================================================
// Simple Embedding (for demo - use real embeddings in production)
// ============================================================================

/**
 * Simple TF-IDF-like embedding for demonstration
 * In production, use OpenAI embeddings, Cohere, or local models
 */
function simpleEmbed(text: string, dimensions: number = 128): number[] {
    const words = text.toLowerCase().split(/\W+/).filter(w => w.length > 2);
    const embedding = new Array(dimensions).fill(0);

    for (const word of words) {
        // Hash word to dimension
        let hash = 0;
        for (let i = 0; i < word.length; i++) {
            hash = ((hash << 5) - hash) + word.charCodeAt(i);
            hash = hash & hash;
        }
        const dim = Math.abs(hash) % dimensions;
        embedding[dim] += 1;
    }

    // Normalize
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    if (magnitude > 0) {
        for (let i = 0; i < embedding.length; i++) {
            embedding[i] /= magnitude;
        }
    }

    return embedding;
}

/**
 * Cosine similarity between two vectors
 */
function cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
        dotProduct += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }

    const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
    return magnitude > 0 ? dotProduct / magnitude : 0;
}

// ============================================================================
// Vector Memory Store
// ============================================================================

export class VectorMemoryStore {
    private entries: Map<string, MemoryEntry> = new Map();
    private embedDimensions: number;

    constructor(embedDimensions: number = 128) {
        this.embedDimensions = embedDimensions;
    }

    /**
     * Add a memory entry
     */
    add(content: string, metadata: Partial<MemoryMetadata> = {}): MemoryEntry {
        const id = this.generateId();
        const now = Date.now();

        const entry: MemoryEntry = {
            id,
            content,
            embedding: simpleEmbed(content, this.embedDimensions),
            metadata: {
                type: metadata.type || 'context',
                source: metadata.source || 'agent',
                tags: metadata.tags || [],
                importance: metadata.importance ?? 0.5,
                ttl: metadata.ttl
            },
            createdAt: now,
            accessedAt: now,
            accessCount: 0
        };

        this.entries.set(id, entry);
        return entry;
    }

    /**
     * Search for similar memories
     */
    search(query: string, options: SearchOptions = {}): SearchResult[] {
        const {
            limit = 5,
            minScore = 0.1,
            types,
            tags,
            minImportance = 0
        } = options;

        const queryEmbedding = simpleEmbed(query, this.embedDimensions);
        const results: SearchResult[] = [];
        const now = Date.now();

        for (const entry of this.entries.values()) {
            // Check TTL
            if (entry.metadata.ttl && now - entry.createdAt > entry.metadata.ttl) {
                continue;
            }

            // Filter by type
            if (types && !types.includes(entry.metadata.type)) {
                continue;
            }

            // Filter by tags
            if (tags && !tags.some(tag => entry.metadata.tags.includes(tag))) {
                continue;
            }

            // Filter by importance
            if (entry.metadata.importance < minImportance) {
                continue;
            }

            // Calculate similarity
            const score = cosineSimilarity(queryEmbedding, entry.embedding || []);

            if (score >= minScore) {
                results.push({ entry, score });
            }
        }

        // Sort by score (descending) and limit
        results.sort((a, b) => b.score - a.score);

        // Update access stats for returned entries
        for (const result of results.slice(0, limit)) {
            result.entry.accessedAt = now;
            result.entry.accessCount++;
        }

        return results.slice(0, limit);
    }

    /**
     * Get entry by ID
     */
    get(id: string): MemoryEntry | undefined {
        const entry = this.entries.get(id);
        if (entry) {
            entry.accessedAt = Date.now();
            entry.accessCount++;
        }
        return entry;
    }

    /**
     * Update an entry
     */
    update(id: string, updates: Partial<Pick<MemoryEntry, 'content' | 'metadata'>>): MemoryEntry | undefined {
        const entry = this.entries.get(id);
        if (!entry) return undefined;

        if (updates.content) {
            entry.content = updates.content;
            entry.embedding = simpleEmbed(updates.content, this.embedDimensions);
        }

        if (updates.metadata) {
            entry.metadata = { ...entry.metadata, ...updates.metadata };
        }

        return entry;
    }

    /**
     * Delete an entry
     */
    delete(id: string): boolean {
        return this.entries.delete(id);
    }

    /**
     * Delete expired entries
     */
    cleanup(): number {
        const now = Date.now();
        let deleted = 0;

        for (const [id, entry] of this.entries) {
            if (entry.metadata.ttl && now - entry.createdAt > entry.metadata.ttl) {
                this.entries.delete(id);
                deleted++;
            }
        }

        return deleted;
    }

    /**
     * Get memory statistics
     */
    getStats(): MemoryStats {
        const byType: Record<string, number> = {};
        let totalImportance = 0;
        let oldest = Infinity;
        let newest = 0;

        for (const entry of this.entries.values()) {
            byType[entry.metadata.type] = (byType[entry.metadata.type] || 0) + 1;
            totalImportance += entry.metadata.importance;
            oldest = Math.min(oldest, entry.createdAt);
            newest = Math.max(newest, entry.createdAt);
        }

        return {
            totalEntries: this.entries.size,
            byType,
            averageImportance: this.entries.size > 0 ? totalImportance / this.entries.size : 0,
            oldestEntry: oldest === Infinity ? 0 : oldest,
            newestEntry: newest
        };
    }

    /**
     * Export all memories
     */
    export(): MemoryEntry[] {
        return Array.from(this.entries.values());
    }

    /**
     * Import memories
     */
    import(entries: MemoryEntry[]): void {
        for (const entry of entries) {
            this.entries.set(entry.id, entry);
        }
    }

    /**
     * Clear all memories
     */
    clear(): void {
        this.entries.clear();
    }

    private generateId(): string {
        return `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}

// ============================================================================
// Search Options
// ============================================================================

export interface SearchOptions {
    limit?: number;
    minScore?: number;
    types?: MemoryMetadata['type'][];
    tags?: string[];
    minImportance?: number;
}

// ============================================================================
// Hierarchical Memory (Short-term + Long-term)
// ============================================================================

export class HierarchicalMemory {
    private shortTerm: VectorMemoryStore;
    private longTerm: VectorMemoryStore;
    private consolidationThreshold: number;

    constructor(consolidationThreshold: number = 3) {
        this.shortTerm = new VectorMemoryStore();
        this.longTerm = new VectorMemoryStore();
        this.consolidationThreshold = consolidationThreshold;
    }

    /**
     * Add to short-term memory
     */
    remember(content: string, metadata: Partial<MemoryMetadata> = {}): MemoryEntry {
        return this.shortTerm.add(content, {
            ...metadata,
            ttl: metadata.ttl ?? 24 * 60 * 60 * 1000  // Default 24 hours
        });
    }

    /**
     * Search both memory stores
     */
    recall(query: string, options: SearchOptions = {}): SearchResult[] {
        const shortTermResults = this.shortTerm.search(query, options);
        const longTermResults = this.longTerm.search(query, options);

        // Merge and deduplicate by content similarity
        const allResults = [...shortTermResults, ...longTermResults];
        allResults.sort((a, b) => b.score - a.score);

        return allResults.slice(0, options.limit || 5);
    }

    /**
     * Move frequently accessed memories to long-term
     */
    consolidate(): number {
        let consolidated = 0;

        for (const entry of this.shortTerm.export()) {
            if (entry.accessCount >= this.consolidationThreshold) {
                // Move to long-term (without TTL)
                this.longTerm.add(entry.content, {
                    ...entry.metadata,
                    ttl: undefined,
                    importance: Math.min(1, entry.metadata.importance + 0.1)
                });
                this.shortTerm.delete(entry.id);
                consolidated++;
            }
        }

        return consolidated;
    }

    /**
     * Get stats for both stores
     */
    getStats(): { shortTerm: MemoryStats; longTerm: MemoryStats } {
        return {
            shortTerm: this.shortTerm.getStats(),
            longTerm: this.longTerm.getStats()
        };
    }
}

export default VectorMemoryStore;
