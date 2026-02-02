/**
 * schemaGenerator.ts
 * PostgreSQL schema generation utilities
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export type ColumnType =
    | 'uuid' | 'text' | 'integer' | 'bigint' | 'boolean'
    | 'timestamptz' | 'date' | 'jsonb' | 'decimal';

export interface Column {
    name: string;
    type: ColumnType;
    nullable?: boolean;
    unique?: boolean;
    default?: string;
    check?: string;
    references?: { table: string; column: string; onDelete?: 'CASCADE' | 'SET NULL' | 'RESTRICT' };
}

export interface Table {
    name: string;
    columns: Column[];
    primaryKey?: string | string[];
    indexes?: Index[];
    enableRLS?: boolean;
}

export interface Index {
    name?: string;
    columns: string[];
    unique?: boolean;
    where?: string;
    using?: 'btree' | 'gin' | 'gist';
}

// ============================================================================
// Column Generators
// ============================================================================

export function idColumn(name = 'id'): Column {
    return {
        name,
        type: 'uuid',
        default: 'gen_random_uuid()'
    };
}

export function timestampColumns(): Column[] {
    return [
        { name: 'created_at', type: 'timestamptz', default: 'NOW()' },
        { name: 'updated_at', type: 'timestamptz', default: 'NOW()' }
    ];
}

export function softDeleteColumn(): Column {
    return { name: 'deleted_at', type: 'timestamptz', nullable: true };
}

export function foreignKey(
    name: string,
    table: string,
    column = 'id',
    onDelete: 'CASCADE' | 'SET NULL' | 'RESTRICT' = 'CASCADE'
): Column {
    return {
        name,
        type: 'uuid',
        references: { table, column, onDelete }
    };
}

// ============================================================================
// SQL Generation
// ============================================================================

export function generateColumnSQL(col: Column): string {
    const parts: string[] = [col.name, col.type.toUpperCase()];

    if (!col.nullable && col.default === undefined) {
        parts.push('NOT NULL');
    }

    if (col.unique) {
        parts.push('UNIQUE');
    }

    if (col.default !== undefined) {
        parts.push(`DEFAULT ${col.default}`);
    }

    if (col.check) {
        parts.push(`CHECK (${col.check})`);
    }

    if (col.references) {
        const ref = col.references;
        parts.push(`REFERENCES ${ref.table}(${ref.column})`);
        if (ref.onDelete) {
            parts.push(`ON DELETE ${ref.onDelete}`);
        }
    }

    return parts.join(' ');
}

export function generateTableSQL(table: Table): string {
    const lines: string[] = [];
    lines.push(`CREATE TABLE ${table.name} (`);

    const columnDefs = table.columns.map(col => `  ${generateColumnSQL(col)}`);

    if (table.primaryKey) {
        const pk = Array.isArray(table.primaryKey)
            ? table.primaryKey.join(', ')
            : table.primaryKey;
        columnDefs.push(`  PRIMARY KEY (${pk})`);
    }

    lines.push(columnDefs.join(',\n'));
    lines.push(');');

    // Indexes
    if (table.indexes) {
        lines.push('');
        for (const idx of table.indexes) {
            lines.push(generateIndexSQL(table.name, idx));
        }
    }

    // RLS
    if (table.enableRLS) {
        lines.push('');
        lines.push(`ALTER TABLE ${table.name} ENABLE ROW LEVEL SECURITY;`);
    }

    return lines.join('\n');
}

export function generateIndexSQL(tableName: string, index: Index): string {
    const name = index.name || `idx_${tableName}_${index.columns.join('_')}`;
    const unique = index.unique ? 'UNIQUE ' : '';
    const using = index.using ? `USING ${index.using.toUpperCase()} ` : '';
    const columns = index.columns.join(', ');
    const where = index.where ? ` WHERE ${index.where}` : '';

    return `CREATE ${unique}INDEX ${name} ON ${tableName} ${using}(${columns})${where};`;
}

// ============================================================================
// Trigger Generation
// ============================================================================

export function generateUpdatedAtTrigger(): string {
    return `
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
`.trim();
}

export function generateTriggerForTable(tableName: string): string {
    return `
CREATE TRIGGER ${tableName}_updated_at
  BEFORE UPDATE ON ${tableName}
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
`.trim();
}

// ============================================================================
// Schema Templates
// ============================================================================

export function generateUserTable(): Table {
    return {
        name: 'users',
        columns: [
            idColumn(),
            { name: 'email', type: 'text', unique: true },
            { name: 'password_hash', type: 'text' },
            { name: 'name', type: 'text' },
            { name: 'role', type: 'text', default: "'user'", check: "role IN ('user', 'admin')" },
            { name: 'metadata', type: 'jsonb', default: "'{}'" },
            ...timestampColumns()
        ],
        primaryKey: 'id',
        indexes: [
            { columns: ['email'] },
            { columns: ['metadata'], using: 'gin' }
        ]
    };
}

export function generatePostTable(): Table {
    return {
        name: 'posts',
        columns: [
            idColumn(),
            foreignKey('author_id', 'users'),
            { name: 'title', type: 'text' },
            { name: 'content', type: 'text', nullable: true },
            { name: 'status', type: 'text', default: "'draft'", check: "status IN ('draft', 'published', 'archived')" },
            { name: 'published_at', type: 'timestamptz', nullable: true },
            ...timestampColumns()
        ],
        primaryKey: 'id',
        indexes: [
            { columns: ['author_id'] },
            { columns: ['status', 'published_at'], where: "status = 'published'" }
        ]
    };
}

// ============================================================================
// Migration Generator
// ============================================================================

export interface Migration {
    name: string;
    up: string;
    down: string;
}

export function generateMigration(
    name: string,
    tables: Table[],
    includeTrigger = true
): Migration {
    const upStatements: string[] = [];
    const downStatements: string[] = [];

    if (includeTrigger) {
        upStatements.push(generateUpdatedAtTrigger());
    }

    for (const table of tables) {
        upStatements.push(generateTableSQL(table));
        if (includeTrigger && table.columns.some(c => c.name === 'updated_at')) {
            upStatements.push(generateTriggerForTable(table.name));
        }
        downStatements.unshift(`DROP TABLE IF EXISTS ${table.name} CASCADE;`);
    }

    if (includeTrigger) {
        downStatements.push('DROP FUNCTION IF EXISTS update_updated_at CASCADE;');
    }

    return {
        name,
        up: upStatements.join('\n\n'),
        down: downStatements.join('\n')
    };
}

export default {
    idColumn,
    timestampColumns,
    softDeleteColumn,
    foreignKey,
    generateColumnSQL,
    generateTableSQL,
    generateIndexSQL,
    generateUpdatedAtTrigger,
    generateTriggerForTable,
    generateUserTable,
    generatePostTable,
    generateMigration
};
