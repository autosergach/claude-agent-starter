import { query } from '@anthropic-ai/claude-agent-sdk';

export interface AgentResult {
  output: string;
  sessionId?: string;
  toolCalls: number;
  duration: number;
}

/**
 * Run an agent and collect structured results.
 * Wraps the raw streaming API with timing and metrics.
 */
export async function runAgent(
  prompt: string,
  options: Parameters<typeof query>[0]['options'],
): Promise<AgentResult> {
  const start = Date.now();
  let output = '';
  let sessionId: string | undefined;
  let toolCalls = 0;

  for await (const message of query({ prompt, options })) {
    if (message.type === 'system' && message.subtype === 'init') {
      sessionId = message.session_id;
    }

    if (message.type === 'assistant' && message.message?.content) {
      for (const block of message.message.content) {
        if ('text' in block) {
          output += block.text;
        } else if ('name' in block) {
          toolCalls++;
        }
      }
    }
  }

  return {
    output,
    sessionId,
    toolCalls,
    duration: Date.now() - start,
  };
}
