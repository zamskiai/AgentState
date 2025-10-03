import Ajv, { ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';
import schemaV1 from '../v1/agentstate.schema.json' with { type: 'json' };
import type { AgentStateFrontmatter } from './types.js';

export interface ValidationError {
  path: string;
  message: string;
  keyword?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

/**
 * Schema validator for AgentState frontmatter
 */
export class SchemaValidator {
  private ajv: Ajv;
  private validateV1: ValidateFunction<AgentStateFrontmatter>;

  constructor() {
    this.ajv = new Ajv({
      allErrors: true,
      verbose: true,
      strict: true,
    });
    addFormats(this.ajv);

    this.validateV1 = this.ajv.compile<AgentStateFrontmatter>(schemaV1);
  }

  /**
   * Validate AgentState frontmatter against schema
   */
  validate(data: unknown): ValidationResult {
    const valid = this.validateV1(data);

    if (valid) {
      return { valid: true, errors: [] };
    }

    const errors: ValidationError[] = (this.validateV1.errors || []).map(
      (err) => ({
        path: err.instancePath || '/',
        message: err.message || 'Validation failed',
        keyword: err.keyword,
      })
    );

    return { valid: false, errors };
  }

  /**
   * Validate and throw on error
   */
  validateOrThrow(data: unknown): asserts data is AgentStateFrontmatter {
    const result = this.validate(data);
    if (!result.valid) {
      const errorMessages = result.errors
        .map((e) => `${e.path}: ${e.message}`)
        .join('\n  ');
      throw new Error(`Schema validation failed:\n  ${errorMessages}`);
    }
  }
}
