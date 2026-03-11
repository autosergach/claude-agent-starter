import { query } from '@anthropic-ai/claude-agent-sdk';

export interface ResearchOptions {
  topic: string;
  depth?: 'quick' | 'thorough';
  maxTurns?: number;
}

const subagents = {
  'web-researcher': {
    description: 'Searches the web for current information, articles, and documentation',
    prompt: `You are a web research specialist.
Search for comprehensive, up-to-date information.
Prioritize official documentation, reputable blogs, and recent articles.
Always cite sources with URLs.`,
    tools: ['WebSearch', 'WebFetch'],
  },
  'code-analyst': {
    description: 'Analyzes code repositories, READMEs, and technical documentation',
    prompt: `You are a code analysis specialist.
Read source code, READMEs, and documentation files.
Extract patterns, architecture decisions, and implementation details.
Summarize findings concisely.`,
    tools: ['Read', 'Glob', 'Grep'],
  },
};

export async function runResearch({ topic, depth = 'thorough', maxTurns = 30 }: ResearchOptions) {
  const depthInstruction =
    depth === 'quick'
      ? 'Give a brief overview with 3-5 key points.'
      : 'Provide a comprehensive analysis covering: current state, key players, best practices, code examples, and future trends.';

  const results: string[] = [];

  for await (const message of query({
    prompt: `Research: "${topic}"

${depthInstruction}

Use the web-researcher subagent to find current information and the code-analyst for any code-related analysis.
Run subagents in parallel when possible for speed.

Structure your findings as:
1. **Overview** — what this is and why it matters
2. **Key findings** — main points with sources
3. **Code examples** — practical implementation patterns
4. **Recommendations** — actionable next steps`,
    options: {
      allowedTools: ['Read', 'WebSearch', 'WebFetch', 'Glob', 'Grep', 'Agent'],
      agents: subagents,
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
