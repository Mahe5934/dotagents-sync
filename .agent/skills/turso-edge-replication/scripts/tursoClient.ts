/**
 * tursoClient.ts
 * Turso/libSQL client utilities
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

import { createClient, Client, InStatement, ResultSet } from '@libsql/client';

// ============================================================================
// Types
// ============================================================================

export interface TursoConfig {
    url: string;
    authToken?: string;
    syncUrl?: string;
    syncInterval?: number;
}

export interface Column {
    name: string;
    type: 'TEXT' | 'INTEGER' | 'REAL' | 'BLOB';
    primaryKey?: boolean;
    notNull?: boolean;
    default?: string;
}

// ============================================================================
// Client Factory
// ============================================================================

export function createTursoClient(config: TursoConfig): Client {
    return createClient({
        url: config.url,
        authToken: config.authToken,
        syncUrl: config.syncUrl
    });
}

export function createLocalClient(localPath: string, remoteUrl?: string, authToken?: string): Client {
    const options: any = { url: `file:${localPath}` };

    if (remoteUrl) {
        options.syncUrl = remoteUrl;
        options.authToken = authToken;
    }

    return createClient(options);
}

// ============================================================================
// Repository Factory
// ============================================================================

export function createRepository<T extends { id: string }>(
    client: Client,
    tableName: string
) {
    return {
        async findById(id: string): Promise<T | null> {
            const result = await client.execute({
                sql: `SELECT * FROM ${tableName} WHERE id = ?`,
                args: [id]
            });
            return result.rows[0] as T | null;
        },

        async findAll(limit = 100): Promise<T[]> {
            const result = await client.execute({
                sql: `SELECT * FROM ${tableName} LIMIT ?`,
                args: [limit]
            });
            return result.rows as T[];
        },

        async findWhere(conditions: Partial<T>): Promise<T[]> {
            const entries = Object.entries(conditions);
            const where = entries.map(([key]) => `${key} = ?`).join(' AND ');
            const args = entries.map(([_, value]) => value);

            const result = await client.execute({
                sql: `SELECT * FROM ${tableName} WHERE ${where}`,
                args
            });
            return result.rows as T[];
        },

        async create(data: Omit<T, 'id'>): Promise<T> {
            const id = crypto.randomUUID();
            const fullData = { id, ...data } as Record<string, unknown>;
            const columns = Object.keys(fullData);
            const placeholders = columns.map(() => '?').join(', ');
            const values = Object.values(fullData);

            await client.execute({
                sql: `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${placeholders})`,
                args: values
            });

            return { id, ...data } as T;
        },

        async update(id: string, data: Partial<Omit<T, 'id'>>): Promise<boolean> {
            const entries = Object.entries(data);
            const set = entries.map(([key]) => `${key} = ?`).join(', ');
            const args = [...entries.map(([_, value]) => value), id];

            const result = await client.execute({
                sql: `UPDATE ${tableName} SET ${set} WHERE id = ?`,
                args
            });

            return result.rowsAffected > 0;
        },

        async delete(id: string): Promise<boolean> {
            const result = await client.execute({
                sql: `DELETE FROM ${tableName} WHERE id = ?`,
                args: [id]
            });
            return result.rowsAffected > 0;
        }
    };
}

// ============================================================================
// Transaction Helper
// ============================================================================

export async function withTransaction<T>(
    client: Client,
    callback: (tx: {
        execute: (stmt: InStatement) => Promise<ResultSet>;
    }) => Promise<T>
): Promise<T> {
    const tx = await client.transaction('write');

    try {
        const result = await callback({
            execute: (stmt) => tx.execute(stmt)
        });
        await tx.commit();
        return result;
    } catch (error) {
        await tx.rollback();
        throw error;
    }
}

// ============================================================================
// Batch Helper
// ============================================================================

export async function batch(
    client: Client,
    statements: InStatement[]
): Promise<ResultSet[]> {
    return client.batch(statements, 'write');
}

// ============================================================================
// Sync Manager
// ============================================================================

export class SyncManager {
    private client: Client;
    private intervalId?: NodeJS.Timeout;

    constructor(client: Client) {
        this.client = client;
    }

    async sync(): Promise<void> {
        await (this.client as any).sync?.();
    }

    startAutoSync(intervalMs = 30000): void {
        this.stopAutoSync();
        this.intervalId = setInterval(() => this.sync(), intervalMs);
    }

    stopAutoSync(): void {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = undefined;
        }
    }
}

// ============================================================================
// Schema Generator
// ============================================================================

export function generateCreateTable(tableName: string, columns: Column[]): string {
    const columnDefs = columns.map(col => {
        const parts = [col.name, col.type];
        if (col.primaryKey) parts.push('PRIMARY KEY');
        if (col.notNull) parts.push('NOT NULL');
        if (col.default !== undefined) parts.push(`DEFAULT ${col.default}`);
        return parts.join(' ');
    });

    return `CREATE TABLE IF NOT EXISTS ${tableName} (\n  ${columnDefs.join(',\n  ')}\n)`;
}

export default {
    createTursoClient,
    createLocalClient,
    createRepository,
    withTransaction,
    batch,
    SyncManager,
    generateCreateTable
};
