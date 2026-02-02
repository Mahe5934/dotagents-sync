/**
 * sqliteHelpers.ts
 * SQLite helper utilities
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

import Database, { Statement } from 'better-sqlite3';

// ============================================================================
// Types
// ============================================================================

export interface Column {
    name: string;
    type: 'TEXT' | 'INTEGER' | 'REAL' | 'BLOB';
    primaryKey?: boolean;
    notNull?: boolean;
    unique?: boolean;
    default?: string;
    references?: { table: string; column: string };
}

export interface TableSchema {
    name: string;
    columns: Column[];
    indexes?: Array<{ name: string; columns: string[]; unique?: boolean }>;
}

// ============================================================================
// Database Setup
// ============================================================================

export function createDatabase(path: string): Database.Database {
    const db = new Database(path);

    // Optimize for performance
    db.pragma('journal_mode = WAL');
    db.pragma('synchronous = NORMAL');
    db.pragma('foreign_keys = ON');
    db.pragma('cache_size = -64000'); // 64MB cache

    return db;
}

// ============================================================================
// Schema Generator
// ============================================================================

export function generateCreateTable(schema: TableSchema): string {
    const columnDefs = schema.columns.map(col => {
        const parts = [col.name, col.type];
        if (col.primaryKey) parts.push('PRIMARY KEY');
        if (col.notNull) parts.push('NOT NULL');
        if (col.unique) parts.push('UNIQUE');
        if (col.default !== undefined) parts.push(`DEFAULT ${col.default}`);
        if (col.references) {
            parts.push(`REFERENCES ${col.references.table}(${col.references.column}) ON DELETE CASCADE`);
        }
        return parts.join(' ');
    });

    let sql = `CREATE TABLE IF NOT EXISTS ${schema.name} (\n  ${columnDefs.join(',\n  ')}\n)`;

    if (schema.indexes) {
        for (const idx of schema.indexes) {
            const unique = idx.unique ? 'UNIQUE ' : '';
            sql += `;\n\nCREATE ${unique}INDEX IF NOT EXISTS ${idx.name} ON ${schema.name}(${idx.columns.join(', ')})`;
        }
    }

    return sql;
}

// ============================================================================
// Repository Factory
// ============================================================================

export function createRepository<T extends { id: string }>(
    db: Database.Database,
    tableName: string,
    columns: string[]
) {
    const stmts = {
        findById: db.prepare(`SELECT * FROM ${tableName} WHERE id = ?`),
        findAll: db.prepare(`SELECT * FROM ${tableName}`),
        insert: db.prepare(
            `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`
        ),
        update: db.prepare(
            `UPDATE ${tableName} SET ${columns.filter(c => c !== 'id').map(c => `${c} = ?`).join(', ')} WHERE id = ?`
        ),
        delete: db.prepare(`DELETE FROM ${tableName} WHERE id = ?`),
        count: db.prepare(`SELECT COUNT(*) as count FROM ${tableName}`)
    };

    return {
        findById(id: string): T | undefined {
            return stmts.findById.get(id) as T | undefined;
        },

        findAll(): T[] {
            return stmts.findAll.all() as T[];
        },

        create(data: Omit<T, 'id'>): T {
            const id = crypto.randomUUID();
            const values = columns.map(col => col === 'id' ? id : (data as any)[col]);
            stmts.insert.run(...values);
            return { id, ...data } as T;
        },

        update(id: string, data: Partial<Omit<T, 'id'>>): boolean {
            const existing = this.findById(id);
            if (!existing) return false;

            const values = columns
                .filter(c => c !== 'id')
                .map(col => (data as any)[col] ?? (existing as any)[col]);
            values.push(id);

            const result = stmts.update.run(...values);
            return result.changes > 0;
        },

        delete(id: string): boolean {
            const result = stmts.delete.run(id);
            return result.changes > 0;
        },

        count(): number {
            const result = stmts.count.get() as { count: number };
            return result.count;
        }
    };
}

// ============================================================================
// Migration Helper
// ============================================================================

export interface Migration {
    version: number;
    name: string;
    up: string;
    down: string;
}

export function runMigrations(db: Database.Database, migrations: Migration[]): void {
    // Create migrations table
    db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT DEFAULT (datetime('now'))
    )
  `);

    const getVersion = db.prepare('SELECT MAX(version) as version FROM _migrations');
    const insertMigration = db.prepare('INSERT INTO _migrations (version, name) VALUES (?, ?)');

    const { version: currentVersion } = getVersion.get() as { version: number | null };
    const startVersion = currentVersion ?? 0;

    const pending = migrations
        .filter(m => m.version > startVersion)
        .sort((a, b) => a.version - b.version);

    if (pending.length === 0) {
        console.log('No pending migrations');
        return;
    }

    const migrate = db.transaction(() => {
        for (const migration of pending) {
            console.log(`Running migration ${migration.version}: ${migration.name}`);
            db.exec(migration.up);
            insertMigration.run(migration.version, migration.name);
        }
    });

    migrate();
    console.log(`Applied ${pending.length} migrations`);
}

// ============================================================================
// Query Builder
// ============================================================================

export class QueryBuilder {
    private table: string;
    private selectColumns: string[] = ['*'];
    private whereConditions: string[] = [];
    private whereParams: unknown[] = [];
    private orderByClause?: string;
    private limitValue?: number;
    private offsetValue?: number;

    constructor(table: string) {
        this.table = table;
    }

    select(...columns: string[]): this {
        this.selectColumns = columns;
        return this;
    }

    where(condition: string, ...params: unknown[]): this {
        this.whereConditions.push(condition);
        this.whereParams.push(...params);
        return this;
    }

    orderBy(column: string, direction: 'ASC' | 'DESC' = 'ASC'): this {
        this.orderByClause = `${column} ${direction}`;
        return this;
    }

    limit(n: number): this {
        this.limitValue = n;
        return this;
    }

    offset(n: number): this {
        this.offsetValue = n;
        return this;
    }

    build(): { sql: string; params: unknown[] } {
        let sql = `SELECT ${this.selectColumns.join(', ')} FROM ${this.table}`;

        if (this.whereConditions.length > 0) {
            sql += ` WHERE ${this.whereConditions.join(' AND ')}`;
        }

        if (this.orderByClause) {
            sql += ` ORDER BY ${this.orderByClause}`;
        }

        if (this.limitValue !== undefined) {
            sql += ` LIMIT ${this.limitValue}`;
        }

        if (this.offsetValue !== undefined) {
            sql += ` OFFSET ${this.offsetValue}`;
        }

        return { sql, params: this.whereParams };
    }

    execute<T>(db: Database.Database): T[] {
        const { sql, params } = this.build();
        const stmt = db.prepare(sql);
        return stmt.all(...params) as T[];
    }
}

export default {
    createDatabase,
    generateCreateTable,
    createRepository,
    runMigrations,
    QueryBuilder
};
