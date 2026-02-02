/**
 * frameworkSelector.ts
 * Decision helper for selecting backend frameworks
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export type Framework = 'express' | 'fastify' | 'hono' | 'koa' | 'nest';

export interface ProjectRequirements {
    performancePriority: number;      // 1-5
    ecosystemNeeds: number;           // 1-5
    typescriptStrictness: number;     // 1-5
    teamExperience: Framework | 'none';
    deploymentTarget: 'node' | 'edge' | 'multi';
    projectSize: 'prototype' | 'startup' | 'enterprise';
    apiType: 'rest' | 'graphql' | 'mixed';
    validationNeeds: number;          // 1-5
    bundleSizeMatters: boolean;
}

export interface FrameworkScore {
    framework: Framework;
    score: number;
    reasons: string[];
    considerations: string[];
}

export interface SelectionResult {
    recommended: Framework;
    scores: FrameworkScore[];
    confidence: number;
    migrationPath?: string;
}

// ============================================================================
// Framework Profiles
// ============================================================================

const FRAMEWORK_PROFILES: Record<Framework, {
    performance: number;
    ecosystem: number;
    typescript: number;
    learningCurve: number;
    edgeSupport: number;
    bundleSize: number;
    validation: number;
    enterprise: number;
}> = {
    express: {
        performance: 2,
        ecosystem: 5,
        typescript: 3,
        learningCurve: 5,
        edgeSupport: 1,
        bundleSize: 2,
        validation: 1,
        enterprise: 5
    },
    fastify: {
        performance: 5,
        ecosystem: 4,
        typescript: 5,
        learningCurve: 3,
        edgeSupport: 2,
        bundleSize: 2,
        validation: 5,
        enterprise: 4
    },
    hono: {
        performance: 5,
        ecosystem: 3,
        typescript: 5,
        learningCurve: 4,
        edgeSupport: 5,
        bundleSize: 5,
        validation: 3,
        enterprise: 2
    },
    koa: {
        performance: 3,
        ecosystem: 3,
        typescript: 3,
        learningCurve: 4,
        edgeSupport: 1,
        bundleSize: 3,
        validation: 1,
        enterprise: 3
    },
    nest: {
        performance: 2,
        ecosystem: 4,
        typescript: 5,
        learningCurve: 2,
        edgeSupport: 1,
        bundleSize: 1,
        validation: 5,
        enterprise: 5
    }
};

// ============================================================================
// Selection Engine
// ============================================================================

export function selectFramework(req: ProjectRequirements): SelectionResult {
    const frameworks: Framework[] = ['express', 'fastify', 'hono', 'koa', 'nest'];
    const scores: FrameworkScore[] = [];

    for (const framework of frameworks) {
        const profile = FRAMEWORK_PROFILES[framework];
        const { score, reasons, considerations } = calculateScore(framework, profile, req);
        scores.push({ framework, score, reasons, considerations });
    }

    // Sort by score descending
    scores.sort((a, b) => b.score - a.score);

    const topScore = scores[0].score;
    const secondScore = scores[1]?.score || 0;
    const confidence = topScore > 0 ? (topScore - secondScore) / topScore : 0;

    return {
        recommended: scores[0].framework,
        scores,
        confidence,
        migrationPath: getMigrationPath(req.teamExperience, scores[0].framework)
    };
}

function calculateScore(
    framework: Framework,
    profile: typeof FRAMEWORK_PROFILES[Framework],
    req: ProjectRequirements
): { score: number; reasons: string[]; considerations: string[] } {
    let score = 0;
    const reasons: string[] = [];
    const considerations: string[] = [];

    // Performance
    if (req.performancePriority >= 4) {
        score += profile.performance * 2;
        if (profile.performance >= 4) {
            reasons.push('High performance meets your requirements');
        }
    } else {
        score += profile.performance;
    }

    // Ecosystem
    if (req.ecosystemNeeds >= 4) {
        score += profile.ecosystem * 1.5;
        if (profile.ecosystem >= 4) {
            reasons.push('Rich ecosystem for third-party integrations');
        } else if (profile.ecosystem < 3) {
            considerations.push('Limited third-party middleware availability');
        }
    } else {
        score += profile.ecosystem;
    }

    // TypeScript
    if (req.typescriptStrictness >= 4) {
        score += profile.typescript * 1.5;
        if (profile.typescript >= 4) {
            reasons.push('Excellent TypeScript support');
        }
    } else {
        score += profile.typescript;
    }

    // Edge deployment
    if (req.deploymentTarget === 'edge' || req.deploymentTarget === 'multi') {
        score += profile.edgeSupport * 2;
        if (profile.edgeSupport >= 4) {
            reasons.push('Native edge runtime support');
        } else if (profile.edgeSupport < 2 && req.deploymentTarget === 'edge') {
            considerations.push('Not suitable for edge deployment');
            score -= 10; // Heavy penalty for edge requirement mismatch
        }
    }

    // Bundle size
    if (req.bundleSizeMatters) {
        score += profile.bundleSize * 1.5;
        if (profile.bundleSize < 3) {
            considerations.push('Larger bundle size may affect cold start');
        }
    }

    // Validation
    if (req.validationNeeds >= 4) {
        score += profile.validation * 1.3;
        if (profile.validation >= 4) {
            reasons.push('Built-in schema validation');
        } else {
            considerations.push('Requires external validation library');
        }
    }

    // Enterprise
    if (req.projectSize === 'enterprise') {
        score += profile.enterprise * 1.5;
        if (profile.enterprise >= 4) {
            reasons.push('Battle-tested for enterprise use');
        }
    }

    // Team experience bonus
    if (req.teamExperience === framework) {
        score += 5;
        reasons.push('Team already familiar with this framework');
    } else if (req.teamExperience !== 'none') {
        // Penalty for learning curve if team knows something else
        score -= (5 - profile.learningCurve);
    }

    return { score, reasons, considerations };
}

function getMigrationPath(from: Framework | 'none', to: Framework): string | undefined {
    if (from === 'none' || from === to) return undefined;

    const paths: Record<string, string> = {
        'express-fastify': 'Similar middleware patterns. Replace app.use with register.',
        'express-hono': 'Almost identical API. Change res.json to c.json.',
        'fastify-hono': 'Different but straightforward. Replace schema with zValidator.',
        'koa-fastify': 'Replace ctx with request/reply. Add schema validation.',
        'express-nest': 'Major structural change. Plan for decorator-based controllers.',
    };

    return paths[`${from}-${to}`] || `Migration from ${from} to ${to} requires documentation review.`;
}

// ============================================================================
// CLI Helper
// ============================================================================

export function printResult(result: SelectionResult): void {
    console.log('\n=== Framework Selection Result ===\n');
    console.log(`Recommended: ${result.recommended.toUpperCase()}`);
    console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`);

    if (result.migrationPath) {
        console.log(`\nMigration: ${result.migrationPath}`);
    }

    console.log('\nAll Scores:');
    for (const s of result.scores) {
        console.log(`\n${s.framework.toUpperCase()}: ${s.score.toFixed(1)}`);
        if (s.reasons.length > 0) {
            console.log('  Pros:');
            s.reasons.forEach(r => console.log(`    + ${r}`));
        }
        if (s.considerations.length > 0) {
            console.log('  Cons:');
            s.considerations.forEach(c => console.log(`    - ${c}`));
        }
    }
}

// ============================================================================
// Presets
// ============================================================================

export const PRESETS: Record<string, ProjectRequirements> = {
    highPerformanceApi: {
        performancePriority: 5,
        ecosystemNeeds: 3,
        typescriptStrictness: 5,
        teamExperience: 'none',
        deploymentTarget: 'node',
        projectSize: 'enterprise',
        apiType: 'rest',
        validationNeeds: 5,
        bundleSizeMatters: false
    },
    edgeFunction: {
        performancePriority: 4,
        ecosystemNeeds: 2,
        typescriptStrictness: 4,
        teamExperience: 'none',
        deploymentTarget: 'edge',
        projectSize: 'startup',
        apiType: 'rest',
        validationNeeds: 3,
        bundleSizeMatters: true
    },
    rapidPrototype: {
        performancePriority: 2,
        ecosystemNeeds: 5,
        typescriptStrictness: 2,
        teamExperience: 'express',
        deploymentTarget: 'node',
        projectSize: 'prototype',
        apiType: 'rest',
        validationNeeds: 2,
        bundleSizeMatters: false
    },
    enterpriseApi: {
        performancePriority: 3,
        ecosystemNeeds: 4,
        typescriptStrictness: 5,
        teamExperience: 'none',
        deploymentTarget: 'node',
        projectSize: 'enterprise',
        apiType: 'mixed',
        validationNeeds: 5,
        bundleSizeMatters: false
    }
};

export default { selectFramework, printResult, PRESETS };
