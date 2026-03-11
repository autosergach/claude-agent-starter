import { query } from '@anthropic-ai/claude-agent-sdk';
import { auditLogger } from '../hooks/audit-logger.js';

export interface RefactorOptions {
  targetPath: string;
  instruction: string;
  runTests?: boolean;
  maxTurns?: number;
}

export async function runRefactor({
  targetPath,
  instruction,
  runTests = true,
  maxTurns = 40,
}: RefactorOptions) {
  let sessionId: string | undefined;
  const results: string[] = [];

  // Phase 1: Analyze (read-only)
  console.log('\n--- Phase 1: Analysis ---\n');

  for await (const message of query({
    prompt: `Analyze ${targetPath} and plan this refactoring:

${instruction}

DO NOT make any changes yet. Only analyze:
1. Current structure and patterns
2. What needs to change
3. Files that will be affected
4. Potential risks and how to mitigate them
5. Step-by-step refactoring plan`,
    options: {
      allowedTools: ['Read', 'Glob', 'Grep'],
      permissionMode: 'default',
      maxTurns: 15,
    },
  })) {
    if (message.type === 'system' && message.subtype === 'init') {
      sessionId = message.session_id;
    }
    if (message.type === 'assistant' && message.message?.content) {
      for (const block of message.message.content) {
        if ('text' in block) {
          results.push(block.text);
          process.stdout.write(block.text);
        }
      }
    }
  }

  // Phase 2: Execute refactoring (with audit logging)
  console.log('\n\n--- Phase 2: Refactoring ---\n');

  for await (const message of query({
    prompt: `Now execute the refactoring plan you created.${runTests ? ' Run tests after each significant change to catch regressions.' : ''}`,
    options: {
      allowedTools: ['Read', 'Edit', 'Write', 'Glob', 'Grep', 'Bash'],
      permissionMode: 'acceptEdits',
      resume: sessionId,
      hooks: auditLogger,
      maxTurns: maxTurns - 15,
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
