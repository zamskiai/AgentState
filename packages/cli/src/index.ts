#!/usr/bin/env node

import { Command } from 'commander';
import { initCommand } from './commands/init.js';
import { newCommand } from './commands/new.js';
import { lintCommand } from './commands/lint.js';
import { exportCommand } from './commands/export.js';

const program = new Command();

program
  .name('agentstate')
  .description('AI agent configuration management - ESLint + Prettier for AI agents')
  .version('0.1.0');

// Register commands
program.addCommand(initCommand);
program.addCommand(newCommand);
program.addCommand(lintCommand);
program.addCommand(exportCommand);

// Error handling
process.on('unhandledRejection', (err: any) => {
  console.error('Unhandled error:', err);
  process.exit(1);
});

// Parse arguments
program.parse();
