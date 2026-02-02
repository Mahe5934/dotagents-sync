---
name: agent-to-agent-negotiation
description: Patterns for agent-to-agent communication and negotiation using protocols like A2A. Covers message formats, capability discovery, task delegation, and consensus mechanisms. Use when building systems where multiple AI agents need to collaborate.
license: Apache-2.0
compatibility: Works with any agent framework supporting structured messaging.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: meta
  runtime: multi
  platform: multi
  tags: [a2a, agent-to-agent, negotiation, protocol, multi-agent, collaboration]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Agent-to-Agent Negotiation

## When to use this skill

Use this skill when building multi-agent systems where agents need to discover each other, negotiate tasks, and collaborate on complex workflows.

**Primary Use Cases:**
- Building agent marketplaces
- Implementing task delegation between agents
- Creating consensus mechanisms for agent decisions
- Designing agent discovery and capability matching

**Trigger Keywords:**
A2A protocol, agent-to-agent, agent negotiation, agent collaboration, task delegation, capability discovery, agent marketplace, multi-agent communication

## Prerequisites

### Required Knowledge
- Multi-agent system concepts
- Message-passing patterns
- JSON-RPC or similar protocols

## Instructions

### Step 1: Define Agent Card (Capability Advertisement)

```typescript
// agentCard.ts
interface AgentCard {
  // Identity
  id: string;
  name: string;
  version: string;
  
  // Discovery
  endpoint: string;
  protocol: 'a2a' | 'mcp' | 'custom';
  
  // Capabilities
  capabilities: AgentCapability[];
  
  // Constraints
  rateLimit?: number;
  maxConcurrency?: number;
  costPerRequest?: number;
}

interface AgentCapability {
  name: string;
  description: string;
  inputSchema: object;
  outputSchema: object;
  examples?: Array<{ input: object; output: object }>;
}

// Example agent card
const codeReviewAgentCard: AgentCard = {
  id: 'agent-code-review-001',
  name: 'CodeReviewAgent',
  version: '1.0.0',
  endpoint: 'https://agents.example.com/code-review',
  protocol: 'a2a',
  capabilities: [
    {
      name: 'review_code',
      description: 'Review code for bugs, security issues, and style',
      inputSchema: {
        type: 'object',
        properties: {
          code: { type: 'string' },
          language: { type: 'string' },
          focus: { type: 'array', items: { type: 'string' } }
        },
        required: ['code', 'language']
      },
      outputSchema: {
        type: 'object',
        properties: {
          issues: { type: 'array' },
          suggestions: { type: 'array' },
          score: { type: 'number' }
        }
      }
    }
  ],
  rateLimit: 100,
  maxConcurrency: 10,
  costPerRequest: 0.01
};
```

### Step 2: Implement Agent Discovery

```typescript
// agentDiscovery.ts
interface AgentRegistry {
  register(card: AgentCard): Promise<void>;
  discover(query: CapabilityQuery): Promise<AgentCard[]>;
  getCard(agentId: string): Promise<AgentCard | null>;
}

interface CapabilityQuery {
  capability?: string;
  tags?: string[];
  maxCost?: number;
  minRating?: number;
}

class InMemoryAgentRegistry implements AgentRegistry {
  private agents: Map<string, AgentCard> = new Map();
  private capabilityIndex: Map<string, Set<string>> = new Map();

  async register(card: AgentCard): Promise<void> {
    this.agents.set(card.id, card);
    
    for (const cap of card.capabilities) {
      if (!this.capabilityIndex.has(cap.name)) {
        this.capabilityIndex.set(cap.name, new Set());
      }
      this.capabilityIndex.get(cap.name)!.add(card.id);
    }
  }

  async discover(query: CapabilityQuery): Promise<AgentCard[]> {
    let candidates: AgentCard[] = [...this.agents.values()];

    if (query.capability) {
      const agentIds = this.capabilityIndex.get(query.capability) || new Set();
      candidates = candidates.filter(c => agentIds.has(c.id));
    }

    if (query.maxCost !== undefined) {
      candidates = candidates.filter(
        c => (c.costPerRequest || 0) <= query.maxCost!
      );
    }

    return candidates;
  }

  async getCard(agentId: string): Promise<AgentCard | null> {
    return this.agents.get(agentId) || null;
  }
}
```

### Step 3: Implement Negotiation Protocol

```typescript
// negotiation.ts
interface NegotiationRequest {
  requestId: string;
  requesterAgent: string;
  capability: string;
  params: object;
  constraints: NegotiationConstraints;
}

interface NegotiationConstraints {
  maxLatency?: number;  // milliseconds
  maxCost?: number;
  priority?: 'low' | 'normal' | 'high';
  deadline?: number;    // timestamp
}

interface NegotiationResponse {
  requestId: string;
  responderAgent: string;
  status: 'accept' | 'reject' | 'counter';
  offer?: NegotiationOffer;
  reason?: string;
}

interface NegotiationOffer {
  estimatedLatency: number;
  cost: number;
  confidence: number;
  validUntil: number;
}

class NegotiationManager {
  private registry: AgentRegistry;
  private pendingNegotiations: Map<string, NegotiationState> = new Map();

  constructor(registry: AgentRegistry) {
    this.registry = registry;
  }

  async negotiate(request: NegotiationRequest): Promise<NegotiationResult> {
    // Find capable agents
    const agents = await this.registry.discover({
      capability: request.capability,
      maxCost: request.constraints.maxCost
    });

    if (agents.length === 0) {
      return { success: false, reason: 'No capable agents found' };
    }

    // Send negotiation requests in parallel
    const responses = await Promise.all(
      agents.map(agent => this.sendNegotiationRequest(agent, request))
    );

    // Select best offer
    const acceptedOffers = responses
      .filter(r => r.status === 'accept' && r.offer)
      .sort((a, b) => this.scoreOffer(a.offer!) - this.scoreOffer(b.offer!));

    if (acceptedOffers.length === 0) {
      return { success: false, reason: 'All agents rejected the request' };
    }

    const bestOffer = acceptedOffers[0];
    return {
      success: true,
      selectedAgent: bestOffer.responderAgent,
      offer: bestOffer.offer!
    };
  }

  private async sendNegotiationRequest(
    agent: AgentCard,
    request: NegotiationRequest
  ): Promise<NegotiationResponse> {
    // Send request to agent endpoint
    const response = await fetch(`${agent.endpoint}/negotiate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    });

    return response.json();
  }

  private scoreOffer(offer: NegotiationOffer): number {
    // Higher score = worse offer (for sorting)
    return offer.cost * 0.5 + offer.estimatedLatency * 0.3 - offer.confidence * 0.2;
  }
}

interface NegotiationResult {
  success: boolean;
  reason?: string;
  selectedAgent?: string;
  offer?: NegotiationOffer;
}
```

### Step 4: Implement Task Delegation

```typescript
// taskDelegation.ts
interface DelegatedTask {
  taskId: string;
  delegatorAgent: string;
  delegateeAgent: string;
  capability: string;
  input: object;
  negotiatedTerms: NegotiationOffer;
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: object;
  error?: string;
}

class TaskDelegationManager {
  private negotiator: NegotiationManager;
  private tasks: Map<string, DelegatedTask> = new Map();

  constructor(negotiator: NegotiationManager) {
    this.negotiator = negotiator;
  }

  async delegateTask(
    delegatorAgent: string,
    capability: string,
    input: object,
    constraints: NegotiationConstraints
  ): Promise<DelegatedTask> {
    const taskId = crypto.randomUUID();

    // Negotiate
    const negotiation = await this.negotiator.negotiate({
      requestId: taskId,
      requesterAgent: delegatorAgent,
      capability,
      params: input,
      constraints
    });

    if (!negotiation.success) {
      throw new Error(`Negotiation failed: ${negotiation.reason}`);
    }

    const task: DelegatedTask = {
      taskId,
      delegatorAgent,
      delegateeAgent: negotiation.selectedAgent!,
      capability,
      input,
      negotiatedTerms: negotiation.offer!,
      status: 'pending'
    };

    this.tasks.set(taskId, task);

    // Execute task
    this.executeTask(task);

    return task;
  }

  private async executeTask(task: DelegatedTask): Promise<void> {
    task.status = 'running';

    try {
      const agentCard = await this.negotiator['registry'].getCard(task.delegateeAgent);
      if (!agentCard) throw new Error('Agent not found');

      const response = await fetch(`${agentCard.endpoint}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId: task.taskId,
          capability: task.capability,
          input: task.input
        })
      });

      const result = await response.json();
      task.status = 'completed';
      task.result = result;
    } catch (error) {
      task.status = 'failed';
      task.error = error instanceof Error ? error.message : 'Unknown error';
    }
  }

  getTask(taskId: string): DelegatedTask | undefined {
    return this.tasks.get(taskId);
  }
}
```

### Step 5: Implement Consensus Mechanisms

```typescript
// consensus.ts
interface ConsensusRequest {
  topic: string;
  proposal: object;
  requiredVotes: number;
  timeout: number;
}

interface Vote {
  agentId: string;
  decision: 'approve' | 'reject' | 'abstain';
  rationale?: string;
  confidence: number;
}

class ConsensusManager {
  private registry: AgentRegistry;

  constructor(registry: AgentRegistry) {
    this.registry = registry;
  }

  async seekConsensus(
    request: ConsensusRequest,
    voterCapability: string
  ): Promise<ConsensusResult> {
    // Find voting agents
    const voters = await this.registry.discover({ capability: voterCapability });

    if (voters.length < request.requiredVotes) {
      return {
        reached: false,
        reason: 'Not enough voting agents available'
      };
    }

    // Collect votes with timeout
    const votes = await this.collectVotes(voters, request);

    // Tally results
    const approvals = votes.filter(v => v.decision === 'approve');
    const rejections = votes.filter(v => v.decision === 'reject');

    const reached = approvals.length >= request.requiredVotes;

    return {
      reached,
      votes,
      approvalCount: approvals.length,
      rejectionCount: rejections.length,
      reason: reached ? 'Consensus reached' : 'Insufficient approvals'
    };
  }

  private async collectVotes(
    voters: AgentCard[],
    request: ConsensusRequest
  ): Promise<Vote[]> {
    const votePromises = voters.map(async (voter) => {
      try {
        const response = await fetch(`${voter.endpoint}/vote`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(request),
          signal: AbortSignal.timeout(request.timeout)
        });

        return response.json() as Promise<Vote>;
      } catch {
        return {
          agentId: voter.id,
          decision: 'abstain' as const,
          confidence: 0,
          rationale: 'Timeout or error'
        };
      }
    });

    return Promise.all(votePromises);
  }
}

interface ConsensusResult {
  reached: boolean;
  votes?: Vote[];
  approvalCount?: number;
  rejectionCount?: number;
  reason: string;
}
```

## Examples

### Example 1: Code Review Delegation

```typescript
const delegation = new TaskDelegationManager(negotiator);

const task = await delegation.delegateTask(
  'orchestrator-agent',
  'review_code',
  { code: 'function add(a, b) { return a + b; }', language: 'javascript' },
  { maxLatency: 5000, maxCost: 0.05, priority: 'normal' }
);

// Poll for completion
while (task.status === 'pending' || task.status === 'running') {
  await new Promise(r => setTimeout(r, 1000));
}

console.log('Review result:', task.result);
```

### Example 2: Multi-Agent Voting

```typescript
const consensus = new ConsensusManager(registry);

const result = await consensus.seekConsensus(
  {
    topic: 'API Design Decision',
    proposal: { endpoint: '/users', method: 'POST', schema: {...} },
    requiredVotes: 3,
    timeout: 10000
  },
  'api_design_review'
);

if (result.reached) {
  console.log('Decision approved by consensus');
} else {
  console.log(`Rejected: ${result.reason}`);
}
```

## Edge Cases

### Case 1: Agent Unavailable During Negotiation

```typescript
async function negotiateWithRetry(
  request: NegotiationRequest,
  maxRetries: number
): Promise<NegotiationResult> {
  for (let i = 0; i < maxRetries; i++) {
    const result = await negotiator.negotiate(request);
    if (result.success) return result;
    await new Promise(r => setTimeout(r, 1000 * (i + 1)));
  }
  return { success: false, reason: 'Max retries exceeded' };
}
```

### Case 2: Conflicting Negotiations

```typescript
// Use locking to prevent race conditions
const negotiationLock = new Map<string, Promise<void>>();

async function serializedNegotiate(
  agentId: string,
  request: NegotiationRequest
): Promise<NegotiationResult> {
  while (negotiationLock.has(agentId)) {
    await negotiationLock.get(agentId);
  }
  
  const negotiation = negotiate(request);
  negotiationLock.set(agentId, negotiation.then(() => {
    negotiationLock.delete(agentId);
  }));
  
  return negotiation;
}
```

## Best Practices

### 1. Version Your Agent Cards
```typescript
const card: AgentCard = {
  version: '1.2.0', // Semantic versioning
  // ...
};
```

### 2. Implement Graceful Degradation
```typescript
if (primaryAgent.unavailable) {
  const fallbacks = await registry.discover({ capability: 'fallback' });
  // Use fallback agent
}
```

### 3. Log All Negotiations
```typescript
function logNegotiation(request: NegotiationRequest, result: NegotiationResult) {
  console.log(JSON.stringify({
    timestamp: Date.now(),
    type: 'negotiation',
    request: request.requestId,
    success: result.success,
    selectedAgent: result.selectedAgent
  }));
}
```

## Success Criteria

- [ ] Agent cards are discoverable
- [ ] Negotiation selects best agent
- [ ] Task delegation executes correctly
- [ ] Consensus reaches quorum
- [ ] Failures are handled gracefully

## References

- [Google A2A Protocol](https://github.com/google/a2a)
- [Multi-Agent Systems](https://en.wikipedia.org/wiki/Multi-agent_system)
