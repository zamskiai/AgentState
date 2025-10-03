/**
 * Custom error classes for AgentState
 */

export class AgentStateError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly suggestion?: string
  ) {
    super(message);
    this.name = 'AgentStateError';
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AgentStateError {
  constructor(message: string, suggestion?: string) {
    super(message, 'VALIDATION_ERROR', suggestion);
    this.name = 'ValidationError';
  }
}

export class TokenBudgetError extends AgentStateError {
  constructor(
    public readonly current: number,
    public readonly budget: number
  ) {
    super(
      `Token budget exceeded: ${current} tokens used, budget is ${budget}`,
      'TOKEN_BUDGET_EXCEEDED',
      'Try reducing context sources or increasing budget'
    );
    this.name = 'TokenBudgetError';
  }
}

export class StorageError extends AgentStateError {
  constructor(message: string, suggestion?: string) {
    super(message, 'STORAGE_ERROR', suggestion);
    this.name = 'StorageError';
  }
}

export class GenerationError extends AgentStateError {
  constructor(message: string, suggestion?: string) {
    super(message, 'GENERATION_ERROR', suggestion);
    this.name = 'GenerationError';
  }
}
