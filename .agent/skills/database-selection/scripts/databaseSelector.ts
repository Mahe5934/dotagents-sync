/**
 * databaseSelector.ts
 * Database selection decision helper
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export type Database = 'postgresql' | 'sqlite' | 'mysql' | 'mongodb';

export interface ProjectRequirements {
    embeddedLocal: boolean;
    flexibleSchema: boolean;
    complexQueries: boolean;
    horizontalScaling: boolean;
    serverlessEdge: boolean;
    acidCompliance: number;        // 1-5
    hostingFlexibility: number;    // 1-5
    budgetConstraint: number;      // 1-5 (5 = lowest budget)
    teamFamiliarity: Database | 'none';
}

export interface DatabaseScore {
    database: Database;
    score: number;
    pros: string[];
    cons: string[];
    serverlessOptions: string[];
}

export interface SelectionResult {
    recommended: Database;
    scores: DatabaseScore[];
    confidence: number;
}

// ============================================================================
// Database Profiles
// ============================================================================

const DATABASE_PROFILES: Record<Database, {
    acid: number;
    scalability: number;
    embedded: number;
    hosting: number;
    complexQueries: number;
    flexibleSchema: number;
    serverless: number;
    cost: number;
}> = {
    postgresql: {
        acid: 5,
        scalability: 5,
        embedded: 2,
        hosting: 5,
        complexQueries: 5,
        flexibleSchema: 4,
        serverless: 4,
        cost: 4
    },
    sqlite: {
        acid: 5,
        scalability: 2,
        embedded: 5,
        hosting: 3,
        complexQueries: 4,
        flexibleSchema: 3,
        serverless: 5,
        cost: 5
    },
    mysql: {
        acid: 4,
        scalability: 4,
        embedded: 1,
        hosting: 5,
        complexQueries: 4,
        flexibleSchema: 2,
        serverless: 3,
        cost: 4
    },
    mongodb: {
        acid: 3,
        scalability: 5,
        embedded: 1,
        hosting: 4,
        complexQueries: 3,
        flexibleSchema: 5,
        serverless: 4,
        cost: 3
    }
};

const SERVERLESS_OPTIONS: Record<Database, string[]> = {
    postgresql: ['Neon', 'Supabase', 'CockroachDB Serverless'],
    sqlite: ['Turso', 'Cloudflare D1'],
    mysql: ['PlanetScale'],
    mongodb: ['MongoDB Atlas Serverless']
};

// ============================================================================
// Selection Engine
// ============================================================================

export function selectDatabase(req: ProjectRequirements): SelectionResult {
    const databases: Database[] = ['postgresql', 'sqlite', 'mysql', 'mongodb'];
    const scores: DatabaseScore[] = [];

    for (const db of databases) {
        const profile = DATABASE_PROFILES[db];
        const { score, pros, cons } = calculateScore(db, profile, req);
        scores.push({
            database: db,
            score,
            pros,
            cons,
            serverlessOptions: SERVERLESS_OPTIONS[db]
        });
    }

    scores.sort((a, b) => b.score - a.score);

    const topScore = scores[0].score;
    const secondScore = scores[1]?.score || 0;
    const confidence = topScore > 0 ? (topScore - secondScore) / topScore : 0;

    return {
        recommended: scores[0].database,
        scores,
        confidence
    };
}

function calculateScore(
    db: Database,
    profile: typeof DATABASE_PROFILES[Database],
    req: ProjectRequirements
): { score: number; pros: string[]; cons: string[] } {
    let score = 0;
    const pros: string[] = [];
    const cons: string[] = [];

    // Embedded/Local requirement
    if (req.embeddedLocal) {
        score += profile.embedded * 3;
        if (profile.embedded >= 4) {
            pros.push('Excellent for embedded/local deployment');
        } else if (profile.embedded <= 2) {
            cons.push('Not suitable for embedded deployment');
            score -= 10;
        }
    }

    // Flexible schema
    if (req.flexibleSchema) {
        score += profile.flexibleSchema * 2;
        if (profile.flexibleSchema >= 4) {
            pros.push('Flexible schema support');
        }
    }

    // Complex queries
    if (req.complexQueries) {
        score += profile.complexQueries * 2;
        if (profile.complexQueries >= 4) {
            pros.push('Strong complex query support');
        }
    }

    // Horizontal scaling
    if (req.horizontalScaling) {
        score += profile.scalability * 2;
        if (profile.scalability >= 4) {
            pros.push('Good horizontal scaling options');
        } else {
            cons.push('Limited horizontal scaling');
        }
    }

    // Serverless/Edge
    if (req.serverlessEdge) {
        score += profile.serverless * 2;
        if (profile.serverless >= 4) {
            pros.push('Strong serverless support');
        }
    }

    // ACID compliance
    if (req.acidCompliance >= 4) {
        score += profile.acid * 1.5;
        if (profile.acid >= 4) {
            pros.push('Full ACID compliance');
        } else {
            cons.push('Limited ACID guarantees');
        }
    }

    // Hosting flexibility
    score += profile.hosting * (req.hostingFlexibility / 5);

    // Budget
    if (req.budgetConstraint >= 4) {
        score += profile.cost * 1.5;
    }

    // Team familiarity bonus
    if (req.teamFamiliarity === db) {
        score += 5;
        pros.push('Team already familiar');
    }

    return { score, pros, cons };
}

// ============================================================================
// CLI Helper
// ============================================================================

export function printResult(result: SelectionResult): void {
    console.log('\n=== Database Selection Result ===\n');
    console.log(`Recommended: ${result.recommended.toUpperCase()}`);
    console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`);

    console.log('\nAll Scores:');
    for (const s of result.scores) {
        console.log(`\n${s.database.toUpperCase()}: ${s.score.toFixed(1)}`);
        console.log(`  Serverless: ${s.serverlessOptions.join(', ')}`);
        if (s.pros.length > 0) {
            s.pros.forEach(p => console.log(`    + ${p}`));
        }
        if (s.cons.length > 0) {
            s.cons.forEach(c => console.log(`    - ${c}`));
        }
    }
}

// ============================================================================
// Presets
// ============================================================================

export const PRESETS: Record<string, ProjectRequirements> = {
    webApp: {
        embeddedLocal: false,
        flexibleSchema: false,
        complexQueries: true,
        horizontalScaling: false,
        serverlessEdge: false,
        acidCompliance: 4,
        hostingFlexibility: 4,
        budgetConstraint: 3,
        teamFamiliarity: 'none'
    },
    localFirst: {
        embeddedLocal: true,
        flexibleSchema: false,
        complexQueries: false,
        horizontalScaling: false,
        serverlessEdge: true,
        acidCompliance: 4,
        hostingFlexibility: 2,
        budgetConstraint: 5,
        teamFamiliarity: 'none'
    },
    enterprise: {
        embeddedLocal: false,
        flexibleSchema: false,
        complexQueries: true,
        horizontalScaling: true,
        serverlessEdge: false,
        acidCompliance: 5,
        hostingFlexibility: 5,
        budgetConstraint: 2,
        teamFamiliarity: 'postgresql'
    },
    startup: {
        embeddedLocal: false,
        flexibleSchema: true,
        complexQueries: false,
        horizontalScaling: true,
        serverlessEdge: true,
        acidCompliance: 3,
        hostingFlexibility: 4,
        budgetConstraint: 4,
        teamFamiliarity: 'none'
    }
};

export default { selectDatabase, printResult, PRESETS };
