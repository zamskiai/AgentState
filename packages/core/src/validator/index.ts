import { SchemaValidator } from '@agentstate/schema';
import type { AgentState } from '@agentstate/schema';
import type {
  ValidationResult,
  ValidationError,
  ValidationWarning,
  ILLMProvider,
} from '../types/interfaces.js';
import { MarkdownParser } from '../parser/markdown.js';

/**
 * Validates AgentState files for correctness and best practices
 */
export class Validator {
  private schemaValidator: SchemaValidator;
  private parser: MarkdownParser;

  constructor(private llmProvider: ILLMProvider) {
    this.schemaValidator = new SchemaValidator();
    this.parser = new MarkdownParser();
  }

  /**
   * Validate AgentState markdown content
   */
  async validate(content: string): Promise<ValidationResult> {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    // Parse markdown
    let agentState: AgentState;
    try {
      agentState = this.parser.parse(content);
    } catch (error) {
      return {
        valid: false,
        errors: [
          {
            path: '/',
            message: (error as Error).message,
            code: 'PARSE_ERROR',
          },
        ],
        warnings: [],
      };
    }

    // Validate schema
    const schemaResult = this.schemaValidator.validate(
      agentState.frontmatter
    );
    if (!schemaResult.valid) {
      errors.push(
        ...schemaResult.errors.map((e) => ({
          path: e.path,
          message: e.message,
          code: 'SCHEMA_VALIDATION',
        }))
      );
    }

    // Count tokens
    const tokenCount = this.llmProvider.countTokens(content);
    const budget = agentState.frontmatter.performance?.token_budget;

    if (budget && tokenCount > budget) {
      warnings.push({
        path: '/performance/token_budget',
        message: `Token count ${tokenCount} exceeds budget ${budget}`,
        suggestion: 'Run agentstate optimize to reduce token usage',
      });
    }

    // Check for secrets (actual API keys, passwords, etc)
    const secretPatterns = [
      /api[_-]?key\s*[:=]\s*['"][^'"]+['"]/i,
      /password\s*[:=]\s*['"][^'"]+['"]/i,
      /secret\s*[:=]\s*['"][^'"]+['"]/i,
      /sk-ant-api03-[a-zA-Z0-9_-]{95}/,
      /sk-[a-zA-Z0-9]{32,}/,
      /ghp_[a-zA-Z0-9]{36}/,
    ];

    for (const pattern of secretPatterns) {
      if (pattern.test(content)) {
        errors.push({
          path: '/content',
          message: 'Potential secret detected in content',
          code: 'SECRET_DETECTED',
        });
        break;
      }
    }

    // Check for required sections
    const sections = this.parser.extractSections(agentState.content);
    const recommendedSections = [
      'Purpose',
      'User Stories',
      'Architecture',
      'Guardrails',
    ];

    for (const section of recommendedSections) {
      if (!sections.has(section)) {
        warnings.push({
          path: `/content/${section}`,
          message: `Recommended section "${section}" is missing`,
          suggestion: `Consider adding a "${section}" section`,
        });
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      tokenCount,
    };
  }

  /**
   * Validate and throw on error
   */
  async validateOrThrow(content: string): Promise<ValidationResult> {
    const result = await this.validate(content);
    if (!result.valid) {
      const errorMessages = result.errors
        .map((e) => `${e.path}: ${e.message}`)
        .join('\n  ');
      throw new Error(`Validation failed:\n  ${errorMessages}`);
    }
    return result;
  }
}
