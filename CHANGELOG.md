# Changelog

All notable changes to AgentState will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- Token usage analytics
- Drift detection
- Pattern extraction
- Git hooks integration
- Web interface

## [0.1.0] - 2025-01-XX

### Added
- Initial release of AgentState CLI
- Core packages:
  - `@agentstate/schema`: JSON Schema definitions and TypeScript types
  - `@agentstate/core`: Platform-agnostic business logic
  - `@agentstate/cli`: CLI implementation
- Commands:
  - `agentstate init`: Initialize a new project
  - `agentstate new <prompt>`: Generate AgentState.md from prompt
  - `agentstate lint [path]`: Validate AgentState files
  - `agentstate export <file>`: Export to other formats (Claude, OpenAI, plain)
- Features:
  - Context-aware agent generation
  - Schema validation with JSON Schema v1
  - Token budget optimization
  - Secret detection
  - SQLite-based similarity search
  - Anthropic Claude integration
- Documentation:
  - README with quick start
  - Getting Started guide
  - Architecture documentation
  - Contributing guidelines
  - Example AgentState files
  - Templates

### Known Issues
- Simple embedding algorithm (will be improved)
- Approximate token counting (will use proper tokenizer)
- No file watching yet
- No git hooks integration yet

## Future Releases

### [0.2.0] - Q1 2025
- Token usage analytics
- Improved embeddings (OpenAI or local models)
- Drift detection (compare spec to code)
- Pattern extraction across agents
- Performance improvements

### [0.3.0] - Q2 2025
- Git hooks integration
- Dependency visualization
- Agent templates marketplace
- Multi-provider support (OpenAI, local models)
- Configuration management improvements

### [1.0.0] - Q3 2025
- Stable API
- Production-ready
- Web interface beta
- Team collaboration features
- Comprehensive test coverage
- Performance benchmarks

---

## Release Process

1. Update version in all package.json files
2. Update CHANGELOG.md
3. Commit: `git commit -m "chore: release v0.x.0"`
4. Tag: `git tag v0.x.0`
5. Push: `git push && git push --tags`
6. Publish to npm: `pnpm publish -r`
