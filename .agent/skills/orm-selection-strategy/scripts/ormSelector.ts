/**
 * ormSelector.ts
 * ORM selection decision helper
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export type ORM = 'drizzle' | 'prisma' | 'kysely' | 'typeorm';

export interface RequirementsInput {
    edgeRuntime: boolean;
    sqlControl: boolean;
    complexRelations: boolean;
    rapidPrototyping: boolean;
    bundleSizeMatters: boolean;
    migrationTools: boolean;
    teamDecorators: boolean;
    database: 'postgresql' | 'mysql' | 'sqlite' | 'all';
}

export interface ORMScore {
    orm: ORM;
    score: number;
    strengths: string[];
    weaknesses: string[];
}

export interface SelectionResult {
    recommended: ORM;
    scores: ORMScore[];
    sampleCode: string;
}

// ============================================================================
// ORM Profiles
// ============================================================================

const ORM_PROFILES: Record<ORM, {
    typeSafety: number;
    sqlControl: number;
    edgeRuntime: number;
    learningCurve: number;
    bundleSize: number;
    migrations: number;
    relations: number;
    tooling: number;
}> = {
    drizzle: {
        typeSafety: 5,
        sqlControl: 5,
        edgeRuntime: 5,
        learningCurve: 3,
        bundleSize: 5,
        migrations: 4,
        relations: 4,
        tooling: 4
    },
    prisma: {
        typeSafety: 5,
        sqlControl: 2,
        edgeRuntime: 2,
        learningCurve: 5,
        bundleSize: 1,
        migrations: 5,
        relations: 5,
        tooling: 5
    },
    kysely: {
        typeSafety: 5,
        sqlControl: 5,
        edgeRuntime: 4,
        learningCurve: 3,
        bundleSize: 5,
        migrations: 3,
        relations: 3,
        tooling: 3
    },
    typeorm: {
        typeSafety: 3,
        sqlControl: 3,
        edgeRuntime: 1,
        learningCurve: 3,
        bundleSize: 2,
        migrations: 4,
        relations: 5,
        tooling: 4
    }
};

// ============================================================================
// Selection Engine
// ============================================================================

export function selectORM(req: RequirementsInput): SelectionResult {
    const orms: ORM[] = ['drizzle', 'prisma', 'kysely', 'typeorm'];
    const scores: ORMScore[] = [];

    for (const orm of orms) {
        const profile = ORM_PROFILES[orm];
        const { score, strengths, weaknesses } = calculateScore(orm, profile, req);
        scores.push({ orm, score, strengths, weaknesses });
    }

    scores.sort((a, b) => b.score - a.score);

    return {
        recommended: scores[0].orm,
        scores,
        sampleCode: generateSampleCode(scores[0].orm)
    };
}

function calculateScore(
    orm: ORM,
    profile: typeof ORM_PROFILES[ORM],
    req: RequirementsInput
): { score: number; strengths: string[]; weaknesses: string[] } {
    let score = 0;
    const strengths: string[] = [];
    const weaknesses: string[] = [];

    if (req.edgeRuntime) {
        score += profile.edgeRuntime * 3;
        if (profile.edgeRuntime >= 4) {
            strengths.push('Works on edge runtimes');
        } else if (profile.edgeRuntime <= 2) {
            weaknesses.push('Limited edge runtime support');
            score -= 10;
        }
    }

    if (req.sqlControl) {
        score += profile.sqlControl * 2;
        if (profile.sqlControl >= 4) {
            strengths.push('Full SQL control');
        }
    }

    if (req.complexRelations) {
        score += profile.relations * 2;
        if (profile.relations >= 4) {
            strengths.push('Strong relation handling');
        }
    }

    if (req.rapidPrototyping) {
        score += profile.learningCurve * 2;
        if (profile.learningCurve >= 4) {
            strengths.push('Easy to learn and prototype');
        }
    }

    if (req.bundleSizeMatters) {
        score += profile.bundleSize * 2;
        if (profile.bundleSize <= 2) {
            weaknesses.push('Large bundle size');
        }
    }

    if (req.migrationTools) {
        score += profile.migrations * 1.5;
        if (profile.migrations >= 4) {
            strengths.push('Strong migration tooling');
        }
    }

    if (req.teamDecorators && orm === 'typeorm') {
        score += 5;
        strengths.push('Decorator-based (team expertise)');
    }

    score += profile.typeSafety;

    return { score, strengths, weaknesses };
}

// ============================================================================
// Sample Code Generator
// ============================================================================

function generateSampleCode(orm: ORM): string {
    const samples: Record<ORM, string> = {
        drizzle: `
// Schema
import { pgTable, uuid, text } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  name: text('name').notNull()
});

// Query
const user = await db.select().from(users).where(eq(users.email, email));
    `.trim(),
        prisma: `
// Schema (prisma/schema.prisma)
model User {
  id    String @id @default(uuid())
  email String @unique
  name  String
}

// Query
const user = await prisma.user.findUnique({ where: { email } });
    `.trim(),
        kysely: `
// Query (type-safe SQL builder)
const user = await db
  .selectFrom('users')
  .where('email', '=', email)
  .selectAll()
  .executeTakeFirst();
    `.trim(),
        typeorm: `
// Entity
@Entity()
class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;
}

// Query
const user = await userRepository.findOneBy({ email });
    `.trim()
    };

    return samples[orm];
}

// ============================================================================
// CLI Helper
// ============================================================================

export function printResult(result: SelectionResult): void {
    console.log('\n=== ORM Selection Result ===\n');
    console.log(`Recommended: ${result.recommended.toUpperCase()}`);

    console.log('\nAll Scores:');
    for (const s of result.scores) {
        console.log(`\n${s.orm.toUpperCase()}: ${s.score.toFixed(1)}`);
        s.strengths.forEach(str => console.log(`    + ${str}`));
        s.weaknesses.forEach(w => console.log(`    - ${w}`));
    }

    console.log('\nSample Code:');
    console.log(result.sampleCode);
}

// ============================================================================
// Presets
// ============================================================================

export const PRESETS: Record<string, RequirementsInput> = {
    edge: {
        edgeRuntime: true,
        sqlControl: true,
        complexRelations: false,
        rapidPrototyping: false,
        bundleSizeMatters: true,
        migrationTools: true,
        teamDecorators: false,
        database: 'postgresql'
    },
    startup: {
        edgeRuntime: false,
        sqlControl: false,
        complexRelations: true,
        rapidPrototyping: true,
        bundleSizeMatters: false,
        migrationTools: true,
        teamDecorators: false,
        database: 'postgresql'
    },
    enterprise: {
        edgeRuntime: false,
        sqlControl: false,
        complexRelations: true,
        rapidPrototyping: false,
        bundleSizeMatters: false,
        migrationTools: true,
        teamDecorators: true,
        database: 'postgresql'
    }
};

export default { selectORM, printResult, PRESETS };
