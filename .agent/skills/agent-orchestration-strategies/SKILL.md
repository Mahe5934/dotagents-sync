---
name: agent-orchestration-strategies
description: Patterns for coordinating multiple AI agents including hub-and-spoke, peer-to-peer, hierarchical, and swarm architectures. Use when implementing multi-agent workflows, agent coordination, task distribution, or building agent networks.
license: Apache-2.0
compatibility: Designed for Claude Code and AI coding assistants. Requires understanding of async programming and agent frameworks.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: meta
  runtime: multi
  platform: multi
  tags: [ai-agent, orchestration, multi-agent, coordination, workflow, task-distribution]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Agent Orchestration Strategies

## When to use this skill

Use this skill when coordinating multiple AI agents to complete complex tasks that require collaboration, specialization, or parallel execution.

**Primary Use Cases:**
- Building multi-agent systems with specialized workers
- Implementing task decomposition and distribution
- Designing agent communication and coordination patterns
- Creating hierarchical agent structures with supervisors
- Building swarm-based agent systems for exploration

**Trigger Keywords:**
agent orchestration, multi-agent coordination, agent supervisor, agent swarm, task distribution, agent hierarchy, agent workflow, agent pipeline, agent routing, agent collaboration

**Applicable Situations:**
- **Complex Workflows**: Tasks requiring multiple specialized capabilities
- **Parallel Processing**: Independent subtasks that can run concurrently
- **Quality Assurance**: Debate or verification patterns between agents
- **Scalability**: Workloads that exceed single agent capacity
- **Specialization**: Different domains requiring expert agents

**Related Skills:**
- `agent-single-vs-multi-patterns` - When to use multi-agent
- `agent-memory-vector-stores` - Shared memory for agents
- `agent-to-agent-negotiation` - A2A protocol patterns
- `mcp-server-setup-typescript` - Tool server for agents

**When NOT to use:**
- Simple sequential tasks a single agent can handle
- Low-latency requirements where coordination overhead is prohibitive
- Cost-constrained projects (multi-agent multiplies API calls)

## Prerequisites

### Required Knowledge
- Multi-agent architecture patterns
- Async programming (Promise, async/await)
- Message passing and event-driven systems

### Required Tools
- Node.js 18+ or Bun 1.0+
- TypeScript 5.0+
- LLM API access (Anthropic, OpenAI)

### Required Packages
```bash
npm install @anthropic-ai/sdk zod uuid
```

## Instructions

### Step 1: Choose an Orchestration Pattern

Select the pattern that matches your coordination needs.

```typescript
// orchestrationPatterns.ts

/**
 * Pattern 1: Hub-and-Spoke (Centralized Orchestrator)
 * - Single orchestrator controls all agents
 * - Clear control flow, easy to debug
 * - Bottleneck at orchestrator
 * 
 * Best for: Structured workflows with clear task ordering
 */
interface HubAndSpokeConfig {
  orchestrator: AgentConfig;
  workers: AgentConfig[];
  taskQueue: TaskQueue;
}

/**
 * Pattern 2: Hierarchical (Multi-level Supervisors)
 * - Supervisors manage groups of workers
 * - Delegation at multiple levels
 * - Better scalability than hub-and-spoke
 * 
 * Best for: Large systems with natural groupings
 */
interface HierarchicalConfig {
  root: SupervisorConfig;
  departments: {
    supervisor: SupervisorConfig;
    workers: AgentConfig[];
  }[];
}

/**
 * Pattern 3: Peer-to-Peer (Decentralized)
 * - Agents communicate directly
 * - No single point of failure
 * - Complex to coordinate
 * 
 * Best for: Collaborative problem-solving, debates
 */
interface PeerToPeerConfig {
  agents: AgentConfig[];
  communicationProtocol: 'broadcast' | 'direct' | 'gossip';
}

/**
 * Pattern 4: Swarm (Emergent Behavior)
 * - Many simple agents with local rules
 * - Emergent collective behavior
 * - Highly scalable
 * 
 * Best for: Exploration, search, optimization
 */
interface SwarmConfig {
  agentCount: number;
  agentTemplate: AgentConfig;
  convergenceCriteria: ConvergenceCriteria;
}
```

### Step 2: Implement Hub-and-Spoke Orchestrator

The most common pattern for structured workflows.

```typescript
// hubAndSpokeOrchestrator.ts
import Anthropic from '@anthropic-ai/sdk';
import { v4 as uuidv4 } from 'uuid';

interface Task {
  id: string;
  type: string;
  input: string;
  dependencies: string[];
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: string;
  assignedWorker?: string;
}

interface WorkerAgent {
  id: string;
  name: string;
  capabilities: string[];
  systemPrompt: string;
}

class HubAndSpokeOrchestrator {
  private client: Anthropic;
  private workers: Map<string, WorkerAgent> = new Map();
  private tasks: Map<string, Task> = new Map();
  private results: Map<string, string> = new Map();

  constructor() {
    this.client = new Anthropic();
  }

  registerWorker(worker: WorkerAgent): void {
    this.workers.set(worker.id, worker);
    console.log(`Registered worker: ${worker.name} with capabilities: ${worker.capabilities.join(', ')}`);
  }

  async planTasks(goal: string): Promise<Task[]> {
    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      system: `You are a task planner. Break down goals into subtasks.
Output JSON array: [{"type": "capability_name", "input": "task description", "dependencies": ["task_id"]}]`,
      messages: [{ role: 'user', content: goal }]
    });

    const text = response.content[0];
    if (text.type !== 'text') return [];

    const parsed = JSON.parse(text.text);
    return parsed.map((t: any, i: number) => ({
      id: `task_${i}`,
      type: t.type,
      input: t.input,
      dependencies: t.dependencies || [],
      status: 'pending' as const
    }));
  }

  private findBestWorker(taskType: string): WorkerAgent | undefined {
    for (const worker of this.workers.values()) {
      if (worker.capabilities.includes(taskType)) {
        return worker;
      }
    }
    return undefined;
  }

  private async executeTask(task: Task): Promise<string> {
    const worker = this.findBestWorker(task.type);
    if (!worker) {
      throw new Error(`No worker found for task type: ${task.type}`);
    }

    task.assignedWorker = worker.id;
    task.status = 'running';

    // Gather context from dependencies
    const context = task.dependencies
      .map(depId => `[${depId}]: ${this.results.get(depId) || 'pending'}`)
      .join('\n');

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      system: worker.systemPrompt,
      messages: [{
        role: 'user',
        content: `Task: ${task.input}\n\nContext from previous tasks:\n${context}`
      }]
    });

    const text = response.content[0];
    return text.type === 'text' ? text.text : '';
  }

  async orchestrate(goal: string): Promise<Map<string, string>> {
    console.log(`\n=== Orchestrating: ${goal} ===\n`);

    // Phase 1: Plan
    const tasks = await this.planTasks(goal);
    tasks.forEach(t => this.tasks.set(t.id, t));
    console.log(`Planned ${tasks.length} tasks`);

    // Phase 2: Execute in dependency order
    while ([...this.tasks.values()].some(t => t.status === 'pending')) {
      const readyTasks = [...this.tasks.values()].filter(t =>
        t.status === 'pending' &&
        t.dependencies.every(d => this.results.has(d))
      );

      if (readyTasks.length === 0) {
        throw new Error('Deadlock detected: no tasks ready but pending tasks exist');
      }

      // Execute ready tasks in parallel
      const executions = readyTasks.map(async (task) => {
        try {
          const result = await this.executeTask(task);
          task.status = 'completed';
          task.result = result;
          this.results.set(task.id, result);
          console.log(`✓ Completed: ${task.id} (${task.type})`);
        } catch (error) {
          task.status = 'failed';
          console.error(`✗ Failed: ${task.id} - ${error}`);
        }
      });

      await Promise.all(executions);
    }

    return this.results;
  }
}

// Usage
const orchestrator = new HubAndSpokeOrchestrator();

orchestrator.registerWorker({
  id: 'coder',
  name: 'Code Writer',
  capabilities: ['coding', 'implementation'],
  systemPrompt: 'You are an expert TypeScript developer. Write clean, typed code.'
});

orchestrator.registerWorker({
  id: 'reviewer',
  name: 'Code Reviewer',
  capabilities: ['review', 'security'],
  systemPrompt: 'You review code for bugs, security issues, and best practices.'
});

const results = await orchestrator.orchestrate(
  'Create a user authentication service with password hashing'
);
```

### Step 3: Implement Hierarchical Orchestration

For larger systems with natural department structure.

```typescript
// hierarchicalOrchestrator.ts
interface Supervisor {
  id: string;
  name: string;
  domain: string;
  workers: WorkerAgent[];
  systemPrompt: string;
}

class HierarchicalOrchestrator {
  private client: Anthropic;
  private supervisors: Map<string, Supervisor> = new Map();
  
  constructor() {
    this.client = new Anthropic();
  }

  registerDepartment(supervisor: Supervisor): void {
    this.supervisors.set(supervisor.id, supervisor);
  }

  private async routeToDepartment(task: string): Promise<string> {
    const departments = [...this.supervisors.values()]
      .map(s => `${s.id}: ${s.domain}`)
      .join('\n');

    const response = await this.client.messages.create({
      model: 'claude-3-haiku-20240307', // Fast model for routing
      max_tokens: 100,
      system: 'Route this task to the appropriate department. Reply with just the department ID.',
      messages: [{
        role: 'user',
        content: `Departments:\n${departments}\n\nTask: ${task}`
      }]
    });

    const text = response.content[0];
    return text.type === 'text' ? text.text.trim() : '';
  }

  async execute(goal: string): Promise<string> {
    // Root level: decompose into department tasks
    const departmentId = await this.routeToDepartment(goal);
    const supervisor = this.supervisors.get(departmentId);
    
    if (!supervisor) {
      throw new Error(`Unknown department: ${departmentId}`);
    }

    // Supervisor level: assign to workers
    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      system: supervisor.systemPrompt,
      messages: [{
        role: 'user',
        content: `Coordinate your team to complete: ${goal}\n\nAvailable workers: ${
          supervisor.workers.map(w => `${w.name}: ${w.capabilities.join(', ')}`).join('\n')
        }`
      }]
    });

    const text = response.content[0];
    return text.type === 'text' ? text.text : '';
  }
}
```

### Step 4: Implement Peer-to-Peer Debate Pattern

For tasks benefiting from multiple perspectives.

```typescript
// peerDebate.ts
interface DebateMessage {
  from: string;
  content: string;
  round: number;
}

class DebateOrchestrator {
  private client: Anthropic;
  private agents: { id: string; perspective: string; systemPrompt: string }[] = [];
  private transcript: DebateMessage[] = [];

  constructor() {
    this.client = new Anthropic();
  }

  addDebater(id: string, perspective: string, systemPrompt: string): void {
    this.agents.push({ id, perspective, systemPrompt });
  }

  async debate(topic: string, rounds: number = 3): Promise<string> {
    console.log(`\n=== Debate: ${topic} ===\n`);

    for (let round = 1; round <= rounds; round++) {
      console.log(`--- Round ${round} ---`);

      for (const agent of this.agents) {
        const previousArguments = this.transcript
          .map(m => `[${m.from}]: ${m.content}`)
          .join('\n\n');

        const response = await this.client.messages.create({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: agent.systemPrompt,
          messages: [{
            role: 'user',
            content: `Topic: ${topic}\n\nPrevious arguments:\n${previousArguments}\n\nProvide your perspective (Round ${round}/${rounds}):`
          }]
        });

        const text = response.content[0];
        if (text.type === 'text') {
          this.transcript.push({
            from: agent.id,
            content: text.text,
            round
          });
          console.log(`[${agent.id}]: ${text.text.slice(0, 100)}...`);
        }
      }
    }

    // Synthesize conclusion
    return this.synthesize(topic);
  }

  private async synthesize(topic: string): Promise<string> {
    const allArguments = this.transcript
      .map(m => `[${m.from}, Round ${m.round}]: ${m.content}`)
      .join('\n\n');

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      system: 'You synthesize debates into balanced conclusions.',
      messages: [{
        role: 'user',
        content: `Synthesize the following debate on "${topic}":\n\n${allArguments}`
      }]
    });

    const text = response.content[0];
    return text.type === 'text' ? text.text : '';
  }
}

// Usage
const debate = new DebateOrchestrator();

debate.addDebater(
  'advocate',
  'For the proposal',
  'You argue in favor of proposals, highlighting benefits and opportunities.'
);

debate.addDebater(
  'critic',
  'Against the proposal',
  'You critically analyze proposals, identifying risks and weaknesses.'
);

const conclusion = await debate.debate(
  'Should we migrate from monolith to microservices?',
  3
);
```

## Examples

### Example 1: Software Development Pipeline

**Scenario**: Multi-agent code generation with planning, coding, testing, and review.

```typescript
const devPipeline = new HubAndSpokeOrchestrator();

devPipeline.registerWorker({
  id: 'architect',
  name: 'System Architect',
  capabilities: ['planning', 'design'],
  systemPrompt: `You are a system architect. Output:
1. Component breakdown
2. Interface definitions (TypeScript)
3. Dependency graph`
});

devPipeline.registerWorker({
  id: 'developer',
  name: 'Senior Developer',
  capabilities: ['coding', 'implementation'],
  systemPrompt: `You implement TypeScript code following:
- Strict types
- Error handling
- JSDoc comments
- Clean architecture`
});

devPipeline.registerWorker({
  id: 'tester',
  name: 'QA Engineer',
  capabilities: ['testing'],
  systemPrompt: `You write comprehensive tests using Vitest:
- Unit tests
- Integration tests
- Edge cases
- Mocking strategies`
});

devPipeline.registerWorker({
  id: 'security',
  name: 'Security Analyst',
  capabilities: ['review', 'security'],
  systemPrompt: `You perform security reviews checking:
- Input validation
- Authentication/Authorization
- Injection vulnerabilities
- Data exposure`
});

const results = await devPipeline.orchestrate(
  'Build a REST API for user management with CRUD operations'
);

console.log('=== Final Deliverables ===');
for (const [taskId, result] of results) {
  console.log(`\n${taskId}:\n${result.slice(0, 500)}...`);
}
```

### Example 2: Multi-Perspective Analysis

**Scenario**: Decision analysis with multiple expert viewpoints.

```typescript
const analysisTeam = new DebateOrchestrator();

analysisTeam.addDebater(
  'technical',
  'Technical feasibility',
  'You analyze technical complexity, implementation challenges, and technology risks.'
);

analysisTeam.addDebater(
  'business',
  'Business impact',
  'You analyze market opportunity, revenue potential, and competitive advantage.'
);

analysisTeam.addDebater(
  'operations',
  'Operational concerns',
  'You analyze deployment, maintenance, scaling, and operational costs.'
);

const analysis = await analysisTeam.debate(
  'Proposal: Implement real-time collaboration features in our document editor',
  2
);

console.log('=== Analysis Conclusion ===');
console.log(analysis);
```

## Edge Cases

### Case 1: Worker Capacity Exhausted

**Scenario**: All workers of a type are busy, tasks queue indefinitely.

**Handling:**
```typescript
class CapacityAwareOrchestrator extends HubAndSpokeOrchestrator {
  private workerConcurrency: Map<string, number> = new Map();
  private maxConcurrency = 3;

  async executeWithCapacity(task: Task): Promise<string> {
    const worker = this.findBestWorker(task.type);
    if (!worker) throw new Error('No worker found');

    const current = this.workerConcurrency.get(worker.id) || 0;
    
    if (current >= this.maxConcurrency) {
      // Wait for capacity
      await this.waitForCapacity(worker.id);
    }

    this.workerConcurrency.set(worker.id, current + 1);
    try {
      return await this.executeTask(task);
    } finally {
      this.workerConcurrency.set(worker.id, 
        (this.workerConcurrency.get(worker.id) || 1) - 1
      );
    }
  }

  private async waitForCapacity(workerId: string, timeout = 30000): Promise<void> {
    const start = Date.now();
    while ((this.workerConcurrency.get(workerId) || 0) >= this.maxConcurrency) {
      if (Date.now() - start > timeout) {
        throw new Error(`Timeout waiting for worker capacity: ${workerId}`);
      }
      await new Promise(r => setTimeout(r, 100));
    }
  }
}
```

### Case 2: Circular Task Dependencies

**Scenario**: Task A depends on B, B depends on A.

**Detection and Prevention:**
```typescript
function validateDependencies(tasks: Task[]): void {
  const graph = new Map<string, Set<string>>();
  
  for (const task of tasks) {
    graph.set(task.id, new Set(task.dependencies));
  }

  const visited = new Set<string>();
  const stack = new Set<string>();

  function hasCycle(node: string): boolean {
    visited.add(node);
    stack.add(node);

    for (const dep of graph.get(node) || []) {
      if (!visited.has(dep) && hasCycle(dep)) return true;
      if (stack.has(dep)) return true;
    }

    stack.delete(node);
    return false;
  }

  for (const task of tasks) {
    if (!visited.has(task.id) && hasCycle(task.id)) {
      throw new Error(`Circular dependency detected involving task: ${task.id}`);
    }
  }
}
```

## Troubleshooting

### Issue 1: Orchestrator Becomes Bottleneck

**Symptom**: High latency despite parallel workers.

**Solution**: Implement async task dispatch.
```typescript
// Instead of awaiting each routing decision
const routingPromises = tasks.map(task => 
  this.routeAndDispatch(task)
);
await Promise.all(routingPromises);
```

### Issue 2: Agents Produce Incompatible Outputs

**Symptom**: Downstream agents cannot parse upstream outputs.

**Solution**: Enforce output schemas.
```typescript
import { z } from 'zod';

const TaskOutputSchema = z.object({
  summary: z.string(),
  artifacts: z.array(z.object({
    name: z.string(),
    content: z.string()
  })),
  metadata: z.record(z.unknown())
});

// In worker execution
const parsed = TaskOutputSchema.safeParse(JSON.parse(result));
if (!parsed.success) {
  throw new Error(`Invalid output format: ${parsed.error.message}`);
}
```

### Issue 3: Debate Agents Converge to Groupthink

**Symptom**: Debaters agree too quickly, missing important perspectives.

**Solution**: Enforce adversarial rounds.
```typescript
const debateRules = `
Rules for this debate:
1. First 2 rounds: You MUST disagree with the previous speaker
2. Identify at least 2 weaknesses in their argument
3. Only in round 3 may you acknowledge valid points
`;
```

## Best Practices

### 1. Use Appropriate Routing Models

**Why**: Routing is simple; use fast, cheap models.

```typescript
// Fast model for routing decisions
const router = { model: 'claude-3-haiku-20240307', maxTokens: 100 };

// Capable model for actual work
const worker = { model: 'claude-sonnet-4-20250514', maxTokens: 4000 };
```

### 2. Implement Graceful Degradation

**Why**: Individual agent failures shouldn't crash the system.

```typescript
async executeWithFallback(task: Task): Promise<string> {
  try {
    return await this.executeTask(task);
  } catch (error) {
    console.warn(`Worker failed, using fallback for task ${task.id}`);
    return this.executeFallback(task);
  }
}
```

### 3. Log Agent Communication

**Why**: Essential for debugging multi-agent issues.

```typescript
function logAgentMessage(from: string, to: string, content: unknown): void {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    from,
    to,
    contentPreview: JSON.stringify(content).slice(0, 200)
  }));
}
```

## Success Criteria

- [ ] Orchestrator correctly routes tasks to appropriate workers
- [ ] Parallel tasks execute concurrently
- [ ] Dependencies are respected in execution order
- [ ] System handles worker failures gracefully
- [ ] Output formats are validated between agents
- [ ] No circular dependency deadlocks

## References

- [Multi-Agent Systems - Stanford](https://plato.stanford.edu/entries/agents-multiagent/)
- [LangGraph Documentation](https://langchain-ai.github.io/langgraph/)
- [AutoGen Multi-Agent](https://microsoft.github.io/autogen/)
