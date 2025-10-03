import { Command } from 'commander';
import path from 'path';
import chalk from 'chalk';
import ora from 'ora';
import { Validator, AnthropicProvider } from '@agentstate/core';
import { FileStorage } from '../storage/file-storage.js';
import { loadConfig } from '../config/index.js';

export const lintCommand = new Command('lint')
  .description('Validate AgentState files')
  .argument('[path]', 'Path to agent file or directory (default: all agents)')
  .option('--fix', 'Attempt to auto-fix issues')
  .action(async (targetPath?: string, _options = {}) => {
    const spinner = ora('Loading configuration...').start();

    try {
      const config = await loadConfig();
      const storage = new FileStorage();

      // Get API key for token counting
      const apiKey = process.env[config.providers.llm.api_key_env];
      if (!apiKey) {
        spinner.warn(
          chalk.yellow(
            'API key not set, token counting will use approximation'
          )
        );
      }

      const llmProvider = new AnthropicProvider(
        apiKey || 'dummy',
        config.providers.llm.model
      );
      const validator = new Validator(llmProvider);

      // Determine which files to validate
      spinner.text = 'Finding agent files...';
      let files: string[];

      if (targetPath) {
        const stat = await storage.exists(targetPath);
        if (!stat) {
          spinner.fail(chalk.red(`Path not found: ${targetPath}`));
          process.exit(1);
        }
        files = [targetPath];
      } else {
        // Validate all agents in the configured directory
        const pattern = path.join(config.storage.agent_dir, '**/*.md');
        files = await storage.list(pattern);
      }

      if (files.length === 0) {
        spinner.info(chalk.yellow('No agent files found'));
        process.exit(0);
      }

      spinner.text = `Validating ${files.length} file(s)...`;

      // Validate each file
      let totalErrors = 0;
      let totalWarnings = 0;

      for (const file of files) {
        const content = await storage.read(file);
        const result = await validator.validate(content);

        if (!result.valid || result.warnings.length > 0) {
          console.log(
            `\n${result.valid ? chalk.yellow('WARNING') : chalk.red('ERROR')} ${chalk.bold(file)}`
          );

          if (result.errors.length > 0) {
            console.log(chalk.red('  Errors:'));
            result.errors.forEach((err) => {
              console.log(chalk.red(`    ${err.path}: ${err.message}`));
            });
            totalErrors += result.errors.length;
          }

          if (result.warnings.length > 0) {
            console.log(chalk.yellow('  Warnings:'));
            result.warnings.forEach((warn) => {
              console.log(chalk.yellow(`    ${warn.path}: ${warn.message}`));
              if (warn.suggestion) {
                console.log(chalk.dim(`      → ${warn.suggestion}`));
              }
            });
            totalWarnings += result.warnings.length;
          }

          if (result.tokenCount) {
            console.log(chalk.dim(`  Token count: ${result.tokenCount}`));
          }
        }
      }

      spinner.stop();

      // Summary
      if (totalErrors === 0 && totalWarnings === 0) {
        console.log(
          chalk.green(`\nAll ${files.length} agent file(s) are valid!\n`)
        );
      } else {
        console.log(
          chalk.dim(
            `\nFound ${totalErrors} error(s) and ${totalWarnings} warning(s) in ${files.length} file(s)\n`
          )
        );
        if (totalErrors > 0) {
          process.exit(1);
        }
      }
    } catch (error) {
      spinner.fail(chalk.red('Validation failed'));
      console.error(chalk.red(`\n${(error as Error).message}\n`));
      process.exit(1);
    }
  });
