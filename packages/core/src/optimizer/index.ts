import type {
  ILLMProvider,
  OptimizationResult,
  OptimizationChange,
} from '../types/interfaces.js';
import { MarkdownParser } from '../parser/markdown.js';
import { TokenBudgetError } from '../types/errors.js';

/**
 * Optimizes AgentState content to fit within token budgets
 */
export class Optimizer {
  private parser: MarkdownParser;

  constructor(private llmProvider: ILLMProvider) {
    this.parser = new MarkdownParser();
  }

  /**
   * Optimize content to fit within token budget
   */
  async optimize(
    content: string,
    targetTokens: number,
    strategy: 'balanced' | 'aggressive' | 'conservative' = 'balanced'
  ): Promise<OptimizationResult> {
    const originalTokens = this.llmProvider.countTokens(content);

    // If already under budget, return as-is
    if (originalTokens <= targetTokens) {
      return {
        content,
        originalTokens,
        optimizedTokens: originalTokens,
        savings: 0,
        changes: [],
      };
    }

    const agentState = this.parser.parse(content);
    const changes: OptimizationChange[] = [];
    let optimizedContent = content;
    let currentTokens = originalTokens;

    // Strategy 1: Remove optional sections
    if (strategy === 'aggressive' || strategy === 'balanced') {
      const sections = this.parser.extractSections(agentState.content);
      const optionalSections = ['Implementation Notes', 'Examples'];

      for (const section of optionalSections) {
        if (sections.has(section) && currentTokens > targetTokens) {
          sections.delete(section);
          const newContent = this.rebuildContent(
            agentState.frontmatter,
            sections
          );
          const newTokens = this.llmProvider.countTokens(newContent);
          changes.push({
            type: 'remove',
            section,
            savedTokens: currentTokens - newTokens,
            reason: 'Optional section removed to meet budget',
          });
          optimizedContent = newContent;
          currentTokens = newTokens;
        }
      }
    }

    // Strategy 2: Compress verbose sections
    if (currentTokens > targetTokens) {
      const compressionRatio =
        strategy === 'aggressive' ? 0.5 : strategy === 'balanced' ? 0.7 : 0.9;
      const targetAfterCompression = Math.floor(targetTokens * compressionRatio);

      if (currentTokens > targetAfterCompression) {
        const compressed = await this.compressWithLLM(
          optimizedContent,
          targetAfterCompression
        );
        const newTokens = this.llmProvider.countTokens(compressed);
        changes.push({
          type: 'compress',
          section: 'all',
          savedTokens: currentTokens - newTokens,
          reason: 'Content compressed using LLM',
        });
        optimizedContent = compressed;
        currentTokens = newTokens;
      }
    }

    // If still over budget, fail
    if (currentTokens > targetTokens) {
      throw new TokenBudgetError(currentTokens, targetTokens);
    }

    return {
      content: optimizedContent,
      originalTokens,
      optimizedTokens: currentTokens,
      savings: originalTokens - currentTokens,
      changes,
    };
  }

  private rebuildContent(
    frontmatter: any,
    sections: Map<string, string>
  ): string {
    let content = '';
    for (const [title, body] of sections.entries()) {
      content += `# ${title}\n${body}\n\n`;
    }
    return this.parser.serialize({ frontmatter, content: content.trim() });
  }

  private async compressWithLLM(
    content: string,
    targetTokens: number
  ): Promise<string> {
    const prompt = `Compress the following AgentState document to approximately ${targetTokens} tokens while preserving all critical information, structure, and YAML frontmatter. Maintain the same format and sections.

${content}

Compressed version:`;

    return this.llmProvider.generate(prompt, {
      maxTokens: targetTokens * 2,
      temperature: 0.3,
    });
  }
}
