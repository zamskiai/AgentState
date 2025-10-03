import { Command } from 'commander';
import path from 'path';
import chalk from 'chalk';
import ora from 'ora';
import prompts from 'prompts';
import YAML from 'yaml';
import {
  Generator,
  AnthropicProvider,
  AgentStateError,
} from '@agentstate/core';
import { FileStorage } from '../storage/file-storage.js';
import { SQLiteEmbeddingStore } from '../embeddings/sqlite-store.js';
import { loadConfig } from '../config/index.js';

export const newCommand = new Command('new')
  .description('Generate a new AgentState.md file')
  .argument('<prompt>', 'Description of the agent to create')
  .option('--status <status>', 'Agent status: prototype|pilot|production', 'prototype')
  .option('--token-budget <budget>', 'Maximum token budget')
  .option('--output <path>', 'Output file path')
  .action(async (prompt: string, options) => {
    const spinner = ora('Initializing...').start();

    try {
      // Load config
      const config = await loadConfig();
      spinner.text = 'Loading configuration...';

      // Check API key
      const apiKey = process.env[config.providers.llm.api_key_env];
      if (!apiKey) {
        spinner.fail(
          chalk.red(
            `Environment variable ${config.providers.llm.api_key_env} not set`
          )
        );
        console.log(
          chalk.dim(
            `\nSet your API key: export ${config.providers.llm.api_key_env}=your-key-here\n`
          )
        );
        process.exit(1);
      }

      // Validate status
      const status = options.status as 'prototype' | 'pilot' | 'production';
      if (!['prototype', 'pilot', 'production'].includes(status)) {
        spinner.fail(chalk.red('Invalid status. Must be: prototype, pilot, or production'));
        process.exit(1);
      }

      // Initialize services
      spinner.text = 'Initializing AI services...';
      const storage = new FileStorage();
      const embeddings = new SQLiteEmbeddingStore(
        path.join(process.cwd(), '.agentstate', 'embeddings.db')
      );
      const llmProvider = new AnthropicProvider(apiKey, config.providers.llm.model);
      const generator = new Generator(storage, embeddings, llmProvider);

      // Generate agent
      spinner.text = 'Generating AgentState...';
      const tokenBudget =
        parseInt(options.tokenBudget) || config.optimization.default_token_budget;

      const agentState = await generator.generate({
        prompt,
        status,
        tokenBudget,
        alwaysInclude: config.always_include,
        systemPrompt: config.generation?.system_prompt,
        customInstructions: config.generation?.custom_instructions,
        sections: config.generation?.default_sections,
      });

      spinner.text = 'Saving agent file...';

      // Determine output path
      let outputPath = options.output;
      if (!outputPath) {
        const agentName = agentState.frontmatter.agent.name;
        outputPath = path.join(
          process.cwd(),
          config.storage.agent_dir,
          `${agentName}.md`
        );
      }

      // Check if file exists
      if (await storage.exists(outputPath)) {
        spinner.stop();
        const { overwrite } = await prompts({
          type: 'confirm',
          name: 'overwrite',
          message: `File ${outputPath} already exists. Overwrite?`,
          initial: false,
        });
        if (!overwrite) {
          console.log(chalk.yellow('Cancelled'));
          process.exit(0);
        }
        spinner.start('Saving agent file...');
      }

      // Write file
      const content = `---
${YAML.stringify(agentState.frontmatter).trim()}
---

${agentState.content}`;

      await storage.write(outputPath, content);

      // Add to embeddings for future similarity search
      await embeddings.add(
        agentState.frontmatter.agent.name,
        prompt + ' ' + agentState.content,
        {
          path: outputPath,
          status: agentState.frontmatter.agent.status,
          tags: agentState.frontmatter.agent.tags || [],
        }
      );

      spinner.succeed(chalk.green('AgentState generated successfully!'));

      // Show relative path for better UX
      const relativePath = path.relative(process.cwd(), outputPath);

      console.log(chalk.dim('\nAgent Details:'));
      console.log(chalk.cyan(`  Name: ${agentState.frontmatter.agent.name}`));
      console.log(chalk.cyan(`  Status: ${agentState.frontmatter.agent.status}`));
      console.log(chalk.cyan(`  Version: ${agentState.frontmatter.agent.version}`));
      console.log(chalk.cyan(`  File: ${relativePath}\n`));

      console.log(chalk.dim('Next steps:'));
      console.log(chalk.dim(`  1. Review the generated file: cat ${relativePath}`));
      console.log(chalk.dim('  2. Validate it: agentstate lint'));
      console.log(chalk.dim('  3. Commit it to version control\n'));
    } catch (error) {
      spinner.fail(chalk.red('Failed to generate AgentState'));

      if (error instanceof AgentStateError) {
        console.error(chalk.red(`\n${error.message}`));
        if (error.suggestion) {
          console.log(chalk.dim(`  → ${error.suggestion}\n`));
        }
      } else {
        console.error(chalk.red(`\n${(error as Error).message}\n`));
      }

      process.exit(1);
    }
  });
