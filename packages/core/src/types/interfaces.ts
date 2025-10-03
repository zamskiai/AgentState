import type { AgentState } from '@agentstate/schema';

/**
 * Storage abstraction - enables both filesystem (CLI) and remote (web) implementations
 */
export interface IStorage {
  read(path: string): Promise<string>;
  write(path: string, content: string): Promise<void>;
  list(pattern: string): Promise<string[]>;
  exists(path: string): Promise<boolean>;
  watch?(path: string, callback: (event: FileEvent) => void): void;
}

export interface FileEvent {
  type: 'create' | 'update' | 'delete';
  path: string;
}

/**
 * Embedding store abstraction - enables vector similarity search
 */
export interface IEmbeddingStore {
  add(id: string, text: string, metadata: Record<string, any>): Promise<void>;
  search(query: string, limit: number): Promise<SearchResult[]>;
  clear(): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface SearchResult {
  id: string;
  score: number;
  metadata: Record<string, any>;
  text: string;
}

/**
 * LLM provider abstraction - supports different AI providers
 */
export interface ILLMProvider {
  generate(prompt: string, options: GenerateOptions): Promise<string>;
  embed(text: string): Promise<number[]>;
  countTokens(text: string): number;
}

export interface GenerateOptions {
  maxTokens?: number;
  temperature?: number;
  stopSequences?: string[];
  systemPrompt?: string;
}

/**
 * Configuration for AgentState
 */
export interface Config {
  version: number;
  project: {
    name: string;
    description?: string;
  };
  always_include?: string[];
  generation?: {
    system_prompt?: string;
    custom_instructions?: string;
    default_sections?: string[];
  };
  providers: {
    llm: LLMConfig;
  };
  optimization: {
    default_token_budget: number;
    strategy: 'balanced' | 'aggressive' | 'conservative';
  };
  storage: {
    agent_dir: string;
    template_dir: string;
  };
}

export interface LLMConfig {
  type: 'anthropic' | 'openai';
  model: string;
  api_key_env: string;
}

/**
 * Generation context
 */
export interface GenerationContext {
  prompt: string;
  similarAgents?: AgentState[];
  projectContext?: string;
  alwaysInclude?: string[];
  tokenBudget: number;
  status: 'prototype' | 'pilot' | 'production';
  systemPrompt?: string;
  customInstructions?: string;
  sections?: string[];
}

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  tokenCount?: number;
}

export interface ValidationError {
  path: string;
  message: string;
  code: string;
}

export interface ValidationWarning {
  path: string;
  message: string;
  suggestion?: string;
}

/**
 * Optimization result
 */
export interface OptimizationResult {
  content: string;
  originalTokens: number;
  optimizedTokens: number;
  savings: number;
  changes: OptimizationChange[];
}

export interface OptimizationChange {
  type: 'remove' | 'compress' | 'summarize';
  section: string;
  savedTokens: number;
  reason: string;
}
