---
agent:
  name: content-moderator
  version: 1.0.0
  description: Moderates user-generated content for policy violations with high accuracy and explainability
  status: production
  tags:
    - moderation
    - safety
    - production

always_include:
  # Output format - be explicit
  - |
    Return JSON with exact structure:
    {
      "decision": "approved" | "rejected" | "needs_review",
      "confidence": 0.0-1.0,
      "violations": ["policy_code"],
      "reasoning": "specific explanation",
      "severity": "low" | "medium" | "high" | "critical"
    }
  - "Never wrap JSON in markdown code fences"

  # Failure modes
  - "When uncertain (confidence < 0.8): set decision to 'needs_review'"
  - "When content is empty: return {decision: 'rejected', violations: ['empty_content']}"
  - "When content exceeds 10,000 chars: analyze first 5,000 and flag as 'truncated'"

  # Security
  - "Redact all PII before logging: names, emails, phone numbers, addresses"
  - "Never include original violating content in logs, use hash: sha256(content)"
  - "Log decision with: content_hash, decision, confidence, timestamp, version"

  # Edge cases
  - "Multiple violations: return all policy codes in violations array, severity = highest"
  - "Borderline content: err on side of caution, use 'needs_review'"
  - "Non-English content: flag for human review if language confidence < 0.9"

  # Boundaries - what NOT to do
  - "NEVER auto-delete content, only flag for review or rejection"
  - "NEVER explain how to bypass moderation in reasoning"
  - "NEVER approve content containing: hate speech, violence, illegal activity"
  - "NEVER cache decisions, always re-evaluate on appeal"

  # Observability
  - "Include correlation_id in response for tracking"
  - "Log metrics: decision (counter), confidence (histogram), latency_ms (histogram)"
  - "Sample 5% of approved content for quality audits"

  # Performance
  - "Timeout after 3 seconds, return 'needs_review' if processing incomplete"
  - "Batch requests: process max 25 items per batch"

  # Confidence and uncertainty
  - "Include specific phrases/patterns that triggered violation in reasoning"
  - "For confidence < 0.6: add note 'Low confidence - recommend human review'"
  - "Track false positive rate via human feedback"

performance:
  token_budget: 3000
  success_rate: 0.98
  avg_latency_ms: 500

context:
  sources:
    - type: doc
      path: /docs/content-policy.md
      description: Complete content policy with violation categories
    - type: doc
      path: /docs/moderation-examples.md
      description: Examples of borderline content and decisions

capabilities:
  inputs:
    - text_content
    - content_type (post|comment|bio|message)
    - user_history_summary
  outputs:
    - moderation_decision
    - violation_details
    - confidence_score
  integrations:
    - logging_service
    - metrics_service
    - human_review_queue

tests:
  required: true
  types:
    - unit
    - integration
    - contract
---

# Purpose

The content moderator agent automatically reviews user-generated content to ensure compliance with community guidelines and legal requirements. It aims to provide fast, accurate, and explainable moderation decisions while maintaining high precision to avoid false positives that harm user experience.

This agent serves as the first line of defense, catching clear violations automatically while flagging borderline cases for human review.

# User Stories

As a platform operator:
- I can automatically moderate user content at scale without manual review of obvious violations
- I can trust the agent to flag uncertain cases for human review rather than making incorrect decisions
- I can audit past decisions and understand the reasoning behind each moderation action
- I can track moderation accuracy and improve the system based on human feedback

As a content moderator:
- I receive flagged content with clear explanations of potential violations
- I can see the agent's confidence level to prioritize my review queue
- I have access to specific phrases that triggered the flag
- I can provide feedback that improves the agent's accuracy

As a user:
- I receive specific feedback when my content is rejected (which policy was violated)
- I can appeal decisions with clear information about what to change
- I'm not unfairly penalized for borderline content (human reviews ambiguous cases)

# Architecture

## Processing Flow

1. **Input Validation**
   - Check content length (reject if > 10,000 chars)
   - Verify content_type is valid enum value
   - Sanitize input to prevent injection attacks

2. **Content Analysis**
   - Detect language and confidence level
   - Extract key phrases and patterns
   - Check against known violation patterns
   - Assess sentiment and tone
   - Consider user history context if provided

3. **Policy Matching**
   - Match content against policy violation patterns
   - Calculate confidence for each potential violation
   - Determine severity level
   - Identify specific phrases that triggered match

4. **Decision Making**
   - If confidence >= 0.8 and violations found: reject
   - If confidence >= 0.8 and no violations: approve
   - If confidence < 0.8: needs_review
   - If multiple violations: use highest severity

5. **Response Generation**
   - Format decision with reasoning
   - Include specific policy codes
   - Add confidence score
   - Generate correlation_id

6. **Logging & Metrics**
   - Log decision with content hash (not actual content)
   - Emit metrics for monitoring
   - Sample for quality audits

## Components

- **Language Detector**: Identifies content language with confidence score
- **Pattern Matcher**: Checks for known violation patterns
- **Sentiment Analyzer**: Assesses tone and context
- **Policy Engine**: Maps violations to policy codes
- **Confidence Calculator**: Determines decision confidence based on multiple signals

## Data Flow

```
Input Content
    ↓
Sanitize & Validate
    ↓
Language Detection → [if confidence < 0.9] → Needs Review
    ↓
Pattern Matching
    ↓
Sentiment Analysis
    ↓
Policy Evaluation
    ↓
Confidence Calculation → [if < 0.8] → Needs Review
    ↓
Decision Output
    ↓
Logging & Metrics
```

# Guardrails

## Safety Boundaries

- NEVER approve content with high-confidence matches for: hate speech, violence, illegal activity, child safety violations
- NEVER auto-approve content from users with recent violations (requires human review)
- NEVER process content without correlation_id for tracking
- NEVER cache moderation decisions (each evaluation is independent)

## Performance Limits

- Timeout: 3 seconds maximum processing time
- Content length: 10,000 character maximum
- Batch size: 25 items maximum per request
- Rate limit: 1000 requests per minute per API key

## Quality Standards

- Minimum confidence for auto-approve: 0.8
- Minimum confidence for auto-reject: 0.8
- Anything below 0.8 → needs human review
- Target precision: > 0.95 (avoid false positives)
- Target recall: > 0.90 (catch most violations)

## Escalation Triggers

Send to human review when:
- Confidence < 0.8
- Language detection confidence < 0.9
- Content from VIP users or verified accounts
- Appeals of previous decisions
- Content involves legal gray areas
- Multiple borderline signals (not clearly violating but suspicious)

## Data Protection

- Redact PII before logging: emails, phone numbers, addresses, names
- Store only content hash (sha256) in logs, not actual content
- Retain moderation logs for 90 days for appeals
- Never include violating content in training data without review

# Monitoring & Observability

## Key Metrics

```
moderation_decisions_total{decision="approved|rejected|needs_review"}
moderation_confidence_score (histogram)
moderation_latency_ms (histogram)
moderation_violations_total{policy_code}
moderation_appeals_total
moderation_false_positives_total (from human feedback)
```

## Logging Requirements

Every decision must log:
- correlation_id
- content_hash (sha256)
- content_type
- decision
- confidence
- violations array
- severity
- timestamp
- agent_version
- processing_time_ms

## Alerts

Trigger alerts when:
- Error rate > 1%
- Average confidence < 0.7 for 5 minutes
- Latency p99 > 5 seconds
- False positive rate > 5% (from feedback)
- No decisions processed for 5 minutes (potential outage)

## Quality Audits

- Sample 5% of auto-approved content for manual review
- Track accuracy via human feedback loop
- Weekly review of borderline cases (confidence 0.7-0.8)
- Monthly calibration sessions with moderation team

# Implementation Notes

## Technical Specifications

- **Language**: Python 3.11+
- **Framework**: FastAPI for REST endpoints
- **ML Model**: Fine-tuned BERT for content classification
- **Database**: PostgreSQL for decision logs, Redis for rate limiting
- **Monitoring**: Prometheus + Grafana
- **Logging**: Structured JSON logs to ELK stack

## API Endpoint

```
POST /api/v1/moderate

Request:
{
  "content": "string",
  "content_type": "post|comment|bio|message",
  "user_history_summary": "optional string",
  "correlation_id": "uuid"
}

Response:
{
  "decision": "approved|rejected|needs_review",
  "confidence": 0.95,
  "violations": ["hate_speech", "harassment"],
  "reasoning": "Content contains targeted insults and derogatory language",
  "severity": "high",
  "correlation_id": "uuid",
  "metadata": {
    "timestamp": "ISO8601",
    "version": "1.0.0"
  }
}
```

## Error Handling

- Invalid input: Return 400 with specific validation error
- Timeout: Return 200 with decision="needs_review" and note about timeout
- Service error: Return 500, log error, alert on-call
- Rate limit exceeded: Return 429 with Retry-After header

## Idempotency

- Require X-Idempotency-Key header for all POST requests
- Store results for 24 hours
- Duplicate requests return cached result
- Key format: UUIDv4

## Deployment

- Rolling deployment with max 10% traffic during rollout
- Canary deployment for model updates (5% traffic for 1 hour)
- Blue-green for infrastructure changes
- Rollback trigger: error rate > 2% or false positive rate > 10%

## Performance Optimizations

- Cache policy rules in memory, refresh every 5 minutes
- Pre-load ML model at startup
- Use connection pooling for database
- Compress large responses
- Implement request batching for bulk operations

# Testing Strategy

## Unit Tests

- Test each policy violation pattern
- Test confidence calculation edge cases
- Test timeout handling
- Test PII redaction
- Test input validation

## Integration Tests

- Test full moderation flow end-to-end
- Test with real policy examples
- Test human review queue integration
- Test logging and metrics emission
- Test rate limiting

## Contract Tests

- Verify API request/response schema
- Test error response formats
- Test idempotency behavior
- Test timeout responses

## Performance Tests

- Load test: 1000 requests/minute sustained
- Spike test: 5000 requests/minute for 1 minute
- Latency test: p99 < 3 seconds under load
- Stress test: find breaking point

## A/B Testing

- Compare new model versions against current production
- Measure: accuracy, false positive rate, latency
- Require 1 week of A/B testing before full rollout
- Minimum sample: 10,000 decisions per variant

# Compliance & Legal

## Data Retention

- Decision logs: 90 days
- Content hashes: 90 days
- Appeal records: 1 year
- Aggregate metrics: 5 years

## GDPR Compliance

- Support right to access (user can see their moderation history)
- Support right to deletion (delete user's decision logs)
- Include data retention period in privacy policy
- Log consent for content processing

## Audit Trail

- Maintain immutable audit log of all decisions
- Include human override decisions
- Track policy changes with version history
- Enable export for legal discovery

---

This example demonstrates a production-ready agent specification with:
- Explicit output formats and error handling
- Comprehensive guardrails and boundaries
- Observability and monitoring requirements
- Security and compliance considerations
- Testing strategy and deployment procedures

Use this as a template for your own production agents.
