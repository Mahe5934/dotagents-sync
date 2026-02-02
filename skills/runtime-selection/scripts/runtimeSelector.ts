/**
 * runtimeSelector.ts
 * Decision helper for selecting JavaScript runtimes
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export type Runtime = 'nodejs' | 'bun' | 'deno';

export interface RuntimeRequirements {
    performancePriority: number;        // 1-5
    npmCompatibility: number;           // 1-5
    securityModel: number;              // 1-5
    typescriptNative: boolean;
    builtInTooling: number;             // 1-5
    enterpriseStability: number;        // 1-5
    webStandards: number;               // 1-5
    teamFamiliarity: Runtime | 'none';
    cloudflareWorkers: boolean;
    serverless: boolean;
}

export interface RuntimeScore {
    runtime: Runtime;
    score: number;
    pros: string[];
    cons: string[];
}

export interface SelectionResult {
    recommended: Runtime;
    scores: RuntimeScore[];
    confidence: number;
    migrationNotes?: string;
}

// ============================================================================
// Runtime Profiles
// ============================================================================

const RUNTIME_PROFILES: Record<Runtime, {
    performance: number;
    npmCompat: number;
    security: number;
    typescript: number;
    tooling: number;
    stability: number;
    webStandards: number;
    edgeSupport: number;
    serverless: number;
}> = {
    nodejs: {
        performance: 3,
        npmCompat: 5,
        security: 3,
        typescript: 3,
        tooling: 3,
        stability: 5,
        webStandards: 3,
        edgeSupport: 2,
        serverless: 4
    },
    bun: {
        performance: 5,
        npmCompat: 4,
        security: 3,
        typescript: 5,
        tooling: 5,
        stability: 3,
        webStandards: 4,
        edgeSupport: 3,
        serverless: 4
    },
    deno: {
        performance: 4,
        npmCompat: 3,
        security: 5,
        typescript: 5,
        tooling: 4,
        stability: 4,
        webStandards: 5,
        edgeSupport: 4,
        serverless: 4
    }
};

// ============================================================================
// Selection Engine
// ============================================================================

export function selectRuntime(req: RuntimeRequirements): SelectionResult {
    const runtimes: Runtime[] = ['nodejs', 'bun', 'deno'];
    const scores: RuntimeScore[] = [];

    for (const runtime of runtimes) {
        const profile = RUNTIME_PROFILES[runtime];
        const { score, pros, cons } = calculateScore(runtime, profile, req);
        scores.push({ runtime, score, pros, cons });
    }

    scores.sort((a, b) => b.score - a.score);

    const topScore = scores[0].score;
    const secondScore = scores[1]?.score || 0;
    const confidence = topScore > 0 ? (topScore - secondScore) / topScore : 0;

    return {
        recommended: scores[0].runtime,
        scores,
        confidence,
        migrationNotes: getMigrationNotes(req.teamFamiliarity, scores[0].runtime)
    };
}

function calculateScore(
    runtime: Runtime,
    profile: typeof RUNTIME_PROFILES[Runtime],
    req: RuntimeRequirements
): { score: number; pros: string[]; cons: string[] } {
    let score = 0;
    const pros: string[] = [];
    const cons: string[] = [];

    // Performance
    if (req.performancePriority >= 4) {
        score += profile.performance * 2;
        if (profile.performance >= 4) {
            pros.push('Excellent performance');
        }
    } else {
        score += profile.performance;
    }

    // npm Compatibility
    if (req.npmCompatibility >= 4) {
        score += profile.npmCompat * 2;
        if (profile.npmCompat >= 4) {
            pros.push('Broad npm compatibility');
        } else {
            cons.push('Some npm packages may not work');
        }
    } else {
        score += profile.npmCompat;
    }

    // Security
    if (req.securityModel >= 4) {
        score += profile.security * 2;
        if (profile.security >= 4) {
            pros.push('Strong security model with permissions');
        }
    } else {
        score += profile.security;
    }

    // TypeScript
    if (req.typescriptNative) {
        score += profile.typescript * 1.5;
        if (profile.typescript >= 4) {
            pros.push('Native TypeScript support');
        } else {
            cons.push('Requires TypeScript transpilation');
        }
    }

    // Tooling
    if (req.builtInTooling >= 4) {
        score += profile.tooling * 1.5;
        if (profile.tooling >= 4) {
            pros.push('Built-in bundler, test runner, etc.');
        }
    } else {
        score += profile.tooling;
    }

    // Enterprise stability
    if (req.enterpriseStability >= 4) {
        score += profile.stability * 2;
        if (profile.stability >= 4) {
            pros.push('Enterprise-grade stability');
        } else {
            cons.push('May lack long-term stability guarantees');
        }
    } else {
        score += profile.stability;
    }

    // Web standards
    if (req.webStandards >= 4) {
        score += profile.webStandards * 1.5;
        if (profile.webStandards >= 4) {
            pros.push('Web-standard APIs');
        }
    }

    // Edge/Workers support
    if (req.cloudflareWorkers) {
        score += profile.edgeSupport * 2;
        if (profile.edgeSupport >= 4) {
            pros.push('Good edge runtime support');
        }
    }

    // Serverless
    if (req.serverless) {
        score += profile.serverless;
    }

    // Team familiarity bonus
    if (req.teamFamiliarity === runtime) {
        score += 5;
        pros.push('Team already familiar');
    }

    return { score, pros, cons };
}

function getMigrationNotes(from: Runtime | 'none', to: Runtime): string | undefined {
    if (from === 'none' || from === to) return undefined;

    const notes: Record<string, string> = {
        'nodejs-bun': 'Most Node.js code works. Replace npm with bun. Native TS support.',
        'nodejs-deno': 'Update imports to use node: prefix. Add permissions flags.',
        'bun-deno': 'Minor API differences. Add permissions. Use deno.json.',
        'deno-bun': 'Remove permissions. Use package.json. URL imports to npm.',
        'bun-nodejs': 'Straightforward. Add TypeScript build step.',
        'deno-nodejs': 'Add build step. Convert URL imports to npm packages.'
    };

    return notes[`${from}-${to}`];
}

// ============================================================================
// Compatibility Checker
// ============================================================================

export interface CompatibilityResult {
    compatible: boolean;
    warnings: string[];
    blockers: string[];
}

export function checkBunCompatibility(dependencies: string[]): CompatibilityResult {
    const knownIssues: Record<string, string> = {
        'node-gyp': 'Native modules may need recompilation',
        'canvas': 'May not be fully supported',
        'sharp': 'Works but may need specific version'
    };

    const warnings: string[] = [];
    const blockers: string[] = [];

    for (const dep of dependencies) {
        if (knownIssues[dep]) {
            warnings.push(`${dep}: ${knownIssues[dep]}`);
        }
    }

    return {
        compatible: blockers.length === 0,
        warnings,
        blockers
    };
}

export function checkDenoCompatibility(dependencies: string[]): CompatibilityResult {
    const notSupported = ['node-gyp', 'better-sqlite3'];

    const warnings: string[] = [];
    const blockers: string[] = [];

    for (const dep of dependencies) {
        if (notSupported.includes(dep)) {
            blockers.push(`${dep} not supported in Deno`);
        }
    }

    return {
        compatible: blockers.length === 0,
        warnings,
        blockers
    };
}

// ============================================================================
// CLI Helper
// ============================================================================

export function printResult(result: SelectionResult): void {
    console.log('\n=== Runtime Selection Result ===\n');
    console.log(`Recommended: ${result.recommended.toUpperCase()}`);
    console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`);

    if (result.migrationNotes) {
        console.log(`\nMigration Notes: ${result.migrationNotes}`);
    }

    console.log('\nAll Scores:');
    for (const s of result.scores) {
        console.log(`\n${s.runtime.toUpperCase()}: ${s.score.toFixed(1)}`);
        if (s.pros.length > 0) {
            console.log('  Pros:');
            s.pros.forEach(p => console.log(`    + ${p}`));
        }
        if (s.cons.length > 0) {
            console.log('  Cons:');
            s.cons.forEach(c => console.log(`    - ${c}`));
        }
    }
}

// ============================================================================
// Presets
// ============================================================================

export const PRESETS: Record<string, RuntimeRequirements> = {
    performanceFirst: {
        performancePriority: 5,
        npmCompatibility: 3,
        securityModel: 3,
        typescriptNative: true,
        builtInTooling: 4,
        enterpriseStability: 2,
        webStandards: 3,
        teamFamiliarity: 'none',
        cloudflareWorkers: false,
        serverless: true
    },
    enterpriseApi: {
        performancePriority: 3,
        npmCompatibility: 5,
        securityModel: 3,
        typescriptNative: false,
        builtInTooling: 3,
        enterpriseStability: 5,
        webStandards: 3,
        teamFamiliarity: 'nodejs',
        cloudflareWorkers: false,
        serverless: false
    },
    securityCritical: {
        performancePriority: 3,
        npmCompatibility: 3,
        securityModel: 5,
        typescriptNative: true,
        builtInTooling: 3,
        enterpriseStability: 4,
        webStandards: 5,
        teamFamiliarity: 'none',
        cloudflareWorkers: false,
        serverless: false
    },
    modernTooling: {
        performancePriority: 4,
        npmCompatibility: 4,
        securityModel: 3,
        typescriptNative: true,
        builtInTooling: 5,
        enterpriseStability: 3,
        webStandards: 4,
        teamFamiliarity: 'none',
        cloudflareWorkers: false,
        serverless: true
    }
};

export default { selectRuntime, printResult, checkBunCompatibility, checkDenoCompatibility, PRESETS };
