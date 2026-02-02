/**
 * protocolSelector.ts
 * Decision helper for selecting agent communication protocols
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export type Protocol = 'mcp' | 'a2a' | 'custom' | 'hybrid';

export interface ProtocolRequirements {
    // Architecture
    singleAgentToolUse: number;        // 0-10
    multiAgentCollaboration: number;   // 0-10
    agentDiscovery: number;            // 0-10

    // Performance
    realTimeLatency: number;           // 0-10
    asyncWorkflows: number;            // 0-10

    // Integration
    thirdPartyIntegration: number;     // 0-10
    legacySystemSupport: number;       // 0-10

    // Operations
    simplicity: number;                // 0-10
    cloudNative: number;               // 0-10

    // Security
    securityRequirements: number;      // 0-10
}

export interface ProtocolRecommendation {
    recommended: Protocol;
    scores: Record<Protocol, number>;
    confidence: number;
    reasoning: string[];
    implementation: ImplementationGuide;
}

export interface ImplementationGuide {
    primaryProtocol: Protocol;
    secondaryProtocol?: Protocol;
    architecture: string;
    components: string[];
    considerations: string[];
}

// ============================================================================
// Protocol Profiles
// ============================================================================

const PROTOCOL_PROFILES: Record<Protocol, {
    name: string;
    focus: string;
    strengths: string[];
    weaknesses: string[];
}> = {
    mcp: {
        name: 'Model Context Protocol',
        focus: 'Tool and resource access for LLMs',
        strengths: [
            'Simple client-server model',
            'Well-defined tool schemas',
            'Excellent for single-agent tool use',
            'Strong TypeScript SDK',
            'Built-in transports (stdio, SSE)'
        ],
        weaknesses: [
            'Not designed for agent-to-agent',
            'No built-in discovery',
            'Synchronous request-response'
        ]
    },
    a2a: {
        name: 'Agent-to-Agent Protocol',
        focus: 'Agent discovery and collaboration',
        strengths: [
            'Agent discovery via Agent Cards',
            'Capability-based matching',
            'Task negotiation primitives',
            'Designed for multi-agent',
            'Supports async workflows'
        ],
        weaknesses: [
            'More complex to implement',
            'Less mature ecosystem',
            'Requires discovery infrastructure'
        ]
    },
    custom: {
        name: 'Custom Protocol',
        focus: 'Domain-specific requirements',
        strengths: [
            'Tailored to exact needs',
            'No external dependencies',
            'Full control over semantics'
        ],
        weaknesses: [
            'High development cost',
            'No ecosystem compatibility',
            'Documentation burden'
        ]
    },
    hybrid: {
        name: 'Hybrid Approach',
        focus: 'Best of both worlds',
        strengths: [
            'Combines MCP for tools',
            'A2A for agent coordination',
            'Flexible architecture'
        ],
        weaknesses: [
            'Higher complexity',
            'More integration work',
            'Dual maintenance burden'
        ]
    }
};

// ============================================================================
// Decision Engine
// ============================================================================

/**
 * Analyze requirements and recommend a protocol
 */
export function selectProtocol(req: ProtocolRequirements): ProtocolRecommendation {
    const scores: Record<Protocol, number> = {
        mcp: 0,
        a2a: 0,
        custom: 0,
        hybrid: 0
    };

    const reasoning: string[] = [];

    // Single Agent Tool Use (favors MCP)
    scores.mcp += req.singleAgentToolUse * 1.5;
    if (req.singleAgentToolUse >= 7) {
        reasoning.push('High single-agent tool use strongly favors MCP');
    }

    // Multi-Agent Collaboration (favors A2A)
    scores.a2a += req.multiAgentCollaboration * 1.5;
    if (req.multiAgentCollaboration >= 7) {
        reasoning.push('High multi-agent collaboration strongly favors A2A');
    }

    // Agent Discovery (favors A2A)
    scores.a2a += req.agentDiscovery * 1.3;
    if (req.agentDiscovery >= 6) {
        reasoning.push('Agent discovery needs favor A2A');
    }

    // Real-time Latency (favors MCP, disfavors complex protocols)
    scores.mcp += req.realTimeLatency * 1.0;
    scores.a2a -= req.realTimeLatency * 0.3;
    if (req.realTimeLatency >= 8) {
        reasoning.push('Strict latency requirements favor simpler protocols');
    }

    // Async Workflows (favors A2A)
    scores.a2a += req.asyncWorkflows * 1.2;

    // Third-party Integration (favors standard protocols)
    scores.mcp += req.thirdPartyIntegration * 1.0;
    scores.a2a += req.thirdPartyIntegration * 0.8;
    scores.custom -= req.thirdPartyIntegration * 1.5;

    // Legacy System Support (may favor custom)
    scores.custom += req.legacySystemSupport * 0.8;

    // Simplicity (favors MCP)
    scores.mcp += req.simplicity * 1.2;
    scores.custom -= req.simplicity * 0.5;

    // Cloud Native (favors A2A)
    scores.a2a += req.cloudNative * 1.0;

    // Security (neutral, but complex protocols need more work)
    if (req.securityRequirements >= 8) {
        scores.custom += req.securityRequirements * 0.5;
        reasoning.push('High security requirements may need custom implementation');
    }

    // Hybrid consideration
    if (req.singleAgentToolUse >= 5 && req.multiAgentCollaboration >= 5) {
        scores.hybrid = (scores.mcp + scores.a2a) * 0.55;
        reasoning.push('Both single and multi-agent needs suggest hybrid approach');
    }

    // Find winner
    const entries = Object.entries(scores) as [Protocol, number][];
    entries.sort((a, b) => b[1] - a[1]);
    const winner = entries[0];
    const totalScore = entries.reduce((sum, [, score]) => sum + Math.max(0, score), 0);
    const confidence = totalScore > 0 ? winner[1] / totalScore : 0;

    return {
        recommended: winner[0],
        scores,
        confidence,
        reasoning,
        implementation: createImplementationGuide(winner[0], req)
    };
}

/**
 * Create implementation guidance based on selection
 */
function createImplementationGuide(
    protocol: Protocol,
    req: ProtocolRequirements
): ImplementationGuide {
    switch (protocol) {
        case 'mcp':
            return {
                primaryProtocol: 'mcp',
                architecture: 'Client-Server with stdio or SSE transport',
                components: [
                    'MCP Server for each tool domain',
                    'MCP Client in your agent',
                    'Tool definitions with JSON Schema',
                    'Resource providers for data access'
                ],
                considerations: [
                    'Use stdio for local tools, SSE for remote',
                    'Group related tools into single servers',
                    'Implement proper error handling'
                ]
            };

        case 'a2a':
            return {
                primaryProtocol: 'a2a',
                architecture: 'Peer-to-peer with agent discovery',
                components: [
                    'Agent Registry for discovery',
                    'Agent Cards for each agent',
                    'Negotiation protocol for task delegation',
                    'Message queue for async communication'
                ],
                considerations: [
                    'Implement robust discovery mechanism',
                    'Handle agent unavailability gracefully',
                    'Version your Agent Cards'
                ]
            };

        case 'hybrid':
            return {
                primaryProtocol: 'hybrid',
                secondaryProtocol: req.singleAgentToolUse > req.multiAgentCollaboration ? 'mcp' : 'a2a',
                architecture: 'MCP for client-facing tools, A2A for agent coordination',
                components: [
                    'MCP servers for tool access',
                    'A2A for inter-agent communication',
                    'Protocol adapter/bridge',
                    'Central orchestrator'
                ],
                considerations: [
                    'Clear boundaries between protocol domains',
                    'Unified error handling across protocols',
                    'Consistent logging and monitoring'
                ]
            };

        case 'custom':
            return {
                primaryProtocol: 'custom',
                architecture: 'Domain-specific protocol design',
                components: [
                    'Protocol specification document',
                    'Message format definitions',
                    'Transport layer implementation',
                    'Client and server libraries'
                ],
                considerations: [
                    'Document thoroughly for maintainability',
                    'Consider future migration to standards',
                    'Implement comprehensive testing'
                ]
            };
    }
}

// ============================================================================
// Use Case Presets
// ============================================================================

export const USE_CASE_PRESETS: Record<string, ProtocolRequirements> = {
    ide_integration: {
        singleAgentToolUse: 9,
        multiAgentCollaboration: 2,
        agentDiscovery: 1,
        realTimeLatency: 8,
        asyncWorkflows: 2,
        thirdPartyIntegration: 7,
        legacySystemSupport: 2,
        simplicity: 9,
        cloudNative: 3,
        securityRequirements: 5
    },

    agent_marketplace: {
        singleAgentToolUse: 3,
        multiAgentCollaboration: 9,
        agentDiscovery: 10,
        realTimeLatency: 4,
        asyncWorkflows: 8,
        thirdPartyIntegration: 8,
        legacySystemSupport: 2,
        simplicity: 4,
        cloudNative: 9,
        securityRequirements: 7
    },

    enterprise_orchestration: {
        singleAgentToolUse: 6,
        multiAgentCollaboration: 7,
        agentDiscovery: 5,
        realTimeLatency: 5,
        asyncWorkflows: 7,
        thirdPartyIntegration: 6,
        legacySystemSupport: 4,
        simplicity: 5,
        cloudNative: 7,
        securityRequirements: 8
    },

    simple_chatbot: {
        singleAgentToolUse: 7,
        multiAgentCollaboration: 1,
        agentDiscovery: 0,
        realTimeLatency: 9,
        asyncWorkflows: 1,
        thirdPartyIntegration: 3,
        legacySystemSupport: 1,
        simplicity: 10,
        cloudNative: 5,
        securityRequirements: 4
    }
};

// ============================================================================
// CLI Helper
// ============================================================================

export function printRecommendation(rec: ProtocolRecommendation): void {
    console.log('\n=== Protocol Recommendation ===\n');
    console.log(`Recommended: ${rec.recommended.toUpperCase()}`);
    console.log(`Confidence: ${(rec.confidence * 100).toFixed(1)}%`);

    console.log('\nScores:');
    for (const [protocol, score] of Object.entries(rec.scores)) {
        console.log(`  ${protocol}: ${score.toFixed(1)}`);
    }

    if (rec.reasoning.length > 0) {
        console.log('\nReasoning:');
        rec.reasoning.forEach(r => console.log(`  - ${r}`));
    }

    console.log('\nImplementation Guide:');
    console.log(`  Architecture: ${rec.implementation.architecture}`);
    console.log('  Components:');
    rec.implementation.components.forEach(c => console.log(`    - ${c}`));
    console.log('  Considerations:');
    rec.implementation.considerations.forEach(c => console.log(`    - ${c}`));
}

export default { selectProtocol, printRecommendation, USE_CASE_PRESETS, PROTOCOL_PROFILES };
