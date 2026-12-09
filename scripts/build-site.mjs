import path from 'node:path';
import { execFileSync } from 'node:child_process';
await import('./build-chatbot-knowledge.mjs');
await import('./verify-chatbot-storage.mjs');
// Build public assets before Next/Vercel collects its static output.
await import('./validate-training-finder.mjs');
await import('./build-search.mjs');
await import('./bundle-source-styles.mjs');
execFileSync(process.execPath, [path.resolve('node_modules/next/dist/bin/next'), 'build'], {
  stdio: 'inherit',
});
