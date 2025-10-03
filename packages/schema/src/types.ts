/**
 * Core types matching the AgentState JSON Schema v1
 */

export type AgentStatus = 'prototype' | 'pilot' | 'production';

export type ContextSourceType = 'code' | 'doc' | 'api' | 'database';

export type TestType = 'unit' | 'integration' | 'contract' | 'e2e';

export interface Agent {
  name: string;
  description: string;
  version: string;
  status: AgentStatus;
  owner?: string;
  tags?: string[];
}

export interface ContextSource {
  type: ContextSourceType;
  path: string;
  description?: string;
}

export interface Context {
  sources?: ContextSource[];
}

export interface Capabilities {
  inputs?: string[];
  outputs?: string[];
  integrations?: string[];
}

export interface Performance {
  token_budget?: number;
  success_rate?: number;
  avg_latency_ms?: number;
}

export interface Tests {
  required?: boolean;
  types?: TestType[];
}

/**
 * Complete AgentState frontmatter structure
 */
export interface AgentStateFrontmatter {
  agent: Agent;
  always_include?: string[];
  context?: Context;
  capabilities?: Capabilities;
  performance?: Performance;
  tests?: Tests;
}

/**
 * Full AgentState document including markdown content
 */
export interface AgentState {
  frontmatter: AgentStateFrontmatter;
  content: string;
}
