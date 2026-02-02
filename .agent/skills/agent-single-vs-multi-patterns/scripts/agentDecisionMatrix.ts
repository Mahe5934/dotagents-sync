/**
 * agentDecisionMatrix.ts
 * Decision helper for single vs multi-agent architecture
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export interface ProjectRequirements {
    taskComplexity: 'simple' | 'moderate' | 'complex' | 'very_complex';
    domainDiversity: number;  // 1-10: how many different domains
    concurrencyNeeds: 'none' | 'low' | 'medium' | 'high';
    latencyRequirements: 'relaxed' | 'moderate' | 'strict';
    scalability: 'fixed' | 'moderate_growth' | 'high_growth';
    specialization: number;  // 1-10: how specialized are the subtasks
    coordination: 'none' | 'low' | 'medium' | 'high';
    autonomy: number;  // 1-10: how autonomous should agents be
    budget: 'low' | 'moderate' | 'high';
    teamExpertise: 'beginner' | 'intermediate' | 'expert';
}

export interface ArchitectureRecommendation {
    architecture: 'single' | 'multi-orchestrated' | 'multi-autonomous' | 'hybrid';
    confidence: number;
    reasoning: string[];
    considerations: string[];
    estimatedComplexity: 'low' | 'medium' | 'high';
    suggestedPattern?: string;
}

// ============================================================================
// Decision Matrix
// ============================================================================

const WEIGHTS = {
    taskComplexity: 2.0,
    domainDiversity: 1.5,
    concurrencyNeeds: 1.5,
    latencyRequirements: 1.0,
    scalability: 1.2,
    specialization: 1.8,
    coordination: 1.3,
    autonomy: 1.4,
    budget: 0.8,
    teamExpertise: 0.7
};

/**
 * Calculate architecture scores based on requirements
 */
export function analyzeRequirements(req: ProjectRequirements): ArchitectureRecommendation {
    const scores = {
        single: 0,
        'multi-orchestrated': 0,
        'multi-autonomous': 0,
        hybrid: 0
    };

    const reasoning: string[] = [];
    const considerations: string[] = [];

    // Task Complexity
    switch (req.taskComplexity) {
        case 'simple':
            scores.single += 3 * WEIGHTS.taskComplexity;
            reasoning.push('Simple tasks favor single-agent for reduced overhead');
            break;
        case 'moderate':
            scores.single += 1 * WEIGHTS.taskComplexity;
            scores['multi-orchestrated'] += 1 * WEIGHTS.taskComplexity;
            break;
        case 'complex':
            scores['multi-orchestrated'] += 2 * WEIGHTS.taskComplexity;
            scores.hybrid += 1 * WEIGHTS.taskComplexity;
            reasoning.push('Complex tasks benefit from specialized agents');
            break;
        case 'very_complex':
            scores['multi-orchestrated'] += 3 * WEIGHTS.taskComplexity;
            scores['multi-autonomous'] += 2 * WEIGHTS.taskComplexity;
            scores.hybrid += 2 * WEIGHTS.taskComplexity;
            reasoning.push('Very complex tasks require multi-agent decomposition');
            break;
    }

    // Domain Diversity
    if (req.domainDiversity <= 2) {
        scores.single += 2 * WEIGHTS.domainDiversity;
    } else if (req.domainDiversity <= 4) {
        scores['multi-orchestrated'] += 1 * WEIGHTS.domainDiversity;
        scores.hybrid += 1 * WEIGHTS.domainDiversity;
    } else {
        scores['multi-orchestrated'] += 2 * WEIGHTS.domainDiversity;
        scores['multi-autonomous'] += 2 * WEIGHTS.domainDiversity;
        reasoning.push(`High domain diversity (${req.domainDiversity}/10) suggests specialized agents`);
    }

    // Concurrency Needs
    switch (req.concurrencyNeeds) {
        case 'none':
        case 'low':
            scores.single += 2 * WEIGHTS.concurrencyNeeds;
            break;
        case 'medium':
            scores['multi-orchestrated'] += 2 * WEIGHTS.concurrencyNeeds;
            break;
        case 'high':
            scores['multi-orchestrated'] += 2 * WEIGHTS.concurrencyNeeds;
            scores['multi-autonomous'] += 3 * WEIGHTS.concurrencyNeeds;
            reasoning.push('High concurrency needs favor parallel agent execution');
            break;
    }

    // Latency Requirements
    switch (req.latencyRequirements) {
        case 'strict':
            scores.single += 2 * WEIGHTS.latencyRequirements;
            scores.hybrid += 1 * WEIGHTS.latencyRequirements;
            considerations.push('Strict latency may limit agent coordination overhead');
            break;
        case 'moderate':
            // Neutral
            break;
        case 'relaxed':
            scores['multi-orchestrated'] += 1 * WEIGHTS.latencyRequirements;
            scores['multi-autonomous'] += 1 * WEIGHTS.latencyRequirements;
            break;
    }

    // Specialization
    if (req.specialization >= 7) {
        scores['multi-orchestrated'] += 3 * WEIGHTS.specialization;
        scores['multi-autonomous'] += 2 * WEIGHTS.specialization;
        reasoning.push(`High specialization (${req.specialization}/10) benefits from dedicated agents`);
    } else if (req.specialization >= 4) {
        scores.hybrid += 2 * WEIGHTS.specialization;
    } else {
        scores.single += 2 * WEIGHTS.specialization;
    }

    // Coordination Needs
    switch (req.coordination) {
        case 'high':
            scores['multi-orchestrated'] += 3 * WEIGHTS.coordination;
            scores.hybrid += 2 * WEIGHTS.coordination;
            considerations.push('High coordination needs require robust orchestration');
            break;
        case 'medium':
            scores['multi-orchestrated'] += 2 * WEIGHTS.coordination;
            break;
        case 'low':
            scores['multi-autonomous'] += 2 * WEIGHTS.coordination;
            break;
        case 'none':
            scores.single += 2 * WEIGHTS.coordination;
            scores['multi-autonomous'] += 1 * WEIGHTS.coordination;
            break;
    }

    // Autonomy
    if (req.autonomy >= 7) {
        scores['multi-autonomous'] += 3 * WEIGHTS.autonomy;
        reasoning.push(`High autonomy requirement (${req.autonomy}/10) suggests autonomous agents`);
    } else if (req.autonomy >= 4) {
        scores['multi-orchestrated'] += 2 * WEIGHTS.autonomy;
    } else {
        scores.single += 2 * WEIGHTS.autonomy;
    }

    // Budget
    switch (req.budget) {
        case 'low':
            scores.single += 3 * WEIGHTS.budget;
            considerations.push('Budget constraints favor simpler single-agent approach');
            break;
        case 'moderate':
            scores.hybrid += 1 * WEIGHTS.budget;
            break;
        case 'high':
            scores['multi-orchestrated'] += 1 * WEIGHTS.budget;
            scores['multi-autonomous'] += 1 * WEIGHTS.budget;
            break;
    }

    // Team Expertise
    switch (req.teamExpertise) {
        case 'beginner':
            scores.single += 3 * WEIGHTS.teamExpertise;
            considerations.push('Team expertise level suggests starting with single-agent');
            break;
        case 'intermediate':
            scores['multi-orchestrated'] += 1 * WEIGHTS.teamExpertise;
            scores.hybrid += 1 * WEIGHTS.teamExpertise;
            break;
        case 'expert':
            scores['multi-autonomous'] += 2 * WEIGHTS.teamExpertise;
            break;
    }

    // Find winner
    const entries = Object.entries(scores) as [keyof typeof scores, number][];
    entries.sort((a, b) => b[1] - a[1]);
    const winner = entries[0];
    const totalScore = entries.reduce((sum, [, score]) => sum + score, 0);
    const confidence = winner[1] / totalScore;

    // Determine complexity
    let estimatedComplexity: 'low' | 'medium' | 'high';
    switch (winner[0]) {
        case 'single':
            estimatedComplexity = 'low';
            break;
        case 'multi-orchestrated':
        case 'hybrid':
            estimatedComplexity = 'medium';
            break;
        case 'multi-autonomous':
            estimatedComplexity = 'high';
            break;
    }

    // Suggest pattern
    let suggestedPattern: string | undefined;
    switch (winner[0]) {
        case 'single':
            suggestedPattern = 'ReAct or Chain-of-Thought with tool use';
            break;
        case 'multi-orchestrated':
            suggestedPattern = 'Hub-spoke with central orchestrator';
            break;
        case 'multi-autonomous':
            suggestedPattern = 'Peer-to-peer with A2A protocol';
            break;
        case 'hybrid':
            suggestedPattern = 'Hierarchical with specialized sub-agents';
            break;
    }

    return {
        architecture: winner[0],
        confidence,
        reasoning,
        considerations,
        estimatedComplexity,
        suggestedPattern
    };
}

// ============================================================================
// CLI Helper
// ============================================================================

export function printRecommendation(rec: ArchitectureRecommendation): void {
    console.log('\n=== Architecture Recommendation ===\n');
    console.log(`Recommended: ${rec.architecture.toUpperCase()}`);
    console.log(`Confidence: ${(rec.confidence * 100).toFixed(1)}%`);
    console.log(`Complexity: ${rec.estimatedComplexity}`);
    console.log(`Suggested Pattern: ${rec.suggestedPattern}`);

    if (rec.reasoning.length > 0) {
        console.log('\nReasoning:');
        rec.reasoning.forEach(r => console.log(`  - ${r}`));
    }

    if (rec.considerations.length > 0) {
        console.log('\nConsiderations:');
        rec.considerations.forEach(c => console.log(`  - ${c}`));
    }
}

// ============================================================================
// Example Usage
// ============================================================================

// Example: E-commerce platform
const ecommerceReqs: ProjectRequirements = {
    taskComplexity: 'complex',
    domainDiversity: 6,
    concurrencyNeeds: 'high',
    latencyRequirements: 'moderate',
    scalability: 'high_growth',
    specialization: 7,
    coordination: 'medium',
    autonomy: 5,
    budget: 'high',
    teamExpertise: 'intermediate'
};

// Example: Simple chatbot
const chatbotReqs: ProjectRequirements = {
    taskComplexity: 'simple',
    domainDiversity: 2,
    concurrencyNeeds: 'low',
    latencyRequirements: 'strict',
    scalability: 'fixed',
    specialization: 2,
    coordination: 'none',
    autonomy: 3,
    budget: 'low',
    teamExpertise: 'beginner'
};

export const EXAMPLE_REQUIREMENTS = {
    ecommerce: ecommerceReqs,
    chatbot: chatbotReqs
};

export default { analyzeRequirements, printRecommendation };
