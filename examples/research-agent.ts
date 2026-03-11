#!/usr/bin/env ts-node

import { runResearch } from '../src/agents/research-agent.js';

const topic = process.argv[2] ?? 'MCP servers best practices';
const depth = (process.argv[3] as any) ?? 'thorough';

console.log(`\nResearching: "${topic}" (depth: ${depth})...\n`);

runResearch({ topic, depth })
  .then(() => console.log('\n\nResearch complete.'))
  .catch((err) => {
    console.error('Research failed:', err.message);
    process.exit(1);
  });
