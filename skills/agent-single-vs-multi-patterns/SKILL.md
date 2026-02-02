---
name: agent-single-vs-multi-patterns
description: Design patterns for single-agent vs multi-agent AI systems. Covers when to use autonomous agents, orchestrated multi-agent workflows, and hybrid approaches. Use when architecting AI applications, choosing between simple LLM chains and complex agent networks, or scaling agent capabilities.
license: Apache-2.0
compatibility: Designed for Claude Code and similar AI coding assistants. Requires understanding of LLM APIs and agent frameworks.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: meta
  runtime: multi
  platform: multi
  tags: [ai-agent, architecture, multi-agent, single-agent, orchestration, llm]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Agent Architecture Patterns: Single vs Multi-Agent

## When to use this skill

Use this skill when designing AI agent systems and deciding between single-agent or multi-agent architectures for your application.

**Primary Use Cases:**
- Architecting new AI-powered applications with agent capabilities
- Evaluating whether to decompose a complex agent into multiple specialized agents
- Designing agent coordination and communication patterns
- Scaling existing single-agent systems to handle more complex workflows
- Building autonomous systems that require task decomposition

**Trigger Keywords:**
single agent, multi-agent, agent architecture, agent orchestration, agent coordination, autonomous agents, agent swarm, agent network, AI agents, LLM agents, agent design patterns, agent decomposition, agent collaboration

**Applicable Situations:**
- **New Project Architecture**: Deciding initial agent topology for a greenfield project
- **Complexity Scaling**: Current single agent hitting capability or context limits
- **Task Specialization**: Need for domain-specific expertise across different subtasks
- **Parallel Processing**: Tasks can be executed concurrently by multiple agents
- **Quality Improvement**: Complex reasoning benefits from debate or verification patterns
- **Cost Optimization**: Routing simpler tasks to cheaper/faster models

**Related Skills:**
- `agent-orchestration-strategies` - Patterns for coordinating multiple agents
- `agent-memory-vector-stores` - Shared memory across agents
- `llm-context-window-management` - Managing context in agent systems
- `agent-protocol-selection` - Choosing communication protocols

**When NOT to use:**
- Simple LLM chat applications without autonomous capabilities
- Single-turn question-answering systems
- When latency requirements prevent multi-agent coordination overhead
- Projects with strict cost constraints (multi-agent increases API calls)

## Prerequisites

### Required Knowledge
- Understanding of LLM prompting and API interactions
- Familiarity with async programming patterns
- Basic distributed systems concepts

### Recommended Tools
- TypeScript/JavaScript runtime (Node.js 18+ or Bun 1.0+)
- LLM API access (OpenAI, Anthropic, or similar)
- Optional: LangChain, LlamaIndex, or custom agent framework

### Environment Requirements
- Runtime: Node.js 18+ or Bun 1.0+
- Memory: 512MB+ RAM (varies with agent complexity)
- Network: Internet access for LLM API calls

## Instructions

### Step 1: Evaluate Task Complexity

Analyze your use case to determine the appropriate architecture.

**Single-Agent Indicators:**
```typescript
// singleAgentEvaluation.ts
interface TaskAnalysis {
  contextFitsWindow: boolean;      // Task context < model limit
  linearWorkflow: boolean;         // Sequential steps without branching
  singleDomainExpertise: boolean;  // One knowledge domain required
  lowLatencyRequired: boolean;     // Response time < 2 seconds
  simpleTool usage: boolean;       // < 5 tools needed
}

function shouldUseSingleAgent(analysis: TaskAnalysis): boolean {
  const singleAgentScore = [
    analysis.contextFitsWindow,
    analysis.linearWorkflow,
    analysis.singleDomainExpertise,
    analysis.lowLatencyRequired,
    analysis.simpleToolUsage
  ].filter(Boolean).length;
  
  return singleAgentScore >= 4; // 4+ indicators = single agent
}
```

**Multi-Agent Indicators:**
```typescript
interface MultiAgentIndicators {
  taskDecomposable: boolean;       // Can split into subtasks
  parallelizable: boolean;         // Subtasks can run concurrently
  requiresSpecialization: boolean; // Different expertise needed
  benefitsFromDebate: boolean;     // Multiple perspectives improve output
  longRunningProcess: boolean;     // Minutes to hours execution time
}

function shouldUseMultiAgent(indicators: MultiAgentIndicators): boolean {
  return indicators.taskDecomposable && 
         (indicators.parallelizable || indicators.requiresSpecialization);
}
```

**Expected Output:**
```
Task Analysis Result:
- Context fits window: true
- Linear workflow: false
- Single domain: false
- Low latency required: false
- Simple tool usage: false

Recommendation: MULTI-AGENT ARCHITECTURE
Reason: Task requires multiple domains and non-linear workflow
```

### Step 2: Design Single-Agent Architecture

For simpler use cases, implement a single autonomous agent.

```typescript
// singleAgent.ts
import Anthropic from '@anthropic-ai/sdk';

interface Tool {
  name: string;
  description: string;
  execute: (params: Record<string, unknown>) => Promise<string>;
}

interface AgentConfig {
  systemPrompt: string;
  tools: Tool[];
  maxIterations: number;
  model: string;
}

class SingleAgent {
  private client: Anthropic;
  private config: AgentConfig;
  private conversationHistory: Anthropic.MessageParam[] = [];

  constructor(config: AgentConfig) {
    this.client = new Anthropic();
    this.config = config;
  }

  async run(userTask: string): Promise<string> {
    this.conversationHistory.push({
      role: 'user',
      content: userTask
    });

    for (let i = 0; i < this.config.maxIterations; i++) {
      const response = await this.client.messages.create({
        model: this.config.model,
        max_tokens: 4096,
        system: this.config.systemPrompt,
        tools: this.config.tools.map(t => ({
          name: t.name,
          description: t.description,
          input_schema: { type: 'object', properties: {} }
        })),
        messages: this.conversationHistory
      });

      // Check if agent wants to use a tool
      const toolUse = response.content.find(
        block => block.type === 'tool_use'
      );

      if (toolUse && toolUse.type === 'tool_use') {
        const tool = this.config.tools.find(t => t.name === toolUse.name);
        if (tool) {
          const result = await tool.execute(toolUse.input as Record<string, unknown>);
          this.conversationHistory.push({
            role: 'assistant',
            content: response.content
          });
          this.conversationHistory.push({
            role: 'user',
            content: [{
              type: 'tool_result',
              tool_use_id: toolUse.id,
              content: result
            }]
          });
          continue;
        }
      }

      // Agent completed task
      const textBlock = response.content.find(block => block.type === 'text');
      return textBlock?.type === 'text' ? textBlock.text : '';
    }

    return 'Max iterations reached';
  }
}

// Usage
const agent = new SingleAgent({
  systemPrompt: 'You are a helpful coding assistant.',
  tools: [
    {
      name: 'read_file',
      description: 'Read contents of a file',
      execute: async (params) => `File contents: ${params.path}`
    }
  ],
  maxIterations: 10,
  model: 'claude-sonnet-4-20250514'
});
```

### Step 3: Design Multi-Agent Architecture

For complex use cases, implement specialized agents with coordination.

```typescript
// multiAgent.ts
interface AgentRole {
  name: string;
  systemPrompt: string;
  capabilities: string[];
}

interface Task {
  id: string;
  description: string;
  assignedAgent: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  result?: string;
  dependencies: string[];
}

class Orchestrator {
  private agents: Map<string, SingleAgent> = new Map();
  private taskQueue: Task[] = [];

  registerAgent(role: AgentRole): void {
    const agent = new SingleAgent({
      systemPrompt: role.systemPrompt,
      tools: [],
      maxIterations: 5,
      model: 'claude-sonnet-4-20250514'
    });
    this.agents.set(role.name, agent);
  }

  async decomposeTasks(goal: string): Promise<Task[]> {
    // Use a planning agent to break down the goal
    const plannerAgent = this.agents.get('planner');
    if (!plannerAgent) throw new Error('Planner agent not registered');

    const plan = await plannerAgent.run(
      `Break down this goal into subtasks with dependencies: ${goal}`
    );
    
    // Parse plan into tasks (simplified)
    return this.parsePlan(plan);
  }

  async execute(goal: string): Promise<string> {
    const tasks = await this.decomposeTasks(goal);
    const results: Map<string, string> = new Map();

    while (tasks.some(t => t.status === 'pending')) {
      // Find tasks ready to execute (dependencies met)
      const readyTasks = tasks.filter(t => 
        t.status === 'pending' &&
        t.dependencies.every(dep => results.has(dep))
      );

      // Execute ready tasks in parallel
      await Promise.all(readyTasks.map(async (task) => {
        task.status = 'in_progress';
        const agent = this.agents.get(task.assignedAgent);
        
        if (agent) {
          const context = task.dependencies
            .map(dep => `${dep}: ${results.get(dep)}`)
            .join('\n');
          
          task.result = await agent.run(
            `${task.description}\n\nContext from previous tasks:\n${context}`
          );
          task.status = 'completed';
          results.set(task.id, task.result);
        }
      }));
    }

    return Array.from(results.values()).join('\n\n');
  }

  private parsePlan(plan: string): Task[] {
    // Implementation depends on plan format
    return [];
  }
}

// Usage
const orchestrator = new Orchestrator();

orchestrator.registerAgent({
  name: 'planner',
  systemPrompt: 'You decompose complex goals into subtasks.',
  capabilities: ['planning', 'task-decomposition']
});

orchestrator.registerAgent({
  name: 'coder',
  systemPrompt: 'You write production-quality TypeScript code.',
  capabilities: ['coding', 'debugging']
});

orchestrator.registerAgent({
  name: 'reviewer',
  systemPrompt: 'You review code for bugs and improvements.',
  capabilities: ['code-review', 'security-audit']
});
```

### Step 4: Implement Agent Communication Patterns

Choose appropriate communication patterns for your multi-agent system.

```typescript
// agentCommunication.ts

// Pattern 1: Hub-and-Spoke (Orchestrator-based)
interface OrchestratorMessage {
  from: 'orchestrator';
  to: string;
  type: 'task' | 'query' | 'result_request';
  payload: unknown;
}

// Pattern 2: Peer-to-Peer (Direct agent communication)
interface PeerMessage {
  from: string;
  to: string;
  type: 'request' | 'response' | 'broadcast';
  payload: unknown;
  correlationId: string;
}

// Pattern 3: Blackboard (Shared memory)
interface Blackboard {
  write(key: string, value: unknown, author: string): void;
  read(key: string): unknown;
  subscribe(pattern: string, callback: (key: string, value: unknown) => void): void;
}

class BlackboardImpl implements Blackboard {
  private data: Map<string, { value: unknown; author: string }> = new Map();
  private subscribers: Map<string, ((key: string, value: unknown) => void)[]> = new Map();

  write(key: string, value: unknown, author: string): void {
    this.data.set(key, { value, author });
    this.notifySubscribers(key, value);
  }

  read(key: string): unknown {
    return this.data.get(key)?.value;
  }

  subscribe(pattern: string, callback: (key: string, value: unknown) => void): void {
    const existing = this.subscribers.get(pattern) || [];
    this.subscribers.set(pattern, [...existing, callback]);
  }

  private notifySubscribers(key: string, value: unknown): void {
    for (const [pattern, callbacks] of this.subscribers) {
      if (key.startsWith(pattern.replace('*', ''))) {
        callbacks.forEach(cb => cb(key, value));
      }
    }
  }
}
```

## Examples

### Example 1: Single Agent for Code Review

**Scenario**: Automated code review for pull requests.

```typescript
// codeReviewAgent.ts
const codeReviewAgent = new SingleAgent({
  systemPrompt: `You are an expert code reviewer. Analyze code for:
- Security vulnerabilities
- Performance issues
- Code style violations
- Logic errors
- Missing error handling

Provide specific, actionable feedback with line numbers.`,
  tools: [
    {
      name: 'get_file_diff',
      description: 'Get the diff for a specific file in the PR',
      execute: async (params) => {
        // Fetch diff from GitHub API
        return `+ function validateInput(input) {\n+   return input.length > 0;\n+ }`;
      }
    },
    {
      name: 'add_review_comment',
      description: 'Add a review comment to a specific line',
      execute: async (params) => {
        console.log(`Comment on line ${params.line}: ${params.comment}`);
        return 'Comment added';
      }
    }
  ],
  maxIterations: 15,
  model: 'claude-sonnet-4-20250514'
});

const review = await codeReviewAgent.run(
  'Review PR #123 for security and performance issues'
);
```

**Expected Output:**
```
Code Review for PR #123:

SECURITY ISSUES:
1. Line 15: Input validation is insufficient. The function only checks 
   length but doesn't sanitize for XSS or SQL injection.
   Recommendation: Use a validation library like zod.

PERFORMANCE:
1. Line 42: N+1 query pattern detected in the loop.
   Recommendation: Batch the database queries.

Overall: 2 issues found, 1 critical.
```

### Example 2: Multi-Agent Software Development Team

**Scenario**: Building a feature with planning, coding, and review agents.

```typescript
// devTeam.ts
const devTeam = new Orchestrator();

devTeam.registerAgent({
  name: 'architect',
  systemPrompt: `You are a software architect. Given a feature request:
1. Break it into implementable tasks
2. Define interfaces and contracts
3. Identify dependencies between tasks
Output a structured plan in JSON format.`,
  capabilities: ['architecture', 'planning']
});

devTeam.registerAgent({
  name: 'developer',
  systemPrompt: `You are a senior TypeScript developer. Given a task:
1. Write clean, typed, production-ready code
2. Include error handling
3. Add JSDoc comments
4. Follow the provided interfaces exactly`,
  capabilities: ['coding', 'typescript']
});

devTeam.registerAgent({
  name: 'tester',
  systemPrompt: `You are a QA engineer. Given code:
1. Write comprehensive unit tests using Vitest
2. Cover edge cases
3. Test error scenarios
4. Ensure 80%+ coverage`,
  capabilities: ['testing', 'vitest']
});

devTeam.registerAgent({
  name: 'reviewer',
  systemPrompt: `You review code and tests. Check for:
1. Adherence to requirements
2. Code quality and best practices
3. Test coverage completeness
4. Security considerations
Approve or request changes with specific feedback.`,
  capabilities: ['review', 'quality']
});

// Execute a feature
const result = await devTeam.execute(
  'Build a user authentication system with email/password and OAuth support'
);
```

**Expected Output:**
```
=== ARCHITECT OUTPUT ===
{
  "tasks": [
    {"id": "t1", "name": "Define auth interfaces", "agent": "architect"},
    {"id": "t2", "name": "Implement password auth", "agent": "developer", "deps": ["t1"]},
    {"id": "t3", "name": "Implement OAuth flow", "agent": "developer", "deps": ["t1"]},
    {"id": "t4", "name": "Write auth tests", "agent": "tester", "deps": ["t2", "t3"]},
    {"id": "t5", "name": "Security review", "agent": "reviewer", "deps": ["t4"]}
  ]
}

=== DEVELOPER OUTPUT (t2) ===
// authService.ts
export class AuthService implements IAuthService {
  async loginWithPassword(email: string, password: string): Promise<AuthResult> {
    // Implementation...
  }
}

=== REVIEWER OUTPUT ===
APPROVED with suggestions:
1. Add rate limiting to login endpoint
2. Consider adding password strength validation
```

## Edge Cases

### Case 1: Context Window Overflow in Single Agent

**Scenario**: Agent accumulates too much context during a long task.

**Symptoms:**
- API errors about context length
- Agent losing track of earlier instructions
- Degraded response quality

**Handling Strategy:**
```typescript
class ContextManagedAgent extends SingleAgent {
  private maxContextTokens = 100000;

  private summarizeHistory(): void {
    if (this.estimateTokens() > this.maxContextTokens * 0.8) {
      // Summarize older messages
      const summary = this.generateSummary(this.conversationHistory.slice(0, -5));
      this.conversationHistory = [
        { role: 'user', content: `Previous context summary: ${summary}` },
        ...this.conversationHistory.slice(-5)
      ];
    }
  }

  private estimateTokens(): number {
    return JSON.stringify(this.conversationHistory).length / 4;
  }
}
```

**Prevention:**
- Set explicit context limits
- Implement rolling summarization
- Use external memory for long-term storage

### Case 2: Multi-Agent Deadlock

**Scenario**: Agents waiting on each other's outputs indefinitely.

**Symptoms:**
- Tasks stuck in 'pending' state
- Circular dependency detected
- System hangs without progress

**Handling Strategy:**
```typescript
class DeadlockDetector {
  detectCycle(tasks: Task[]): string[] | null {
    const graph = new Map<string, string[]>();
    
    for (const task of tasks) {
      graph.set(task.id, task.dependencies);
    }
    
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    
    for (const task of tasks) {
      const cycle = this.dfs(task.id, graph, visited, recursionStack, []);
      if (cycle) return cycle;
    }
    
    return null;
  }

  private dfs(
    node: string,
    graph: Map<string, string[]>,
    visited: Set<string>,
    stack: Set<string>,
    path: string[]
  ): string[] | null {
    visited.add(node);
    stack.add(node);
    path.push(node);

    for (const dep of graph.get(node) || []) {
      if (!visited.has(dep)) {
        const cycle = this.dfs(dep, graph, visited, stack, path);
        if (cycle) return cycle;
      } else if (stack.has(dep)) {
        return [...path, dep];
      }
    }

    stack.delete(node);
    path.pop();
    return null;
  }
}
```

## Troubleshooting

### Issue 1: Agent Gets Stuck in Tool-Use Loop

**Symptom:**
Agent repeatedly calls the same tool without making progress.

**Possible Causes:**
1. Tool returning ambiguous results
2. System prompt not clear about stopping conditions
3. Task requires information the tools cannot provide

**Solution:**
```typescript
class LoopDetector {
  private toolHistory: string[] = [];
  private maxRepeats = 3;

  recordToolUse(toolName: string): boolean {
    this.toolHistory.push(toolName);
    
    // Check for repeated pattern
    const recent = this.toolHistory.slice(-this.maxRepeats);
    if (recent.length === this.maxRepeats && 
        recent.every(t => t === toolName)) {
      return true; // Loop detected
    }
    return false;
  }
}

// In agent execution
if (loopDetector.recordToolUse(toolUse.name)) {
  // Force agent to explain or try different approach
  conversationHistory.push({
    role: 'user',
    content: 'You seem to be repeating the same action. Please explain what you are trying to achieve and try a different approach.'
  });
}
```

### Issue 2: Multi-Agent Coordination Latency

**Symptom:**
Multi-agent tasks take much longer than expected.

**Possible Causes:**
1. Sequential execution of parallelizable tasks
2. Excessive communication overhead
3. Agents waiting on slow model responses

**Solution:**
```typescript
// Parallelize independent tasks
async function executeParallel(tasks: Task[], agents: Map<string, SingleAgent>) {
  const independentGroups = groupByDependencyLevel(tasks);
  
  for (const group of independentGroups) {
    // Execute all tasks in this group concurrently
    await Promise.all(group.map(task => 
      agents.get(task.assignedAgent)?.run(task.description)
    ));
  }
}

// Use faster models for simple coordination
const coordinatorConfig = {
  model: 'claude-3-haiku-20240307', // Fast model for routing
  maxTokens: 500
};
```

### Issue 3: Inconsistent Agent Outputs

**Symptom:**
Agents produce different output formats, breaking downstream processing.

**Solution:**
```typescript
// Define strict output schemas
import { z } from 'zod';

const TaskResultSchema = z.object({
  status: z.enum(['success', 'failure', 'partial']),
  output: z.string(),
  artifacts: z.array(z.object({
    name: z.string(),
    type: z.string(),
    content: z.string()
  })).optional(),
  nextSteps: z.array(z.string()).optional()
});

// Validate agent outputs
function validateAgentOutput(output: string): z.infer<typeof TaskResultSchema> {
  const parsed = JSON.parse(output);
  return TaskResultSchema.parse(parsed);
}
```

## Best Practices

### 1. Start Simple, Scale Up

**Why**: Over-engineering with multi-agent systems adds complexity without guaranteed benefit.

**How:**
```typescript
// Start with single agent
const v1 = new SingleAgent({ /* config */ });

// Monitor performance and limitations
const metrics = {
  successRate: 0.85,
  avgLatency: 2500,
  contextOverflows: 5,
  taskComplexityScore: 7.5
};

// Upgrade to multi-agent only when metrics justify
if (metrics.contextOverflows > 10 || metrics.taskComplexityScore > 8) {
  // Migrate to multi-agent architecture
}
```

**Anti-pattern:**
```typescript
// DON'T: Start with 10 agents for a simple task
const overEngineered = new Orchestrator();
overEngineered.registerAgent({ name: 'planner' });
overEngineered.registerAgent({ name: 'validator' });
overEngineered.registerAgent({ name: 'executor' });
// ... 7 more agents for a code formatting task
```

### 2. Define Clear Agent Boundaries

**Why**: Overlapping responsibilities cause conflicts and redundant work.

**How:**
```typescript
// GOOD: Clear, non-overlapping responsibilities
const agentRoles = {
  architect: ['system design', 'interface definition', 'dependency planning'],
  developer: ['implementation', 'unit tests', 'documentation'],
  reviewer: ['code review', 'security audit', 'approval']
};

// Validate no overlap
function validateRoles(roles: Record<string, string[]>): void {
  const allCapabilities = Object.values(roles).flat();
  const unique = new Set(allCapabilities);
  if (allCapabilities.length !== unique.size) {
    throw new Error('Overlapping agent responsibilities detected');
  }
}
```

### 3. Implement Graceful Degradation

**Why**: Agent failures should not crash the entire system.

**How:**
```typescript
class ResilientOrchestrator extends Orchestrator {
  async executeWithFallback(goal: string): Promise<string> {
    try {
      return await this.execute(goal);
    } catch (error) {
      // Fall back to single powerful agent
      console.warn('Multi-agent failed, falling back to single agent');
      const fallbackAgent = new SingleAgent({
        systemPrompt: 'You are a generalist AI assistant.',
        tools: [],
        maxIterations: 20,
        model: 'claude-sonnet-4-20250514'
      });
      return fallbackAgent.run(goal);
    }
  }
}
```

## Success Criteria

**Functional Requirements:**
- [ ] Agent successfully completes assigned tasks
- [ ] Multi-agent coordination executes tasks in correct dependency order
- [ ] Agents communicate effectively via chosen pattern
- [ ] System handles context overflow gracefully

**Non-Functional Requirements:**
- [ ] Single agent response time < 30 seconds for typical tasks
- [ ] Multi-agent overhead < 2x single agent for parallelizable work
- [ ] Error rate < 5% for well-defined tasks
- [ ] Memory usage stable over long-running sessions

**Code Quality:**
- [ ] Type-safe agent interfaces
- [ ] Comprehensive error handling
- [ ] Logging for debugging and monitoring
- [ ] Unit tests for orchestration logic

**Validation Commands:**
```bash
# Run agent tests
npm run test:agents

# Check type safety
npx tsc --noEmit

# Benchmark single vs multi-agent
npm run benchmark:agents
```

## References

### Official Documentation
- [Anthropic Claude API](https://docs.anthropic.com/claude/reference/getting-started-with-the-api)
- [OpenAI Assistants API](https://platform.openai.com/docs/assistants/overview)
- [LangChain Multi-Agent](https://python.langchain.com/docs/modules/agents/)

### Additional Reading
- [Building Effective Agents - Anthropic](https://www.anthropic.com/research/building-effective-agents)
- [Multi-Agent Systems Research](https://arxiv.org/abs/2308.08155)

### Related Skills
- [agent-orchestration-strategies](../agent-orchestration-strategies/SKILL.md)
- [agent-memory-vector-stores](../agent-memory-vector-stores/SKILL.md)
- [llm-context-window-management](../llm-context-window-management/SKILL.md)
