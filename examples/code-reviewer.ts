#!/usr/bin/env ts-node

import { runCodeReview } from '../src/agents/code-reviewer.js';

const targetPath = process.argv[2] ?? '.';
const focus = (process.argv[3] as any) ?? 'readability';

console.log(`\nReviewing ${targetPath} (focus: ${focus})...\n`);

runCodeReview({ targetPath, focus })
  .then(() => console.log('\n\nReview complete.'))
  .catch((err) => {
    console.error('Review failed:', err.message);
    process.exit(1);
  });
