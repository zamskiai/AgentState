import type { AgentState } from '@agentstate/schema';
import type {
  IStorage,
  IEmbeddingStore,
  ILLMProvider,
  GenerationContext,
} from '../types/interfaces.js';
import { MarkdownParser } from '../parser/markdown.js';
import { Validator } from '../validator/index.js';
import { Optimizer } from '../optimizer/index.js';

/**
 * Generates AgentState.md files from prompts using context and optimization
 */
export class Generator {
  private parser: MarkdownParser;
  private validator: Validator;
  private optimizer: Optimizer;

  constructor(
    private storage: IStorage,
    private embeddings: IEmbeddingStore,
    private llmProvider: ILLMProvider
  ) {
    this.parser = new MarkdownParser();
    this.validator = new Validator(llmProvider);
    this.optimizer = new Optimizer(llmProvider);
  }

  /**
   * Generate a new AgentState from a prompt
   */
  async generate(context: GenerationContext): Promise<AgentState> {
    // 1. Find similar agents for context
    const similarAgents = await this.findSimilarAgents(context.prompt, 3);

    // 2. Build generation prompt
    const generationPrompt = this.buildGenerationPrompt(
      context,
      similarAgents
    );

    // 3. Generate via LLM
    const systemPrompt = context.systemPrompt ||
      'You are an expert at creating AgentState.md files. Generate clear, concise, and actionable agent specifications.';

    const rawContent = await this.llmProvider.generate(generationPrompt, {
      maxTokens: context.tokenBudget * 2,
      temperature: 0.7,
      systemPrompt,
    });

    // 4. Parse and validate
    let agentState = this.parser.parse(rawContent);
    const validation = await this.validator.validate(rawContent);

    if (!validation.valid) {
      throw new Error(
        `Generated invalid AgentState: ${validation.errors
          .map((e) => e.message)
          .join(', ')}`
      );
    }

    // 5. Optimize if needed
    if (
      validation.tokenCount &&
      validation.tokenCount > context.tokenBudget
    ) {
      const optimized = await this.optimizer.optimize(
        rawContent,
        context.tokenBudget,
        'balanced'
      );
      agentState = this.parser.parse(optimized.content);
    }

    return agentState;
  }

  private async findSimilarAgents(
    prompt: string,
    limit: number
  ): Promise<AgentState[]> {
    try {
      const results = await this.embeddings.search(prompt, limit);
      const agents: AgentState[] = [];

      for (const result of results) {
        try {
          const content = await this.storage.read(result.metadata.path);
          agents.push(this.parser.parse(content));
        } catch {
          // Skip agents that can't be read
          continue;
        }
      }

      return agents;
    } catch {
      // No embeddings available yet
      return [];
    }
  }

  private buildGenerationPrompt(
    context: GenerationContext,
    similarAgents: AgentState[]
  ): string {
    let prompt = `Generate an AgentState.md file for the following request:\n\n${context.prompt}\n\n`;

    prompt += `Requirements:
- Status: ${context.status}
- Token Budget: ${context.tokenBudget}
${context.alwaysInclude ? `- Always Include: ${context.alwaysInclude.join(', ')}\n` : ''}

`;

    if (similarAgents.length > 0) {
      prompt += `Here are similar agent specifications for context:\n\n`;
      for (const agent of similarAgents) {
        prompt += `---\n${agent.frontmatter.agent.name}: ${agent.frontmatter.agent.description}\n`;
        if (agent.frontmatter.always_include) {
          prompt += `Always Include: ${agent.frontmatter.always_include.join(', ')}\n`;
        }
      }
      prompt += `---\n\n`;
    }

    const sections = context.sections || [
      'Purpose',
      'User Stories',
      'Architecture',
      'Guardrails',
      'Implementation Notes'
    ];

    prompt += `Generate a complete AgentState.md file with:

1. YAML frontmatter (between --- delimiters) with this EXACT structure:

---
agent:
  name: "agent-name-in-kebab-case"
  version: "1.0.0"
  description: "Brief description (10-200 chars)"
  status: "${context.status}"
performance:
  token_budget: ${context.tokenBudget}
---

IMPORTANT:
- The 'name' must be lowercase kebab-case (e.g., "simple-calc", not "SimpleCalc")
- The 'status' field goes INSIDE the agent object, not at root level
- Do NOT wrap output in markdown code fences

2. Markdown sections after frontmatter:
${sections.map(s => `   - ${s}`).join('\n')}

3. Clear, actionable content optimized for the token budget

${context.customInstructions ? `ADDITIONAL REQUIREMENTS:\n${context.customInstructions}\n\n` : ''}Generate the AgentState.md file now:
`;

    return prompt;
  }
}
