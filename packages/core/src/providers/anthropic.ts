import Anthropic from '@anthropic-ai/sdk';
import type { ILLMProvider, GenerateOptions } from '../types/interfaces.js';
import { GenerationError } from '../types/errors.js';

/**
 * Anthropic Claude provider implementation
 */
export class AnthropicProvider implements ILLMProvider {
  private client: Anthropic;
  private model: string;

  constructor(apiKey: string, model: string = 'claude-3-5-sonnet-20241022') {
    this.client = new Anthropic({ apiKey });
    this.model = model;
  }

  async generate(prompt: string, options: GenerateOptions): Promise<string> {
    try {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: options.maxTokens || 4096,
        temperature: options.temperature || 0.7,
        system: options.systemPrompt,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        stop_sequences: options.stopSequences,
      });

      const content = response.content[0];
      if (content.type === 'text') {
        return content.text;
      }

      throw new GenerationError('Unexpected response format from Claude');
    } catch (error) {
      throw new GenerationError(
        `Claude generation failed: ${(error as Error).message}`,
        'Check your API key and network connection'
      );
    }
  }

  async embed(_text: string): Promise<number[]> {
    // Note: Anthropic doesn't provide embeddings API yet
    // This would need to use a different provider or wait for Anthropic's embedding API
    throw new Error(
      'Anthropic embeddings not yet supported. Use OpenAI or local embeddings.'
    );
  }

  countTokens(text: string): number {
    // Rough approximation: ~4 characters per token for Claude
    // For production, use the official tokenizer
    return Math.ceil(text.length / 4);
  }
}
