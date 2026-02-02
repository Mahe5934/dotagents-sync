/**
 * negotiationManager.ts
 * Agent-to-agent negotiation protocol implementation
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export interface AgentCard {
    id: string;
    name: string;
    version: string;
    endpoint: string;
    capabilities: Capability[];
    pricing?: PricingInfo;
    availability?: AvailabilityInfo;
}

export interface Capability {
    name: string;
    description: string;
    inputSchema: object;
    outputSchema?: object;
    averageLatency?: number;
    successRate?: number;
}

export interface PricingInfo {
    model: 'free' | 'per_request' | 'subscription';
    costPerRequest?: number;
    currency?: string;
}

export interface AvailabilityInfo {
    status: 'available' | 'busy' | 'offline';
    queueLength?: number;
    estimatedWait?: number;
}

export interface NegotiationRequest {
    requestId: string;
    requesterAgent: string;
    capability: string;
    params: Record<string, unknown>;
    constraints: NegotiationConstraints;
}

export interface NegotiationConstraints {
    maxLatency?: number;
    maxCost?: number;
    priority?: 'low' | 'normal' | 'high' | 'critical';
    deadline?: number;
}

export interface NegotiationOffer {
    agentId: string;
    estimatedLatency: number;
    cost: number;
    confidence: number;
    validUntil: number;
    terms?: string[];
}

export interface NegotiationResult {
    success: boolean;
    requestId: string;
    selectedAgent?: string;
    offer?: NegotiationOffer;
    reason?: string;
    alternatives?: NegotiationOffer[];
}

// ============================================================================
// Agent Registry
// ============================================================================

export class AgentRegistry {
    private agents: Map<string, AgentCard> = new Map();
    private capabilityIndex: Map<string, Set<string>> = new Map();

    /**
     * Register an agent
     */
    register(card: AgentCard): void {
        this.agents.set(card.id, card);

        for (const cap of card.capabilities) {
            if (!this.capabilityIndex.has(cap.name)) {
                this.capabilityIndex.set(cap.name, new Set());
            }
            this.capabilityIndex.get(cap.name)!.add(card.id);
        }

        console.log(`Registered agent: ${card.id} with ${card.capabilities.length} capabilities`);
    }

    /**
     * Unregister an agent
     */
    unregister(agentId: string): void {
        const card = this.agents.get(agentId);
        if (card) {
            for (const cap of card.capabilities) {
                this.capabilityIndex.get(cap.name)?.delete(agentId);
            }
            this.agents.delete(agentId);
        }
    }

    /**
     * Find agents with a specific capability
     */
    findByCapability(capability: string): AgentCard[] {
        const agentIds = this.capabilityIndex.get(capability) || new Set();
        return Array.from(agentIds)
            .map(id => this.agents.get(id))
            .filter((a): a is AgentCard => a !== undefined);
    }

    /**
     * Get agent by ID
     */
    get(agentId: string): AgentCard | undefined {
        return this.agents.get(agentId);
    }

    /**
     * Get all registered agents
     */
    getAll(): AgentCard[] {
        return Array.from(this.agents.values());
    }

    /**
     * Update agent availability
     */
    updateAvailability(agentId: string, availability: AvailabilityInfo): void {
        const card = this.agents.get(agentId);
        if (card) {
            card.availability = availability;
        }
    }
}

// ============================================================================
// Negotiation Manager
// ============================================================================

export class NegotiationManager {
    private registry: AgentRegistry;
    private pendingNegotiations: Map<string, NegotiationRequest> = new Map();
    private negotiationHistory: NegotiationResult[] = [];

    constructor(registry: AgentRegistry) {
        this.registry = registry;
    }

    /**
     * Initiate negotiation for a capability
     */
    async negotiate(request: NegotiationRequest): Promise<NegotiationResult> {
        this.pendingNegotiations.set(request.requestId, request);

        try {
            // Find capable agents
            const candidates = this.registry.findByCapability(request.capability);

            if (candidates.length === 0) {
                return this.createResult(request, false, 'No agents found with requested capability');
            }

            // Filter by constraints
            const viable = candidates.filter(agent =>
                this.meetsConstraints(agent, request.constraints)
            );

            if (viable.length === 0) {
                return this.createResult(request, false, 'No agents meet the specified constraints');
            }

            // Collect offers
            const offers = await this.collectOffers(viable, request);

            if (offers.length === 0) {
                return this.createResult(request, false, 'No agents accepted the negotiation');
            }

            // Select best offer
            const ranked = this.rankOffers(offers, request.constraints);
            const selected = ranked[0];

            const result: NegotiationResult = {
                success: true,
                requestId: request.requestId,
                selectedAgent: selected.agentId,
                offer: selected,
                alternatives: ranked.slice(1, 4)
            };

            this.negotiationHistory.push(result);
            return result;
        } finally {
            this.pendingNegotiations.delete(request.requestId);
        }
    }

    /**
     * Check if agent meets constraints
     */
    private meetsConstraints(agent: AgentCard, constraints: NegotiationConstraints): boolean {
        // Check availability
        if (agent.availability?.status === 'offline') {
            return false;
        }

        // Check cost
        if (constraints.maxCost !== undefined && agent.pricing?.costPerRequest) {
            if (agent.pricing.costPerRequest > constraints.maxCost) {
                return false;
            }
        }

        // Check latency (estimated from capability)
        if (constraints.maxLatency !== undefined) {
            const cap = agent.capabilities[0]; // Simplified
            if (cap?.averageLatency && cap.averageLatency > constraints.maxLatency) {
                return false;
            }
        }

        return true;
    }

    /**
     * Collect offers from viable agents
     */
    private async collectOffers(
        agents: AgentCard[],
        request: NegotiationRequest
    ): Promise<NegotiationOffer[]> {
        const offers: NegotiationOffer[] = [];

        for (const agent of agents) {
            // In real implementation, this would make actual requests to agents
            const offer = this.simulateOffer(agent, request);
            if (offer) {
                offers.push(offer);
            }
        }

        return offers;
    }

    /**
     * Simulate offer generation (for demo)
     */
    private simulateOffer(agent: AgentCard, request: NegotiationRequest): NegotiationOffer | null {
        const cap = agent.capabilities.find(c => c.name === request.capability);
        if (!cap) return null;

        // Simulate acceptance (90% chance)
        if (Math.random() > 0.9) return null;

        return {
            agentId: agent.id,
            estimatedLatency: cap.averageLatency || 1000 + Math.random() * 2000,
            cost: agent.pricing?.costPerRequest || 0,
            confidence: cap.successRate || 0.8 + Math.random() * 0.2,
            validUntil: Date.now() + 60000,
            terms: agent.pricing?.model === 'per_request'
                ? ['Payment required per request']
                : undefined
        };
    }

    /**
     * Rank offers by score
     */
    private rankOffers(
        offers: NegotiationOffer[],
        constraints: NegotiationConstraints
    ): NegotiationOffer[] {
        return offers
            .map(offer => ({
                offer,
                score: this.scoreOffer(offer, constraints)
            }))
            .sort((a, b) => b.score - a.score)
            .map(({ offer }) => offer);
    }

    /**
     * Score an offer (higher is better)
     */
    private scoreOffer(offer: NegotiationOffer, constraints: NegotiationConstraints): number {
        let score = 0;

        // Confidence (weight: 40%)
        score += offer.confidence * 40;

        // Latency (weight: 30%, lower is better)
        const maxLatency = constraints.maxLatency || 10000;
        const latencyScore = 1 - (offer.estimatedLatency / maxLatency);
        score += Math.max(0, latencyScore) * 30;

        // Cost (weight: 20%, lower is better)
        const maxCost = constraints.maxCost || 1;
        const costScore = 1 - (offer.cost / maxCost);
        score += Math.max(0, costScore) * 20;

        // Validity (weight: 10%)
        const validityRemaining = offer.validUntil - Date.now();
        const validityScore = Math.min(1, validityRemaining / 60000);
        score += validityScore * 10;

        return score;
    }

    private createResult(
        request: NegotiationRequest,
        success: boolean,
        reason?: string
    ): NegotiationResult {
        const result: NegotiationResult = {
            success,
            requestId: request.requestId,
            reason
        };
        this.negotiationHistory.push(result);
        return result;
    }

    /**
     * Get negotiation statistics
     */
    getStats(): {
        total: number;
        successful: number;
        failed: number;
        successRate: number;
    } {
        const successful = this.negotiationHistory.filter(r => r.success).length;
        const total = this.negotiationHistory.length;

        return {
            total,
            successful,
            failed: total - successful,
            successRate: total > 0 ? successful / total : 0
        };
    }
}

// ============================================================================
// Consensus Manager
// ============================================================================

export interface ConsensusRequest {
    topic: string;
    proposal: Record<string, unknown>;
    requiredVotes: number;
    timeout: number;
}

export interface Vote {
    agentId: string;
    decision: 'approve' | 'reject' | 'abstain';
    rationale?: string;
    confidence: number;
}

export interface ConsensusResult {
    reached: boolean;
    votes: Vote[];
    approvalCount: number;
    rejectionCount: number;
    reason: string;
}

export class ConsensusManager {
    private registry: AgentRegistry;

    constructor(registry: AgentRegistry) {
        this.registry = registry;
    }

    /**
     * Seek consensus from agents with a capability
     */
    async seekConsensus(
        request: ConsensusRequest,
        voterCapability: string
    ): Promise<ConsensusResult> {
        const voters = this.registry.findByCapability(voterCapability);

        if (voters.length < request.requiredVotes) {
            return {
                reached: false,
                votes: [],
                approvalCount: 0,
                rejectionCount: 0,
                reason: 'Not enough voting agents available'
            };
        }

        // Simulate voting
        const votes = this.simulateVotes(voters, request);

        const approvalCount = votes.filter(v => v.decision === 'approve').length;
        const rejectionCount = votes.filter(v => v.decision === 'reject').length;
        const reached = approvalCount >= request.requiredVotes;

        return {
            reached,
            votes,
            approvalCount,
            rejectionCount,
            reason: reached ? 'Consensus reached' : 'Insufficient approvals'
        };
    }

    private simulateVotes(voters: AgentCard[], request: ConsensusRequest): Vote[] {
        return voters.map(voter => ({
            agentId: voter.id,
            decision: Math.random() > 0.3 ? 'approve' : Math.random() > 0.5 ? 'reject' : 'abstain',
            confidence: 0.7 + Math.random() * 0.3,
            rationale: 'Simulated vote'
        }));
    }
}

export default { AgentRegistry, NegotiationManager, ConsensusManager };
