# Contributing to AgentState

Thank you for your interest in contributing to AgentState! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help others learn and grow

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm 8+
- Git

### Setup Development Environment

```bash
# Fork and clone the repo
git clone https://github.com/yourusername/agentstate.git
cd agentstate

# Install dependencies
pnpm install

# Build all packages
pnpm build

# Run tests
pnpm test

# Link CLI for local testing
cd packages/cli
npm link
cd ../..
```

## Project Structure

```
agentstate/
├── packages/
│   ├── @agentstate/schema    # JSON Schema definitions
│   ├── @agentstate/core      # Business logic (platform-agnostic)
│   └── @agentstate/cli       # CLI implementation
├── examples/                 # Example AgentState files
├── templates/                # Starter templates
└── docs/                     # Documentation
```

### Package Responsibilities

- **schema**: JSON Schema, TypeScript types, validation
- **core**: Generator, Validator, Optimizer, abstractions (IStorage, ILLMProvider)
- **cli**: CLI commands, FileStorage, SQLite embeddings, Anthropic provider

## Development Workflow

### 1. Create a Feature Branch

```bash
git checkout -b feature/your-feature-name
```

### 2. Make Your Changes

```bash
# Watch mode for live compilation
pnpm dev

# In another terminal, test your changes
agentstate --help
```

### 3. Write Tests

Add tests for your changes:

```typescript
// packages/core/src/yourfile.test.ts
import { describe, it, expect } from 'vitest';

describe('YourFeature', () => {
  it('should work correctly', () => {
    // Test implementation
  });
});
```

Run tests:

```bash
pnpm test
```

### 4. Lint and Format

```bash
pnpm lint
pnpm format
```

### 5. Commit Your Changes

Use conventional commits:

```bash
git commit -m "feat: add new feature"
git commit -m "fix: resolve bug in validator"
git commit -m "docs: update README"
```

Commit types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `test`: Tests
- `refactor`: Code refactoring
- `chore`: Maintenance

### 6. Push and Create PR

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

## PR Guidelines

### PR Title

Use conventional commit format:
- `feat: Add token analytics command`
- `fix: Handle empty agent files gracefully`
- `docs: Add examples for export command`

### PR Description

Include:
- What problem does this solve?
- What changes were made?
- How to test it?
- Any breaking changes?

Example:

```markdown
## Problem
Users can't see historical token usage trends.

## Solution
Added `agentstate analyze tokens` command that shows:
- Current usage vs budget
- Historical trends
- Top 5 token-heavy agents

## Testing
1. Run `agentstate analyze tokens`
2. Verify output shows correct data
3. Test with empty project

## Breaking Changes
None
```

## Architecture Guidelines

### Keep Core Package Platform-Agnostic

The `@agentstate/core` package should never depend on:
- Filesystem (use `IStorage` abstraction)
- Specific databases (use `IEmbeddingStore` abstraction)
- CLI-specific code (use `ILLMProvider` abstraction)

 **Good** (in core):
```typescript
export class Generator {
  constructor(
    private storage: IStorage,
    private embeddings: IEmbeddingStore,
    private llm: ILLMProvider
  ) {}
}
```

 **Bad** (in core):
```typescript
import fs from 'fs';  // Don't do this in core!
```

### Error Handling

Use custom error classes:

```typescript
import { AgentStateError } from '@agentstate/core';

throw new AgentStateError(
  'Clear error message',
  'ERROR_CODE',
  'Helpful suggestion for user'
);
```

### Token Awareness

Always consider token usage:
- Count tokens for content
- Respect token budgets
- Optimize when needed

## Testing Strategy

### Unit Tests

Test individual functions and classes:

```typescript
describe('Validator', () => {
  it('should detect missing required fields', async () => {
    // Test implementation
  });
});
```

### Integration Tests

Test command workflows:

```bash
# Test full CLI flow
agentstate init
agentstate new "Test agent"
agentstate lint
```

### What to Test

- Core business logic
- Error handling
- Edge cases
- Validation rules
- External API calls (use mocks)

## Adding New Commands

### 1. Create Command File

```typescript
// packages/cli/src/commands/mycommand.ts
import { Command } from 'commander';

export const myCommand = new Command('mycommand')
  .description('Description of command')
  .option('--flag', 'Flag description')
  .action(async (options) => {
    // Implementation
  });
```

### 2. Register in CLI

```typescript
// packages/cli/src/index.ts
import { myCommand } from './commands/mycommand.js';

program.addCommand(myCommand);
```

### 3. Add Tests

```typescript
// Test your command
```

### 4. Update Documentation

Add to README.md and docs/

## Documentation

### Code Comments

Use JSDoc for public APIs:

```typescript
/**
 * Validates AgentState content
 * @param content - Markdown content with YAML frontmatter
 * @returns Validation result with errors and warnings
 */
async validate(content: string): Promise<ValidationResult>
```

### README Updates

Update README.md when:
- Adding new commands
- Changing CLI interface
- Adding new features

### Examples

Add examples for new features:
```bash
# Good example showing typical usage
agentstate mycommand --flag value
```

## Release Process

Maintainers will handle releases:

1. Update versions in all package.json files
2. Update CHANGELOG.md
3. Create git tag
4. Publish to npm

## Questions?

- Open an issue for bugs
- Use discussions for questions
- Tag maintainers for urgent issues

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
