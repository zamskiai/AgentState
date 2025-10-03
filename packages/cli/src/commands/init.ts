import { Command } from 'commander';
import { promises as fs } from 'fs';
import path from 'path';
import chalk from 'chalk';
import prompts from 'prompts';
import { saveConfig } from '../config/index.js';
import type { Config } from '@agentstate/core';

export const initCommand = new Command('init')
  .description('Initialize a new AgentState project')
  .action(async () => {
    console.log(chalk.blue.bold('\nAgentState Initialization\n'));

    // Check if already initialized
    const agentStateDir = path.join(process.cwd(), '.agentstate');
    try {
      await fs.access(agentStateDir);
      console.log(chalk.yellow('Warning: AgentState already initialized in this directory'));
      const { overwrite } = await prompts({
        type: 'confirm',
        name: 'overwrite',
        message: 'Reinitialize and overwrite existing configuration?',
        initial: false,
      });
      if (!overwrite) {
        return;
      }
    } catch {
      // Directory doesn't exist, continue
    }

    // Gather project info
    const answers = await prompts([
      {
        type: 'text',
        name: 'projectName',
        message: 'Project name:',
        initial: path.basename(process.cwd()),
      },
      {
        type: 'text',
        name: 'description',
        message: 'Project description:',
        initial: 'AI agent project',
      },
      {
        type: 'number',
        name: 'tokenBudget',
        message: 'Default token budget per agent:',
        initial: 4000,
      },
      {
        type: 'select',
        name: 'strategy',
        message: 'Optimization strategy:',
        choices: [
          { title: 'Balanced', value: 'balanced' },
          { title: 'Aggressive (smaller context)', value: 'aggressive' },
          { title: 'Conservative (preserve detail)', value: 'conservative' },
        ],
        initial: 0,
      },
    ]);

    if (!answers.projectName) {
      console.log(chalk.red('Initialization cancelled'));
      return;
    }

    // Create directory structure
    console.log(chalk.dim('\nCreating directories...'));
    await fs.mkdir(agentStateDir, { recursive: true });
    await fs.mkdir(path.join(process.cwd(), 'agentstate', 'agents'), { recursive: true });
    await fs.mkdir(path.join(process.cwd(), 'agentstate', 'templates'), { recursive: true });

    // Create config
    const config: Config = {
      version: 1,
      project: {
        name: answers.projectName,
        description: answers.description,
      },
      always_include: [],
      providers: {
        llm: {
          type: 'anthropic',
          model: 'claude-3-5-sonnet-20241022',
          api_key_env: 'ANTHROPIC_API_KEY',
        },
      },
      optimization: {
        default_token_budget: answers.tokenBudget,
        strategy: answers.strategy,
      },
      storage: {
        agent_dir: './agentstate/agents',
        template_dir: './agentstate/templates',
      },
    };

    await saveConfig(config);

    // Create .gitignore entry
    const gitignorePath = path.join(process.cwd(), '.gitignore');
    try {
      let gitignore = '';
      try {
        gitignore = await fs.readFile(gitignorePath, 'utf-8');
      } catch {
        // File doesn't exist
      }

      if (!gitignore.includes('.agentstate/embeddings.db')) {
        gitignore += '\n# AgentState\n.agentstate/embeddings.db\n';
        await fs.writeFile(gitignorePath, gitignore);
      }
    } catch {
      // Couldn't update .gitignore, not critical
    }

    console.log(chalk.green('\nAgentState initialized successfully!\n'));
    console.log(chalk.dim('Next steps:'));
    console.log(chalk.dim('  1. Set your ANTHROPIC_API_KEY environment variable'));
    console.log(chalk.dim('  2. Run: agentstate new "Your first agent description"'));
    console.log(chalk.dim('  3. Run: agentstate lint to validate your agents\n'));
  });
