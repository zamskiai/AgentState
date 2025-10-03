import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { MarkdownParser } from '@agentstate/core';
import { FileStorage } from '../storage/file-storage.js';

export const exportCommand = new Command('export')
  .description('Export AgentState to other formats')
  .argument('<file>', 'Path to AgentState.md file')
  .option('--format <format>', 'Export format: claude|openai|plain', 'claude')
  .option('--output <path>', 'Output file path')
  .action(async (file: string, options) => {
    const spinner = ora('Loading agent file...').start();

    try {
      const storage = new FileStorage();
      const parser = new MarkdownParser();

      const content = await storage.read(file);
      const agentState = parser.parse(content);

      spinner.text = `Exporting to ${options.format} format...`;

      let exported = '';

      switch (options.format) {
        case 'claude':
          exported = exportToClaude(agentState);
          break;
        case 'openai':
          exported = exportToOpenAI(agentState);
          break;
        case 'plain':
          exported = agentState.content;
          break;
        default:
          spinner.fail(chalk.red(`Unknown format: ${options.format}`));
          process.exit(1);
      }

      // Save or print
      if (options.output) {
        await storage.write(options.output, exported);
        spinner.succeed(chalk.green(`Exported to ${options.output}`));
      } else {
        spinner.stop();
        console.log(exported);
      }
    } catch (error) {
      spinner.fail(chalk.red('Export failed'));
      console.error(chalk.red(`\n${(error as Error).message}\n`));
      process.exit(1);
    }
  });

function exportToClaude(agentState: any): string {
  const { agent, always_include, capabilities } = agentState.frontmatter;

  let output = `# ${agent.name}\n\n`;
  output += `${agent.description}\n\n`;

  if (always_include && always_include.length > 0) {
    output += `## Core Rules\n`;
    always_include.forEach((rule: string) => {
      output += `- ${rule}\n`;
    });
    output += `\n`;
  }

  if (capabilities) {
    output += `## Capabilities\n`;
    if (capabilities.inputs) {
      output += `**Inputs**: ${capabilities.inputs.join(', ')}\n`;
    }
    if (capabilities.outputs) {
      output += `**Outputs**: ${capabilities.outputs.join(', ')}\n`;
    }
    output += `\n`;
  }

  output += agentState.content;

  return output;
}

function exportToOpenAI(agentState: any): string {
  // OpenAI format (simplified JSON)
  return JSON.stringify(
    {
      name: agentState.frontmatter.agent.name,
      description: agentState.frontmatter.agent.description,
      instructions: agentState.content,
      rules: agentState.frontmatter.always_include || [],
    },
    null,
    2
  );
}
