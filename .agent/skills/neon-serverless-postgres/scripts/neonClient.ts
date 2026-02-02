/**
 * neonClient.ts
 * Neon serverless PostgreSQL client utilities
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

import { neon, neonConfig, Pool, NeonQueryFunction } from '@neondatabase/serverless';

// ============================================================================
// Types
// ============================================================================

export interface NeonOptions {
    connectionString: string;
    fetchOptions?: RequestInit;
    poolSize?: number;
}

export interface QueryResult<T> {
    rows: T[];
    rowCount: number;
}

// ============================================================================
// HTTP Client (Edge-optimized)
// ============================================================================

export function createNeonClient(connectionString: string): NeonQueryFunction<false, false> {
    return neon(connectionString);
}

// ============================================================================
// Pool Client (WebSocket, for transactions)
// ============================================================================

export function createNeonPool(options: NeonOptions): Pool {
    // Enable WebSocket for connection pooling
    neonConfig.webSocketConstructor = globalThis.WebSocket;

    return new Pool({
        connectionString: options.connectionString,
        max: options.poolSize || 10
    });
}

// ============================================================================
// Transaction Helper
// ============================================================================

export async function withTransaction<T>(
    pool: Pool,
    callback: (query: (sql: string, params?: unknown[]) => Promise<QueryResult<unknown>>) => Promise<T>
): Promise<T> {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const result = await callback(async (sql, params) => {
            const res = await client.query(sql, params);
            return { rows: res.rows, rowCount: res.rowCount || 0 };
        });

        await client.query('COMMIT');
        return result;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

// ============================================================================
// Query Builder for Neon HTTP
// ============================================================================

export class NeonQueryBuilder {
    private sql: NeonQueryFunction<false, false>;

    constructor(connectionString: string) {
        this.sql = neon(connectionString);
    }

    async select<T>(table: string, options: {
        columns?: string[];
        where?: Record<string, unknown>;
        orderBy?: string;
        limit?: number;
        offset?: number;
    } = {}): Promise<T[]> {
        const cols = options.columns?.join(', ') || '*';
        let query = `SELECT ${cols} FROM ${table}`;
        const params: unknown[] = [];

        if (options.where) {
            const conditions = Object.entries(options.where).map(([key, value], i) => {
                params.push(value);
                return `${key} = $${i + 1}`;
            });
            query += ` WHERE ${conditions.join(' AND ')}`;
        }

        if (options.orderBy) {
            query += ` ORDER BY ${options.orderBy}`;
        }

        if (options.limit) {
            query += ` LIMIT ${options.limit}`;
        }

        if (options.offset) {
            query += ` OFFSET ${options.offset}`;
        }

        return this.sql(query, params) as unknown as Promise<T[]>;
    }

    async insert<T>(table: string, data: Record<string, unknown>): Promise<T> {
        const columns = Object.keys(data);
        const values = Object.values(data);
        const placeholders = columns.map((_, i) => `$${i + 1}`);

        const query = `
      INSERT INTO ${table} (${columns.join(', ')})
      VALUES (${placeholders.join(', ')})
      RETURNING *
    `;

        const result = await this.sql(query, values);
        return result[0] as T;
    }

    async update<T>(
        table: string,
        data: Record<string, unknown>,
        where: Record<string, unknown>
    ): Promise<T[]> {
        const params: unknown[] = [];
        let paramIndex = 1;

        const setClauses = Object.entries(data).map(([key, value]) => {
            params.push(value);
            return `${key} = $${paramIndex++}`;
        });

        const whereConditions = Object.entries(where).map(([key, value]) => {
            params.push(value);
            return `${key} = $${paramIndex++}`;
        });

        const query = `
      UPDATE ${table}
      SET ${setClauses.join(', ')}
      WHERE ${whereConditions.join(' AND ')}
      RETURNING *
    `;

        return this.sql(query, params) as unknown as Promise<T[]>;
    }

    async delete(table: string, where: Record<string, unknown>): Promise<number> {
        const params: unknown[] = [];
        const conditions = Object.entries(where).map(([key, value], i) => {
            params.push(value);
            return `${key} = $${i + 1}`;
        });

        const query = `DELETE FROM ${table} WHERE ${conditions.join(' AND ')}`;
        const result = await this.sql(query, params);
        return Array.isArray(result) ? result.length : 0;
    }
}

// ============================================================================
// Edge-optimized Repository
// ============================================================================

export function createEdgeRepository<T extends { id: string }>(
    connectionString: string,
    tableName: string
) {
    const sql = neon(connectionString);

    return {
        async findById(id: string): Promise<T | null> {
            const rows = await sql`SELECT * FROM ${sql(tableName)} WHERE id = ${id}`;
            return (rows[0] as T) || null;
        },

        async findAll(limit = 100): Promise<T[]> {
            return sql`SELECT * FROM ${sql(tableName)} LIMIT ${limit}` as unknown as Promise<T[]>;
        },

        async create(data: Omit<T, 'id'>): Promise<T> {
            const id = crypto.randomUUID();
            const fullData = { id, ...data };
            const columns = Object.keys(fullData);
            const values = Object.values(fullData);

            const query = `
        INSERT INTO ${tableName} (${columns.join(', ')})
        VALUES (${columns.map((_, i) => `$${i + 1}`).join(', ')})
        RETURNING *
      `;

            const result = await sql(query, values);
            return result[0] as T;
        },

        async delete(id: string): Promise<boolean> {
            const result = await sql`DELETE FROM ${sql(tableName)} WHERE id = ${id}`;
            return (result as any).rowCount > 0;
        }
    };
}

export default {
    createNeonClient,
    createNeonPool,
    withTransaction,
    NeonQueryBuilder,
    createEdgeRepository
};
