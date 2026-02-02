---
name: agent-protocol-selection
description: Decision matrix for selecting agent communication protocols (MCP, A2A, custom). Covers use cases, trade-offs, and hybrid approaches. Use when choosing how agents should communicate in your system.
license: Apache-2.0
compatibility: Protocol-agnostic guidance for multi-agent systems.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: decision
  runtime: multi
  platform: multi
  tags: [protocol, mcp, a2a, agent, decision-matrix, architecture]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Agent Protocol Selection

## When to use this skill

Use this skill when deciding which protocol(s) to use for agent communication in your AI system.

**Primary Use Cases:**
- Choosing between MCP and A2A protocols
- Designing hybrid protocol architectures
- Evaluating custom protocol needs
- Planning agent system integration

**Trigger Keywords:**
agent protocol, MCP vs A2A, protocol selection, agent communication, protocol comparison, tool protocol, agent standard

## Prerequisites

### Required Knowledge
- Understanding of AI agent concepts
- Familiarity with tool-calling patterns
- Basic knowledge of distributed systems

## Instructions

### Step 1: Understand Protocol Characteristics

```typescript
// protocolCharacteristics.ts
interface ProtocolProfile {
  name: string;
  focus: string;
  architecture: 'client-server' | 'peer-to-peer' | 'hybrid';
  strengths: string[];
  weaknesses: string[];
  bestFor: string[];
  notIdealFor: string[];
}

const MCP_PROFILE: ProtocolProfile = {
  name: 'Model Context Protocol (MCP)',
  focus: 'Tool and resource access for LLMs',
  architecture: 'client-server',
  strengths: [
    'Simple client-server model',
    'Well-defined tool schemas',
    'Resource and prompt primitives',
    'Excellent for single-agent tool use',
    'Strong typing with TypeScript SDK',
    'Built-in transport options (stdio, SSE)'
  ],
  weaknesses: [
    'Not designed for agent-to-agent',
    'No built-in discovery mechanism',
    'Limited to tool/resource/prompt primitives',
    'Synchronous request-response model'
  ],
  bestFor: [
    'Single agent with external tools',
    'IDE integrations (Claude Code)',
    'Desktop applications (Claude Desktop)',
    'Exposing APIs as LLM tools'
  ],
  notIdealFor: [
    'Multi-agent collaboration',
    'Agent discovery and negotiation',
    'Asynchronous workflows',
    'Agent marketplaces'
  ]
};

const A2A_PROFILE: ProtocolProfile = {
  name: 'Agent-to-Agent Protocol (A2A)',
  focus: 'Agent discovery and collaboration',
  architecture: 'peer-to-peer',
  strengths: [
    'Agent discovery via Agent Cards',
    'Capability-based matching',
    'Task negotiation primitives',
    'Designed for multi-agent systems',
    'Supports async workflows'
  ],
  weaknesses: [
    'More complex to implement',
    'Less mature ecosystem',
    'Requires service discovery infrastructure',
    'Higher coordination overhead'
  ],
  bestFor: [
    'Agent marketplaces',
    'Multi-agent orchestration',
    'Autonomous agent networks',
    'Task delegation systems'
  ],
  notIdealFor: [
    'Simple single-agent tools',
    'Tight latency requirements',
    'Desktop/local deployments'
  ]
};

const CUSTOM_PROFILE: ProtocolProfile = {
  name: 'Custom Protocol',
  focus: 'Domain-specific requirements',
  architecture: 'hybrid',
  strengths: [
    'Tailored to exact needs',
    'No external dependencies',
    'Full control over semantics'
  ],
  weaknesses: [
    'Development and maintenance cost',
    'No ecosystem compatibility',
    'Documentation burden',
    'Harder for third-party integration'
  ],
  bestFor: [
    'Unique security requirements',
    'Proprietary systems',
    'Legacy integration',
    'Ultra-low latency needs'
  ],
  notIdealFor: [
    'Open ecosystems',
    'Third-party agent integration',
    'Standard tool exposure'
  ]
};
```

### Step 2: Apply Decision Matrix

```typescript
// decisionMatrix.ts
interface RequirementScores {
  singleAgentToolUse: number;        // 0-10
  multiAgentCollaboration: number;   // 0-10
  agentDiscovery: number;            // 0-10
  realTimeLatency: number;           // 0-10
  asyncWorkflows: number;            // 0-10
  thirdPartyIntegration: number;     // 0-10
  simplicity: number;                // 0-10
  cloudNative: number;               // 0-10
}

function recommendProtocol(requirements: RequirementScores): ProtocolRecommendation {
  const scores = {
    mcp: 0,
    a2a: 0,
    custom: 0,
    hybrid: 0
  };

  // MCP excels at single-agent tool use and simplicity
  scores.mcp += requirements.singleAgentToolUse * 1.5;
  scores.mcp += requirements.simplicity * 1.2;
  scores.mcp += requirements.realTimeLatency * 1.0;
  scores.mcp -= requirements.multiAgentCollaboration * 0.8;
  scores.mcp -= requirements.agentDiscovery * 1.0;

  // A2A excels at multi-agent and discovery
  scores.a2a += requirements.multiAgentCollaboration * 1.5;
  scores.a2a += requirements.agentDiscovery * 1.5;
  scores.a2a += requirements.asyncWorkflows * 1.2;
  scores.a2a += requirements.cloudNative * 1.0;
  scores.a2a -= requirements.simplicity * 0.5;
  scores.a2a -= requirements.realTimeLatency * 0.3;

  // Custom for extreme requirements
  scores.custom += requirements.realTimeLatency * 0.5;
  scores.custom -= requirements.thirdPartyIntegration * 1.5;
  scores.custom -= requirements.simplicity * 1.0;

  // Hybrid when both single-agent and multi-agent are important
  if (requirements.singleAgentToolUse > 5 && requirements.multiAgentCollaboration > 5) {
    scores.hybrid = (scores.mcp + scores.a2a) * 0.6;
  }

  // Find winner
  const entries = Object.entries(scores) as [string, number][];
  const sorted = entries.sort((a, b) => b[1] - a[1]);

  return {
    recommended: sorted[0][0] as 'mcp' | 'a2a' | 'custom' | 'hybrid',
    scores: scores,
    confidence: sorted[0][1] / (sorted[0][1] + sorted[1][1])
  };
}

interface ProtocolRecommendation {
  recommended: 'mcp' | 'a2a' | 'custom' | 'hybrid';
  scores: Record<string, number>;
  confidence: number;
}
```

### Step 3: Implement Protocol Selection

```typescript
// protocolSelection.ts
type UseCase =
  | 'ide_integration'
  | 'desktop_app'
  | 'api_tools'
  | 'agent_marketplace'
  | 'autonomous_agents'
  | 'enterprise_orchestration'
  | 'legacy_integration';

const PROTOCOL_BY_USE_CASE: Record<UseCase, ProtocolRecommendation> = {
  ide_integration: {
    recommended: 'mcp',
    scores: { mcp: 95, a2a: 30, custom: 20 },
    confidence: 0.95
  },
  desktop_app: {
    recommended: 'mcp',
    scores: { mcp: 90, a2a: 25, custom: 15 },
    confidence: 0.92
  },
  api_tools: {
    recommended: 'mcp',
    scores: { mcp: 85, a2a: 40, custom: 30 },
    confidence: 0.85
  },
  agent_marketplace: {
    recommended: 'a2a',
    scores: { mcp: 20, a2a: 95, custom: 15 },
    confidence: 0.95
  },
  autonomous_agents: {
    recommended: 'a2a',
    scores: { mcp: 35, a2a: 90, custom: 25 },
    confidence: 0.88
  },
  enterprise_orchestration: {
    recommended: 'hybrid',
    scores: { mcp: 60, a2a: 70, hybrid: 85 },
    confidence: 0.78
  },
  legacy_integration: {
    recommended: 'custom',
    scores: { mcp: 30, a2a: 25, custom: 75 },
    confidence: 0.70
  }
};

function getRecommendation(useCase: UseCase): ProtocolRecommendation {
  return PROTOCOL_BY_USE_CASE[useCase];
}
```

### Step 4: Design Hybrid Architecture

```typescript
// hybridArchitecture.ts
/**
 * Hybrid architecture using both MCP and A2A:
 * 
 * [User/LLM] <--MCP--> [Primary Agent]
 *                           |
 *                           | (internal)
 *                           v
 *                    [Agent Orchestrator]
 *                           |
 *                      <---A2A--->
 *                     /     |      \
 *              [Agent1] [Agent2] [Agent3]
 *                  |        |        |
 *               <-MCP->  <-MCP->  <-MCP->
 *                  |        |        |
 *              [Tools]  [Tools]  [Tools]
 */

interface HybridConfig {
  // MCP for client-facing
  mcpServer: {
    transport: 'stdio' | 'sse';
    tools: string[];
    resources: string[];
  };
  
  // A2A for inter-agent
  a2aConfig: {
    agentCard: AgentCard;
    discovery: 'local' | 'remote';
    registryUrl?: string;
  };
}

class HybridAgent {
  private mcpServer: MCPServer;
  private a2aClient: A2AClient;

  constructor(config: HybridConfig) {
    this.mcpServer = new MCPServer(config.mcpServer);
    this.a2aClient = new A2AClient(config.a2aConfig);
  }

  // Expose tools via MCP to clients
  async handleMCPRequest(request: MCPRequest): Promise<MCPResponse> {
    const toolName = request.params.name;
    
    // Check if tool requires agent delegation
    if (this.requiresDelegation(toolName)) {
      // Use A2A to delegate
      const result = await this.delegateViaA2A(toolName, request.params.arguments);
      return { content: [{ type: 'text', text: JSON.stringify(result) }] };
    }
    
    // Handle locally
    return this.handleLocally(request);
  }

  // Communicate with other agents via A2A
  async delegateViaA2A(capability: string, params: object): Promise<object> {
    const agent = await this.a2aClient.findAgent(capability);
    return this.a2aClient.sendTask(agent, capability, params);
  }

  private requiresDelegation(toolName: string): boolean {
    const delegatedTools = ['complex_analysis', 'specialized_processing'];
    return delegatedTools.includes(toolName);
  }
}
```

## Examples

### Example 1: Simple Tool Server (MCP)

**Scenario**: Expose a database query tool to Claude Desktop.

**Recommendation**: MCP

```typescript
// Use MCP for direct tool access
const server = new MCPServer({
  name: 'database-tools',
  version: '1.0.0'
});

server.addTool({
  name: 'query_database',
  description: 'Execute SQL query',
  inputSchema: {...}
});

// Simple, direct tool access
```

### Example 2: Agent Marketplace (A2A)

**Scenario**: Platform where specialized agents offer services.

**Recommendation**: A2A

```typescript
// Use A2A for discovery and negotiation
const registry = new AgentRegistry();

// Agents register their capabilities
await registry.register({
  id: 'code-review-agent',
  capabilities: ['review_code'],
  endpoint: 'https://...'
});

// Clients discover and negotiate
const agents = await registry.discover({ capability: 'review_code' });
const result = await negotiate(agents[0], taskRequest);
```

### Example 3: Enterprise Agent Platform (Hybrid)

**Scenario**: Internal platform with user-facing agent and backend specialists.

**Recommendation**: Hybrid

```typescript
// Client-facing: MCP for simplicity
const frontendAgent = new MCPServer({
  tools: ['analyze', 'generate', 'search']
});

// Backend: A2A for specialist agents
const orchestrator = new A2AOrchestrator({
  specialists: ['security-agent', 'data-agent', 'code-agent']
});

// Frontend delegates complex tasks via A2A
frontendAgent.onTool('analyze', async (params) => {
  return orchestrator.delegate('deep_analysis', params);
});
```

## Decision Summary Table

| Use Case | Recommended | Confidence | Rationale |
|----------|-------------|------------|-----------|
| IDE integration | MCP | 95% | Direct tool access, simple transport |
| Desktop app | MCP | 92% | stdio transport, no networking |
| API exposure | MCP | 85% | Well-defined schemas |
| Agent marketplace | A2A | 95% | Discovery and negotiation |
| Autonomous agents | A2A | 88% | Peer-to-peer collaboration |
| Enterprise | Hybrid | 78% | Both patterns needed |
| Legacy system | Custom | 70% | Unique requirements |

## Troubleshooting

### Issue: Protocol Mismatch

**Symptom**: Agents can't communicate.

**Solution**: Use protocol adapters.
```typescript
class MCPtoA2AAdapter {
  async adaptRequest(mcpRequest: MCPRequest): Promise<A2ARequest> {
    // Convert formats
  }
}
```

### Issue: Over-Engineering

**Symptom**: A2A used for simple tool access.

**Solution**: Start with MCP, add A2A only for multi-agent needs.

## Best Practices

### 1. Start Simple
Begin with MCP for tool access, add A2A only when multi-agent collaboration is needed.

### 2. Document Protocol Boundaries
```typescript
// This layer uses MCP
interface ClientFacingTools { /* MCP */ }

// This layer uses A2A
interface AgentOrchestration { /* A2A */ }
```

### 3. Version Your Protocols
```typescript
const agentCard = {
  protocol: 'a2a',
  protocolVersion: '1.0.0',
  // ...
};
```

## Success Criteria

- [ ] Protocol choice matches use case
- [ ] Hybrid boundaries are clear
- [ ] Performance meets requirements
- [ ] Integration complexity is acceptable
- [ ] Future scalability is considered

## References

- [MCP Specification](https://spec.modelcontextprotocol.io/)
- [Google A2A](https://github.com/google/a2a)
- [FIPA Agent Communication](http://www.fipa.org/specs/fipa00061/)
