# Getting Started with AgentState

This guide will walk you through setting up AgentState and creating your first agent.

## Prerequisites

- Node.js 18 or higher
- pnpm (recommended) or npm
- An Anthropic API key

## Installation

### From npm (when published)

```bash
npm install -g @agentstate/cli
```

### From source (development)

```bash
git clone https://github.com/yourusername/agentstate.git
cd agentstate
pnpm install
pnpm build
cd packages/cli
npm link
```

## Setup Your Project

### 1. Initialize AgentState

```bash
cd your-project
agentstate init
```

You'll be prompted for:
- Project name
- Description
- Default token budget
- Optimization strategy

This creates:
- `.agentstate/` directory with configuration
- `agentstate/agents/` for agent files
- `agentstate/templates/` for custom templates

### 2. Configure API Key

AgentState uses Anthropic's Claude for generation:

```bash
export ANTHROPIC_API_KEY=your-key-here
```

Or add to your `.env` file:

```bash
echo "ANTHROPIC_API_KEY=your-key" >> .env
```

## Create Your First Agent

### Using Natural Language

```bash
agentstate new "Email notification service that sends welcome emails to new users"
```

AgentState will:
1. Search for similar agents in your project
2. Use their patterns as context
3. Generate a complete AgentState.md file
4. Optimize it to fit your token budget
5. Validate the schema

### Review the Generated File

```bash
cat agentstate/agents/email-notification-service.md
```

You'll see:
- YAML frontmatter with metadata
- Structured sections (Purpose, Architecture, etc.)
- Guardrails and best practices

### Customize It

Edit the file to add:
- Specific implementation details
- Your team's conventions
- Integration requirements
- Performance targets

## Validate Your Agents

Run the linter to check:
- Schema compliance
- Token budget
- Secret detection
- Best practices

```bash
agentstate lint
```

Fix any errors or warnings before committing.

## Use Your Agent

### Export to Claude Format

```bash
agentstate export agentstate/agents/email-notification-service.md \
  --format=claude \
  --output=CLAUDE.md
```

### Use in Your Workflow

1. Copy the content to your AI chat
2. Or integrate with your deployment pipeline
3. Or use as context for code generation

## Best Practices

### 1. Version Control

Commit your agents to git:

```bash
git add agentstate/
git commit -m "Add email notification agent"
```

### 2. Review in PRs

Treat agent changes like code:
- Review diffs
- Discuss design decisions
- Test before merging

### 3. Keep Agents Focused

Each agent should:
- Do one thing well
- Have clear boundaries
- Be independently testable

### 4. Maintain Token Budget

- Start with 4000 tokens
- Reduce if too verbose
- Use `agentstate lint` to check usage

### 5. Use Always Include

Add project-wide rules to `.agentstate/config.yaml`:

```yaml
always_include:
  - Use TypeScript strict mode
  - Include correlation_id in logs
  - Handle errors gracefully
```

## Next Steps

- Explore [examples/](../examples/) for inspiration
- Read about [optimization strategies](optimization.md)
- Learn about [token management](tokens.md)
- Set up [git hooks](git-hooks.md)

## Troubleshooting

### "API key not set"

Make sure `ANTHROPIC_API_KEY` is exported:

```bash
echo $ANTHROPIC_API_KEY
```

### "Token budget exceeded"

Run the optimizer:

```bash
agentstate optimize agentstate/agents/your-agent.md
```

Or increase the budget in the frontmatter:

```yaml
performance:
  token_budget: 6000
```

### "Schema validation failed"

Check the error message and fix the YAML:

```bash
agentstate lint agentstate/agents/your-agent.md
```

## Getting Help

- Check the [FAQ](faq.md)
- Browse [examples](../examples/)
- Open an [issue](https://github.com/yourusername/agentstate/issues)
