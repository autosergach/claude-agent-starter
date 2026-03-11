import { query } from '@anthropic-ai/claude-agent-sdk';

export interface CodeReviewOptions {
  targetPath: string;
  focus?: 'security' | 'performance' | 'readability' | 'architecture';
  maxTurns?: number;
}

export async function runCodeReview({ targetPath, focus = 'readability', maxTurns = 20 }: CodeReviewOptions) {
  const focusPrompts: Record<string, string> = {
    security: 'Focus on security: injection, auth bypasses, data exposure, missing validation.',
    performance: 'Focus on performance: N+1 queries, re-renders, blocking operations, memory leaks.',
    readability: 'Focus on readability: naming, nesting depth, function size, error handling.',
    architecture: 'Focus on architecture: dependency violations, coupling, missing abstractions, layer leaks.',
  };

  const results: string[] = [];

  for await (const message of query({
    prompt: `Review all code in ${targetPath}.

${focusPrompts[focus]}

For each issue:
1. File path and line number
2. Severity: critical / warning / info
3. What's wrong and why it matters
4. Concrete fix suggestion

End with a summary: total issues by severity, top 3 priorities.`,
    options: {
      allowedTools: ['Read', 'Glob', 'Grep'],
      permissionMode: 'default',
      maxTurns,
    },
  })) {
    if (message.type === 'assistant' && message.message?.content) {
      for (const block of message.message.content) {
        if ('text' in block) {
          results.push(block.text);
          process.stdout.write(block.text);
        }
      }
    }
  }

  return results.join('');
}
