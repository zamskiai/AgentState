# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

We take security seriously. If you discover a security vulnerability in AgentState, please report it privately.

**Please do not report security vulnerabilities through public GitHub issues.**

### How to Report

Email security concerns to: [your-email@example.com]

Include:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

### What to Expect

- **Acknowledgment**: Within 48 hours
- **Initial assessment**: Within 1 week
- **Status updates**: Every 7 days until resolved
- **Disclosure timeline**: Coordinated disclosure after fix is released

### Security Considerations

AgentState is a local-first CLI tool that:
- Stores data locally (no cloud sync)
- Uses local SQLite database
- Requires API keys via environment variables

**Best Practices:**
- Never commit API keys to version control
- Use `.env` files (excluded by .gitignore)
- Review generated agent files before committing
- Run `agentstate lint` to detect secrets in agent files
- Use file permissions to protect `.agentstate/` directory

### Known Security Features

- Secret detection in agent files
- Token counting to prevent excessive API usage
- Schema validation to prevent injection attacks
- Local-only operation (no data leaves your machine except API calls)

### Dependencies

We regularly update dependencies to patch security vulnerabilities. Run:

```bash
pnpm audit
```

To check for known vulnerabilities in dependencies.

## Security Hall of Fame

Contributors who responsibly disclose security issues will be acknowledged here (with their permission).
