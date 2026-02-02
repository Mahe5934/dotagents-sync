/**
 * orchestrator.ts
 * Multi-agent orchestration patterns with hub-spoke and hierarchical strategies
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export interface Agent {
    id: string;
    name: string;
    capabilities: string[];
    status: 'idle' | 'busy' | 'offline';
    execute: (task: Task) => Promise<TaskResult>;
}

export interface Task {
    id: string;
    type: string;
    input: Record<string, unknown>;
    priority: 'low' | 'normal' | 'high' | 'critical';
    timeout?: number;
    retries?: number;
    dependencies?: string[];
}

export interface TaskResult {
    taskId: string;
    agentId: string;
    success: boolean;
    output?: unknown;
    error?: string;
    duration: number;
}

export interface OrchestratorConfig {
    strategy: 'hub-spoke' | 'hierarchical' | 'peer-to-peer';
    maxConcurrency: number;
    defaultTimeout: number;
    retryPolicy: {
        maxRetries: number;
        backoffMultiplier: number;
    };
}

// ============================================================================
// Base Orchestrator
// ============================================================================

export abstract class BaseOrchestrator {
    protected agents: Map<string, Agent> = new Map();
    protected taskQueue: Task[] = [];
    protected runningTasks: Map<string, { task: Task; agentId: string }> = new Map();
    protected config: OrchestratorConfig;

    constructor(config: Partial<OrchestratorConfig> = {}) {
        this.config = {
            strategy: 'hub-spoke',
            maxConcurrency: 5,
            defaultTimeout: 30000,
            retryPolicy: {
                maxRetries: 3,
                backoffMultiplier: 2
            },
            ...config
        };
    }

    /**
     * Register an agent
     */
    registerAgent(agent: Agent): void {
        this.agents.set(agent.id, agent);
        console.log(`Agent registered: ${agent.id} with capabilities: ${agent.capabilities.join(', ')}`);
    }

    /**
     * Unregister an agent
     */
    unregisterAgent(agentId: string): void {
        this.agents.delete(agentId);
    }

    /**
     * Submit a task for execution
     */
    async submitTask(task: Task): Promise<TaskResult> {
        // Find suitable agent
        const agent = this.selectAgent(task);
        if (!agent) {
            return {
                taskId: task.id,
                agentId: 'none',
                success: false,
                error: `No suitable agent found for task type: ${task.type}`,
                duration: 0
            };
        }

        return this.executeWithAgent(agent, task);
    }

    /**
     * Submit multiple tasks
     */
    async submitBatch(tasks: Task[]): Promise<TaskResult[]> {
        // Sort by priority
        const sorted = [...tasks].sort((a, b) => {
            const priorityOrder = { critical: 0, high: 1, normal: 2, low: 3 };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        });

        // Execute with concurrency limit
        const results: TaskResult[] = [];
        const executing: Promise<void>[] = [];

        for (const task of sorted) {
            const promise = this.submitTask(task).then(result => {
                results.push(result);
            });

            executing.push(promise);

            if (executing.length >= this.config.maxConcurrency) {
                await Promise.race(executing);
                // Remove completed promises
                const completed = executing.filter(p => {
                    try {
                        Promise.race([p, Promise.resolve()]);
                        return false;
                    } catch {
                        return true;
                    }
                });
                executing.length = 0;
                executing.push(...completed);
            }
        }

        await Promise.all(executing);
        return results;
    }

    /**
     * Get orchestrator statistics
     */
    getStats(): OrchestratorStats {
        const agentStats: Record<string, { status: string; taskCount: number }> = {};

        for (const [id, agent] of this.agents) {
            const taskCount = Array.from(this.runningTasks.values())
                .filter(t => t.agentId === id).length;
            agentStats[id] = { status: agent.status, taskCount };
        }

        return {
            totalAgents: this.agents.size,
            idleAgents: Array.from(this.agents.values()).filter(a => a.status === 'idle').length,
            runningTasks: this.runningTasks.size,
            queuedTasks: this.taskQueue.length,
            agents: agentStats
        };
    }

    /**
     * Select an agent for a task
     */
    protected abstract selectAgent(task: Task): Agent | undefined;

    /**
     * Execute task with retry logic
     */
    protected async executeWithAgent(agent: Agent, task: Task): Promise<TaskResult> {
        const startTime = Date.now();
        let lastError: string | undefined;
        const maxRetries = task.retries ?? this.config.retryPolicy.maxRetries;

        for (let attempt = 0; attempt <= maxRetries; attempt++) {
            try {
                agent.status = 'busy';
                this.runningTasks.set(task.id, { task, agentId: agent.id });

                const timeout = task.timeout ?? this.config.defaultTimeout;
                const result = await this.withTimeout(agent.execute(task), timeout);

                agent.status = 'idle';
                this.runningTasks.delete(task.id);

                return {
                    ...result,
                    duration: Date.now() - startTime
                };
            } catch (error) {
                lastError = error instanceof Error ? error.message : String(error);

                if (attempt < maxRetries) {
                    const delay = 1000 * Math.pow(this.config.retryPolicy.backoffMultiplier, attempt);
                    await new Promise(r => setTimeout(r, delay));
                }
            }
        }

        agent.status = 'idle';
        this.runningTasks.delete(task.id);

        return {
            taskId: task.id,
            agentId: agent.id,
            success: false,
            error: lastError,
            duration: Date.now() - startTime
        };
    }

    protected async withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
        const timeout = new Promise<never>((_, reject) => {
            setTimeout(() => reject(new Error('Task timeout')), ms);
        });
        return Promise.race([promise, timeout]);
    }
}

// ============================================================================
// Hub-Spoke Orchestrator
// ============================================================================

export class HubSpokeOrchestrator extends BaseOrchestrator {
    constructor(config?: Partial<OrchestratorConfig>) {
        super({ ...config, strategy: 'hub-spoke' });
    }

    protected selectAgent(task: Task): Agent | undefined {
        // Find idle agent with matching capability
        for (const agent of this.agents.values()) {
            if (agent.status === 'idle' && agent.capabilities.includes(task.type)) {
                return agent;
            }
        }

        // Fall back to any agent with capability (even if busy)
        for (const agent of this.agents.values()) {
            if (agent.capabilities.includes(task.type) && agent.status !== 'offline') {
                return agent;
            }
        }

        return undefined;
    }
}

// ============================================================================
// Hierarchical Orchestrator
// ============================================================================

export class HierarchicalOrchestrator extends BaseOrchestrator {
    private supervisors: Map<string, string[]> = new Map(); // supervisor -> worker[]

    constructor(config?: Partial<OrchestratorConfig>) {
        super({ ...config, strategy: 'hierarchical' });
    }

    /**
     * Set supervisor-worker relationship
     */
    setSupervisor(supervisorId: string, workerIds: string[]): void {
        this.supervisors.set(supervisorId, workerIds);
    }

    /**
     * Delegate task through hierarchy
     */
    async delegateTask(supervisorId: string, task: Task): Promise<TaskResult> {
        const supervisor = this.agents.get(supervisorId);
        if (!supervisor) {
            return {
                taskId: task.id,
                agentId: supervisorId,
                success: false,
                error: 'Supervisor not found',
                duration: 0
            };
        }

        // Get workers under this supervisor
        const workerIds = this.supervisors.get(supervisorId) || [];
        const workers = workerIds
            .map(id => this.agents.get(id))
            .filter((a): a is Agent => a !== undefined);

        // Find capable worker
        const worker = workers.find(w =>
            w.status === 'idle' && w.capabilities.includes(task.type)
        );

        if (worker) {
            return this.executeWithAgent(worker, task);
        }

        // Supervisor handles if no worker available
        if (supervisor.capabilities.includes(task.type)) {
            return this.executeWithAgent(supervisor, task);
        }

        return {
            taskId: task.id,
            agentId: supervisorId,
            success: false,
            error: 'No capable agent in hierarchy',
            duration: 0
        };
    }

    protected selectAgent(task: Task): Agent | undefined {
        // Find any worker first
        for (const workerIds of this.supervisors.values()) {
            for (const workerId of workerIds) {
                const worker = this.agents.get(workerId);
                if (worker?.status === 'idle' && worker.capabilities.includes(task.type)) {
                    return worker;
                }
            }
        }

        // Fall back to supervisors
        for (const supervisorId of this.supervisors.keys()) {
            const supervisor = this.agents.get(supervisorId);
            if (supervisor?.status === 'idle' && supervisor.capabilities.includes(task.type)) {
                return supervisor;
            }
        }

        return undefined;
    }
}

// ============================================================================
// Types
// ============================================================================

export interface OrchestratorStats {
    totalAgents: number;
    idleAgents: number;
    runningTasks: number;
    queuedTasks: number;
    agents: Record<string, { status: string; taskCount: number }>;
}

// ============================================================================
// Factory
// ============================================================================

export function createOrchestrator(
    strategy: 'hub-spoke' | 'hierarchical',
    config?: Partial<OrchestratorConfig>
): BaseOrchestrator {
    switch (strategy) {
        case 'hub-spoke':
            return new HubSpokeOrchestrator(config);
        case 'hierarchical':
            return new HierarchicalOrchestrator(config);
        default:
            return new HubSpokeOrchestrator(config);
    }
}

export default { HubSpokeOrchestrator, HierarchicalOrchestrator, createOrchestrator };
