/**
 * performanceMonitor.ts
 * Node.js performance monitoring utilities
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

import { monitorEventLoopDelay, PerformanceObserver, performance } from 'perf_hooks';

// ============================================================================
// Types
// ============================================================================

export interface PerformanceMetrics {
    eventLoop: EventLoopMetrics;
    memory: MemoryMetrics;
    cpu: CpuMetrics;
    uptime: number;
}

export interface EventLoopMetrics {
    min: number;
    max: number;
    mean: number;
    p50: number;
    p99: number;
}

export interface MemoryMetrics {
    heapUsed: number;
    heapTotal: number;
    external: number;
    rss: number;
    arrayBuffers: number;
}

export interface CpuMetrics {
    user: number;
    system: number;
}

// ============================================================================
// Event Loop Monitor
// ============================================================================

export class EventLoopMonitor {
    private histogram = monitorEventLoopDelay({ resolution: 20 });
    private enabled = false;

    enable(): void {
        if (!this.enabled) {
            this.histogram.enable();
            this.enabled = true;
        }
    }

    disable(): void {
        if (this.enabled) {
            this.histogram.disable();
            this.enabled = false;
        }
    }

    getMetrics(): EventLoopMetrics {
        return {
            min: this.histogram.min / 1e6,
            max: this.histogram.max / 1e6,
            mean: this.histogram.mean / 1e6,
            p50: this.histogram.percentile(50) / 1e6,
            p99: this.histogram.percentile(99) / 1e6
        };
    }

    reset(): void {
        this.histogram.reset();
    }
}

// ============================================================================
// Memory Monitor
// ============================================================================

export function getMemoryMetrics(): MemoryMetrics {
    const usage = process.memoryUsage();
    return {
        heapUsed: usage.heapUsed,
        heapTotal: usage.heapTotal,
        external: usage.external,
        rss: usage.rss,
        arrayBuffers: usage.arrayBuffers
    };
}

export function formatMemory(bytes: number): string {
    const mb = bytes / 1024 / 1024;
    return `${mb.toFixed(2)}MB`;
}

// ============================================================================
// CPU Monitor
// ============================================================================

let lastCpuUsage = process.cpuUsage();
let lastTime = Date.now();

export function getCpuMetrics(): CpuMetrics {
    const currentUsage = process.cpuUsage(lastCpuUsage);
    const currentTime = Date.now();
    const elapsed = (currentTime - lastTime) * 1000; // microseconds

    const user = (currentUsage.user / elapsed) * 100;
    const system = (currentUsage.system / elapsed) * 100;

    lastCpuUsage = process.cpuUsage();
    lastTime = currentTime;

    return { user, system };
}

// ============================================================================
// Performance Monitor
// ============================================================================

export class PerformanceMonitor {
    private eventLoopMonitor = new EventLoopMonitor();
    private intervalId: NodeJS.Timeout | null = null;
    private history: PerformanceMetrics[] = [];
    private maxHistory = 100;
    private listeners: Set<(metrics: PerformanceMetrics) => void> = new Set();

    start(intervalMs = 5000): void {
        this.eventLoopMonitor.enable();

        this.intervalId = setInterval(() => {
            const metrics = this.collect();
            this.history.push(metrics);

            if (this.history.length > this.maxHistory) {
                this.history.shift();
            }

            for (const listener of this.listeners) {
                listener(metrics);
            }
        }, intervalMs);
    }

    stop(): void {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.eventLoopMonitor.disable();
    }

    collect(): PerformanceMetrics {
        const metrics: PerformanceMetrics = {
            eventLoop: this.eventLoopMonitor.getMetrics(),
            memory: getMemoryMetrics(),
            cpu: getCpuMetrics(),
            uptime: process.uptime()
        };

        this.eventLoopMonitor.reset();
        return metrics;
    }

    onMetrics(listener: (metrics: PerformanceMetrics) => void): void {
        this.listeners.add(listener);
    }

    offMetrics(listener: (metrics: PerformanceMetrics) => void): void {
        this.listeners.delete(listener);
    }

    getHistory(): PerformanceMetrics[] {
        return [...this.history];
    }

    getSummary(): {
        eventLoop: { avgP99: number; maxP99: number };
        memory: { avgHeap: number; maxHeap: number };
    } {
        if (this.history.length === 0) {
            return {
                eventLoop: { avgP99: 0, maxP99: 0 },
                memory: { avgHeap: 0, maxHeap: 0 }
            };
        }

        const eventLoopP99s = this.history.map(m => m.eventLoop.p99);
        const heapUsed = this.history.map(m => m.memory.heapUsed);

        return {
            eventLoop: {
                avgP99: eventLoopP99s.reduce((a, b) => a + b, 0) / eventLoopP99s.length,
                maxP99: Math.max(...eventLoopP99s)
            },
            memory: {
                avgHeap: heapUsed.reduce((a, b) => a + b, 0) / heapUsed.length,
                maxHeap: Math.max(...heapUsed)
            }
        };
    }
}

// ============================================================================
// Function Timing
// ============================================================================

export function measureAsync<T>(
    name: string,
    fn: () => Promise<T>
): Promise<T> {
    const start = performance.now();
    return fn().finally(() => {
        const duration = performance.now() - start;
        console.log(`[PERF] ${name}: ${duration.toFixed(2)}ms`);
    });
}

export function measureSync<T>(name: string, fn: () => T): T {
    const start = performance.now();
    try {
        return fn();
    } finally {
        const duration = performance.now() - start;
        console.log(`[PERF] ${name}: ${duration.toFixed(2)}ms`);
    }
}

// ============================================================================
// GC Observer
// ============================================================================

export function observeGC(callback: (info: { kind: string; duration: number }) => void): void {
    const obs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
            callback({
                kind: entry.name,
                duration: entry.duration
            });
        }
    });

    obs.observe({ entryTypes: ['gc'] });
}

// ============================================================================
// Health Check Endpoint Generator
// ============================================================================

export function createHealthCheck(monitor: PerformanceMonitor) {
    return () => {
        const metrics = monitor.collect();
        const summary = monitor.getSummary();

        const healthy =
            metrics.eventLoop.p99 < 100 && // Event loop lag under 100ms
            metrics.memory.heapUsed < metrics.memory.heapTotal * 0.9; // Heap under 90%

        return {
            status: healthy ? 'healthy' : 'degraded',
            uptime: Math.floor(metrics.uptime),
            eventLoop: {
                p99: `${metrics.eventLoop.p99.toFixed(2)}ms`,
                avgP99: `${summary.eventLoop.avgP99.toFixed(2)}ms`
            },
            memory: {
                heapUsed: formatMemory(metrics.memory.heapUsed),
                heapTotal: formatMemory(metrics.memory.heapTotal),
                rss: formatMemory(metrics.memory.rss)
            },
            cpu: {
                user: `${metrics.cpu.user.toFixed(1)}%`,
                system: `${metrics.cpu.system.toFixed(1)}%`
            }
        };
    };
}

export default PerformanceMonitor;
