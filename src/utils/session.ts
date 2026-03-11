import { query } from '@anthropic-ai/claude-agent-sdk';

/**
 * Run a multi-phase agent workflow with session persistence.
 * Each phase can have different tools and permissions.
 */
export interface Phase {
  name: string;
  prompt: string;
  allowedTools: string[];
  permissionMode?: 'default' | 'acceptEdits' | 'dontAsk';
  maxTurns?: number;
}

export async function runPhases(phases: Phase[]): Promise<string[]> {
  let sessionId: string | undefined;
  const results: string[] = [];

  for (const phase of phases) {
    console.log(`\n--- ${phase.name} ---\n`);
    let phaseOutput = '';

    for await (const message of query({
      prompt: phase.prompt,
      options: {
        allowedTools: phase.allowedTools,
        permissionMode: phase.permissionMode ?? 'default',
        maxTurns: phase.maxTurns ?? 20,
        ...(sessionId && { resume: sessionId }),
      },
    })) {
      if (message.type === 'system' && message.subtype === 'init') {
        sessionId = message.session_id;
      }
      if (message.type === 'assistant' && message.message?.content) {
        for (const block of message.message.content) {
          if ('text' in block) {
            phaseOutput += block.text;
            process.stdout.write(block.text);
          }
        }
      }
    }

    results.push(phaseOutput);
  }

  return results;
}
