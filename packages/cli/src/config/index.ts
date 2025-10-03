import { promises as fs } from 'fs';
import path from 'path';
import YAML from 'yaml';
import type { Config } from '@agentstate/core';

const DEFAULT_CONFIG: Config = {
  version: 1,
  project: {
    name: 'my-project',
    description: 'AI agent project',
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
    default_token_budget: 4000,
    strategy: 'balanced',
  },
  storage: {
    agent_dir: './agentstate/agents',
    template_dir: './agentstate/templates',
  },
};

export async function loadConfig(cwd: string = process.cwd()): Promise<Config> {
  const configPath = path.join(cwd, '.agentstate', 'config.yaml');

  try {
    const content = await fs.readFile(configPath, 'utf-8');
    return YAML.parse(content) as Config;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export async function saveConfig(
  config: Config,
  cwd: string = process.cwd()
): Promise<void> {
  const configPath = path.join(cwd, '.agentstate', 'config.yaml');
  await fs.mkdir(path.dirname(configPath), { recursive: true });
  await fs.writeFile(configPath, YAML.stringify(config), 'utf-8');
}
