/**
 * drizzleHelpers.ts
 * Drizzle ORM helper utilities
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

import { sql, SQL, eq } from 'drizzle-orm';
import { PgTable, PgColumn, PgTableWithColumns } from 'drizzle-orm/pg-core';

// ============================================================================
// Types
// ============================================================================

export type InferSelect<T extends PgTable> = T['$inferSelect'];
export type InferInsert<T extends PgTable> = T['$inferInsert'];

export interface PaginationParams {
    page: number;
    limit: number;
}

export interface PaginatedResult<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
}

// ============================================================================
// Repository Factory
// ============================================================================

export function createRepository<T extends PgTableWithColumns<any>>(
    db: any,
    table: T,
    idColumn: PgColumn<any>
) {
    type Select = T['$inferSelect'];
    type Insert = T['$inferInsert'];

    return {
        findById: async (id: string): Promise<Select | undefined> => {
            const [result] = await db.select().from(table).where(eq(idColumn, id));
            return result;
        },

        findAll: async (): Promise<Select[]> => {
            return db.select().from(table);
        },

        findMany: async (
            where: SQL | undefined,
            options?: { limit?: number; offset?: number }
        ): Promise<Select[]> => {
            let query = db.select().from(table);
            if (where) query = query.where(where);
            if (options?.limit) query = query.limit(options.limit);
            if (options?.offset) query = query.offset(options.offset);
            return query;
        },

        create: async (data: Insert): Promise<Select> => {
            const [result] = await db.insert(table).values(data).returning();
            return result;
        },

        createMany: async (data: Insert[]): Promise<Select[]> => {
            return db.insert(table).values(data).returning();
        },

        update: async (id: string, data: Partial<Insert>): Promise<Select | undefined> => {
            const [result] = await db
                .update(table)
                .set(data)
                .where(eq(idColumn, id))
                .returning();
            return result;
        },

        delete: async (id: string): Promise<boolean> => {
            const result = await db.delete(table).where(eq(idColumn, id));
            return result.rowCount > 0;
        },

        count: async (where?: SQL): Promise<number> => {
            const query = db.select({ count: sql<number>`count(*)` }).from(table);
            if (where) query.where(where);
            const [{ count }] = await query;
            return Number(count);
        }
    };
}

// ============================================================================
// Pagination
// ============================================================================

export async function paginate<T>(
    query: Promise<T[]>,
    countQuery: Promise<number>,
    params: PaginationParams
): Promise<PaginatedResult<T>> {
    const [data, total] = await Promise.all([query, countQuery]);

    const totalPages = Math.ceil(total / params.limit);

    return {
        data,
        pagination: {
            page: params.page,
            limit: params.limit,
            total,
            totalPages,
            hasNext: params.page < totalPages,
            hasPrev: params.page > 1
        }
    };
}

// ============================================================================
// Query Builders
// ============================================================================

export function buildSearchCondition(
    column: PgColumn<any>,
    searchTerm: string
): SQL {
    return sql`${column} ILIKE ${'%' + searchTerm + '%'}`;
}

export function buildDateRangeCondition(
    column: PgColumn<any>,
    from?: Date,
    to?: Date
): SQL | undefined {
    if (from && to) {
        return sql`${column} BETWEEN ${from} AND ${to}`;
    }
    if (from) {
        return sql`${column} >= ${from}`;
    }
    if (to) {
        return sql`${column} <= ${to}`;
    }
    return undefined;
}

export function combineConditions(conditions: (SQL | undefined)[]): SQL | undefined {
    const validConditions = conditions.filter(Boolean) as SQL[];
    if (validConditions.length === 0) return undefined;
    if (validConditions.length === 1) return validConditions[0];

    return sql.join(validConditions, sql` AND `);
}

// ============================================================================
// Transaction Helper
// ============================================================================

export async function withTransaction<T>(
    db: any,
    callback: (tx: any) => Promise<T>
): Promise<T> {
    return db.transaction(async (tx: any) => {
        try {
            return await callback(tx);
        } catch (error) {
            throw error; // Transaction will be rolled back
        }
    });
}

// ============================================================================
// Soft Delete Helpers
// ============================================================================

export function withSoftDelete<T extends PgTableWithColumns<any>>(
    db: any,
    table: T,
    idColumn: PgColumn<any>,
    deletedAtColumn: PgColumn<any>
) {
    return {
        ...createRepository(db, table, idColumn),

        softDelete: async (id: string): Promise<boolean> => {
            const result = await db
                .update(table)
                .set({ [deletedAtColumn.name]: new Date() })
                .where(eq(idColumn, id));
            return result.rowCount > 0;
        },

        restore: async (id: string): Promise<boolean> => {
            const result = await db
                .update(table)
                .set({ [deletedAtColumn.name]: null })
                .where(eq(idColumn, id));
            return result.rowCount > 0;
        },

        findActive: async () => {
            return db.select().from(table).where(sql`${deletedAtColumn} IS NULL`);
        },

        findDeleted: async () => {
            return db.select().from(table).where(sql`${deletedAtColumn} IS NOT NULL`);
        }
    };
}

// ============================================================================
// Schema Generator
// ============================================================================

export function generateSchemaTemplate(tableName: string, columns: string[]): string {
    const lines = [
        `import { pgTable, uuid, text, timestamp } from 'drizzle-orm/pg-core';`,
        '',
        `export const ${tableName} = pgTable('${tableName}', {`,
        `  id: uuid('id').primaryKey().defaultRandom(),`
    ];

    for (const col of columns) {
        lines.push(`  ${col}: text('${col}'),`);
    }

    lines.push(`  createdAt: timestamp('created_at').defaultNow().notNull(),`);
    lines.push(`  updatedAt: timestamp('updated_at').defaultNow().notNull()`);
    lines.push(`});`);

    return lines.join('\n');
}

export default {
    createRepository,
    paginate,
    buildSearchCondition,
    buildDateRangeCondition,
    combineConditions,
    withTransaction,
    withSoftDelete,
    generateSchemaTemplate
};
