/**
 * queryAnalyzer.ts
 * PostgreSQL query analysis utilities
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export interface ExplainNode {
    'Node Type': string;
    'Relation Name'?: string;
    'Index Name'?: string;
    'Startup Cost': number;
    'Total Cost': number;
    'Plan Rows': number;
    'Plan Width': number;
    'Actual Startup Time'?: number;
    'Actual Total Time'?: number;
    'Actual Rows'?: number;
    'Actual Loops'?: number;
    Plans?: ExplainNode[];
    Filter?: string;
    'Index Cond'?: string;
    'Shared Hit Blocks'?: number;
    'Shared Read Blocks'?: number;
}

export interface ExplainResult {
    Plan: ExplainNode;
    'Planning Time'?: number;
    'Execution Time'?: number;
}

export interface QueryIssue {
    severity: 'warning' | 'error' | 'info';
    type: string;
    message: string;
    suggestion: string;
    node?: string;
}

export interface AnalysisResult {
    issues: QueryIssue[];
    stats: {
        totalCost: number;
        executionTime?: number;
        rowsEstimated: number;
        rowsActual?: number;
        seqScans: number;
        indexScans: number;
    };
    summary: string;
}

// ============================================================================
// Query Analyzer
// ============================================================================

export function analyzeExplain(explain: ExplainResult): AnalysisResult {
    const issues: QueryIssue[] = [];
    let seqScans = 0;
    let indexScans = 0;

    function walkNode(node: ExplainNode, depth = 0): void {
        // Check for sequential scans on large tables
        if (node['Node Type'] === 'Seq Scan') {
            seqScans++;
            if (node['Plan Rows'] > 1000) {
                issues.push({
                    severity: 'warning',
                    type: 'SEQ_SCAN',
                    message: `Sequential scan on ${node['Relation Name']} (${node['Plan Rows']} rows)`,
                    suggestion: `Consider adding an index for the filter: ${node.Filter || 'no filter'}`,
                    node: node['Relation Name']
                });
            }
        }

        // Track index usage
        if (node['Node Type'].includes('Index')) {
            indexScans++;
        }

        // Check for row estimate mismatches
        if (node['Actual Rows'] !== undefined && node['Plan Rows'] > 0) {
            const ratio = node['Actual Rows'] / node['Plan Rows'];
            if (ratio > 10 || ratio < 0.1) {
                issues.push({
                    severity: 'info',
                    type: 'ESTIMATE_MISMATCH',
                    message: `Row estimate mismatch: estimated ${node['Plan Rows']}, actual ${node['Actual Rows']}`,
                    suggestion: 'Consider running ANALYZE on the table to update statistics'
                });
            }
        }

        // Check for high block reads
        if (node['Shared Read Blocks'] && node['Shared Read Blocks'] > 1000) {
            issues.push({
                severity: 'info',
                type: 'HIGH_IO',
                message: `High disk I/O: ${node['Shared Read Blocks']} blocks read from disk`,
                suggestion: 'Consider increasing shared_buffers or adding indexes'
            });
        }

        // Recurse into child plans
        if (node.Plans) {
            for (const child of node.Plans) {
                walkNode(child, depth + 1);
            }
        }
    }

    walkNode(explain.Plan);

    // Check overall execution time
    if (explain['Execution Time'] && explain['Execution Time'] > 1000) {
        issues.push({
            severity: 'warning',
            type: 'SLOW_QUERY',
            message: `Query execution time: ${explain['Execution Time'].toFixed(2)}ms`,
            suggestion: 'Consider optimizing the query or adding indexes'
        });
    }

    const stats = {
        totalCost: explain.Plan['Total Cost'],
        executionTime: explain['Execution Time'],
        rowsEstimated: explain.Plan['Plan Rows'],
        rowsActual: explain.Plan['Actual Rows'],
        seqScans,
        indexScans
    };

    const summary = generateSummary(stats, issues);

    return { issues, stats, summary };
}

function generateSummary(
    stats: AnalysisResult['stats'],
    issues: QueryIssue[]
): string {
    const lines: string[] = [];

    if (stats.executionTime) {
        lines.push(`Execution: ${stats.executionTime.toFixed(2)}ms`);
    }
    lines.push(`Cost: ${stats.totalCost.toFixed(2)}`);
    lines.push(`Scans: ${stats.indexScans} index, ${stats.seqScans} sequential`);

    const warnings = issues.filter(i => i.severity === 'warning').length;
    if (warnings > 0) {
        lines.push(`Warnings: ${warnings}`);
    }

    return lines.join(' | ');
}

// ============================================================================
// Index Suggestion
// ============================================================================

export interface IndexSuggestion {
    table: string;
    columns: string[];
    type: 'btree' | 'gin' | 'gist';
    partial?: string;
    reason: string;
}

export function suggestIndexes(query: string): IndexSuggestion[] {
    const suggestions: IndexSuggestion[] = [];

    // Extract WHERE conditions
    const whereMatch = query.match(/WHERE\s+(.+?)(?:ORDER|GROUP|LIMIT|$)/is);
    if (whereMatch) {
        const conditions = whereMatch[1];

        // Simple column = value pattern
        const eqMatches = conditions.matchAll(/(\w+)\.?(\w+)?\s*=\s*(?:\$\d+|'[^']*')/g);
        for (const match of eqMatches) {
            const column = match[2] || match[1];
            const table = match[2] ? match[1] : 'unknown';
            suggestions.push({
                table,
                columns: [column],
                type: 'btree',
                reason: `Equality filter on ${column}`
            });
        }

        // JSONB operators
        if (conditions.includes('@>') || conditions.includes('?')) {
            suggestions.push({
                table: 'unknown',
                columns: ['jsonb_column'],
                type: 'gin',
                reason: 'JSONB containment or existence check'
            });
        }
    }

    // Extract ORDER BY
    const orderMatch = query.match(/ORDER\s+BY\s+(\w+)(?:\s+(?:ASC|DESC))?/i);
    if (orderMatch) {
        suggestions.push({
            table: 'unknown',
            columns: [orderMatch[1]],
            type: 'btree',
            reason: `Sorting by ${orderMatch[1]}`
        });
    }

    return suggestions;
}

// ============================================================================
// Query Rewriter
// ============================================================================

export function suggestRewrite(query: string): { original: string; suggested: string; reason: string } | null {
    // SELECT * rewrite
    if (/SELECT\s+\*/i.test(query)) {
        return {
            original: query,
            suggested: query.replace(/SELECT\s+\*/i, 'SELECT id, /* specify columns */'),
            reason: 'Avoid SELECT * - fetch only needed columns'
        };
    }

    // OFFSET pagination rewrite
    const offsetMatch = query.match(/OFFSET\s+(\d+)/i);
    if (offsetMatch && parseInt(offsetMatch[1]) > 100) {
        return {
            original: query,
            suggested: query.replace(
                /OFFSET\s+\d+/i,
                'WHERE cursor_column < $cursor -- Use keyset pagination'
            ),
            reason: 'Large OFFSET is slow - use keyset pagination'
        };
    }

    // NOT IN subquery rewrite
    if (/NOT\s+IN\s*\(/i.test(query)) {
        return {
            original: query,
            suggested: 'Use LEFT JOIN ... WHERE column IS NULL instead of NOT IN',
            reason: 'NOT IN with subquery is slower than LEFT JOIN exclusion'
        };
    }

    return null;
}

// ============================================================================
// Formatter
// ============================================================================

export function formatIssues(issues: QueryIssue[]): string {
    if (issues.length === 0) {
        return 'No issues found.';
    }

    return issues.map(issue => {
        const icon = issue.severity === 'error' ? '!' :
            issue.severity === 'warning' ? '?' : '-';
        return `[${icon}] ${issue.type}: ${issue.message}\n    -> ${issue.suggestion}`;
    }).join('\n\n');
}

export default {
    analyzeExplain,
    suggestIndexes,
    suggestRewrite,
    formatIssues
};
