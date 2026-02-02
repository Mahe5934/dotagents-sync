/**
 * prismaHelpers.ts
 * Prisma ORM helper utilities
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

import { PrismaClient, Prisma } from '@prisma/client';

// ============================================================================
// Client Singleton
// ============================================================================

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export function createPrismaClient(options?: Prisma.PrismaClientOptions): PrismaClient {
    if (globalForPrisma.prisma) {
        return globalForPrisma.prisma;
    }

    const client = new PrismaClient({
        log: process.env.NODE_ENV === 'development'
            ? ['query', 'error', 'warn']
            : ['error'],
        ...options
    });

    if (process.env.NODE_ENV !== 'production') {
        globalForPrisma.prisma = client;
    }

    return client;
}

// ============================================================================
// Pagination
// ============================================================================

export interface PaginationParams {
    page?: number;
    limit?: number;
}

export interface PaginatedResult<T> {
    data: T[];
    meta: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
}

export function getPaginationArgs(params: PaginationParams) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 20));

    return {
        skip: (page - 1) * limit,
        take: limit,
        page,
        limit
    };
}

export async function paginate<T>(
    findMany: () => Promise<T[]>,
    count: () => Promise<number>,
    params: PaginationParams
): Promise<PaginatedResult<T>> {
    const { page, limit } = getPaginationArgs(params);

    const [data, total] = await Promise.all([findMany(), count()]);

    const totalPages = Math.ceil(total / limit);

    return {
        data,
        meta: {
            page,
            limit,
            total,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1
        }
    };
}

// ============================================================================
// Soft Delete Extension
// ============================================================================

export function withSoftDelete() {
    return Prisma.defineExtension({
        name: 'softDelete',
        model: {
            $allModels: {
                async softDelete<T>(
                    this: T,
                    where: Prisma.Args<T, 'update'>['where']
                ): Promise<Prisma.Result<T, any, 'update'>> {
                    const context = Prisma.getExtensionContext(this);
                    return (context as any).update({
                        where,
                        data: { deletedAt: new Date() }
                    });
                },

                async restore<T>(
                    this: T,
                    where: Prisma.Args<T, 'update'>['where']
                ): Promise<Prisma.Result<T, any, 'update'>> {
                    const context = Prisma.getExtensionContext(this);
                    return (context as any).update({
                        where,
                        data: { deletedAt: null }
                    });
                }
            }
        }
    });
}

// ============================================================================
// Transaction Helper
// ============================================================================

export async function withTransaction<T>(
    prisma: PrismaClient,
    callback: (tx: Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>) => Promise<T>
): Promise<T> {
    return prisma.$transaction(callback);
}

// ============================================================================
// Error Handling
// ============================================================================

export function isPrismaError(error: unknown): error is Prisma.PrismaClientKnownRequestError {
    return error instanceof Prisma.PrismaClientKnownRequestError;
}

export function handlePrismaError(error: unknown): { code: string; message: string } {
    if (!isPrismaError(error)) {
        return { code: 'UNKNOWN', message: 'An unexpected error occurred' };
    }

    switch (error.code) {
        case 'P2002':
            const field = (error.meta?.target as string[])?.join(', ') || 'field';
            return { code: 'UNIQUE_VIOLATION', message: `A record with this ${field} already exists` };

        case 'P2025':
            return { code: 'NOT_FOUND', message: 'Record not found' };

        case 'P2003':
            return { code: 'FOREIGN_KEY_VIOLATION', message: 'Related record not found' };

        case 'P2014':
            return { code: 'RELATION_VIOLATION', message: 'Required relation not satisfied' };

        default:
            return { code: error.code, message: error.message };
    }
}

// ============================================================================
// Query Logging
// ============================================================================

export function enableQueryLogging(prisma: PrismaClient): void {
    prisma.$on('query' as never, (e: any) => {
        console.log('Query: ' + e.query);
        console.log('Params: ' + e.params);
        console.log('Duration: ' + e.duration + 'ms');
    });
}

// ============================================================================
// Schema Generator
// ============================================================================

export function generatePrismaModel(
    name: string,
    fields: Array<{ name: string; type: string; optional?: boolean; default?: string }>
): string {
    const lines = [`model ${name} {`, '  id String @id @default(uuid())'];

    for (const field of fields) {
        let line = `  ${field.name} ${field.type}`;
        if (field.optional) line += '?';
        if (field.default) line += ` @default(${field.default})`;
        lines.push(line);
    }

    lines.push('  createdAt DateTime @default(now())');
    lines.push('  updatedAt DateTime @updatedAt');
    lines.push('}');

    return lines.join('\n');
}

export default {
    createPrismaClient,
    getPaginationArgs,
    paginate,
    withSoftDelete,
    withTransaction,
    isPrismaError,
    handlePrismaError,
    enableQueryLogging,
    generatePrismaModel
};
