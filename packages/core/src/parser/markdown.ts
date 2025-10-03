import matter from 'gray-matter';
import type { AgentState, AgentStateFrontmatter } from '@agentstate/schema';
import { ValidationError } from '../types/errors.js';

/**
 * Parse AgentState.md file into structured format
 */
export class MarkdownParser {
  /**
   * Parse markdown with YAML frontmatter
   */
  parse(content: string): AgentState {
    try {
      // Remove markdown code fences if present (LLMs sometimes add these)
      let cleanContent = content.trim();
      if (cleanContent.startsWith('```markdown') || cleanContent.startsWith('```md')) {
        cleanContent = cleanContent.replace(/^```(markdown|md)\n/, '');
        cleanContent = cleanContent.replace(/\n```$/, '');
      } else if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.replace(/^```\n/, '');
        cleanContent = cleanContent.replace(/\n```$/, '');
      }

      const { data, content: markdown } = matter(cleanContent);

      return {
        frontmatter: data as AgentStateFrontmatter,
        content: markdown.trim(),
      };
    } catch (error) {
      throw new ValidationError(
        `Failed to parse markdown: ${(error as Error).message}`,
        'Ensure YAML frontmatter is properly formatted between --- delimiters'
      );
    }
  }

  /**
   * Serialize AgentState back to markdown
   */
  serialize(agentState: AgentState): string {
    return matter.stringify(agentState.content, agentState.frontmatter);
  }

  /**
   * Extract sections from markdown content
   */
  extractSections(content: string): Map<string, string> {
    const sections = new Map<string, string>();
    const lines = content.split('\n');
    let currentSection = '';
    let currentContent: string[] = [];

    for (const line of lines) {
      if (line.startsWith('# ')) {
        // Save previous section
        if (currentSection) {
          sections.set(currentSection, currentContent.join('\n').trim());
        }
        // Start new section
        currentSection = line.substring(2).trim();
        currentContent = [];
      } else if (currentSection) {
        currentContent.push(line);
      }
    }

    // Save last section
    if (currentSection) {
      sections.set(currentSection, currentContent.join('\n').trim());
    }

    return sections;
  }
}
