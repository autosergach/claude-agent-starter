#!/usr/bin/env ts-node

import { runRefactor } from '../src/agents/refactor-agent.js';

const targetPath = process.argv[2] ?? './src';
const instruction =
  process.argv[3] ?? 'Convert callback-based code to async/await. Maintain existing behavior.';

console.log(`\nRefactoring ${targetPath}...\n`);

runRefactor({
  targetPath,
  instruction,
  runTests: true,
})
  .then(() => console.log('\n\nRefactoring complete.'))
  .catch((err) => {
    console.error('Refactoring failed:', err.message);
    process.exit(1);
  });
