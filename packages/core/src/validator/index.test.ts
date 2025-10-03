import { describe, it, expect, beforeEach } from 'vitest';
import { Validator } from './index.js';
import type { ILLMProvider } from '../types/interfaces.js';

// Mock LLM provider
class MockLLMProvider implements ILLMProvider {
  async generate(): Promise<string> {
    return 'mock';
  }

  async embed(): Promise<number[]> {
    return [0.1, 0.2, 0.3];
  }

  countTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }
}

describe('Validator', () => {
  let validator: Validator;

  beforeEach(() => {
    validator = new Validator(new MockLLMProvider());
  });

  it('should validate correct AgentState', async () => {
    const content = `---
agent:
  name: test-agent
  description: A test agent for validation
  version: 1.0.0
  status: prototype
---

# Purpose
Test agent purpose
`;

    const result = await validator.validate(content);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should detect missing required fields', async () => {
    const content = `---
agent:
  name: test-agent
---

# Purpose
Test
`;

    const result = await validator.validate(content);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('should warn about token budget', async () => {
    const content = `---
agent:
  name: test-agent
  description: A test agent
  version: 1.0.0
  status: prototype
performance:
  token_budget: 10
---

# Purpose
${'Very long content '.repeat(100)}
`;

    const result = await validator.validate(content);
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it('should detect secrets in content', async () => {
    const content = `---
agent:
  name: test-agent
  description: A test agent
  version: 1.0.0
  status: prototype
---

# Purpose
Use api_key sk-1234567890abcdef to connect
`;

    const result = await validator.validate(content);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === 'SECRET_DETECTED')).toBe(true);
  });
});
