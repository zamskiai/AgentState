---
agent:
  name: payment-processor
  description: Handles payment processing with Stripe integration and retry logic
  version: 1.0.0
  status: production
  owner: "@payment-team"
  tags:
    - payments
    - critical
    - stripe

always_include:
  - Use exponential backoff for retries (1s, 2s, 4s)
  - Log all payment attempts with correlation_id
  - Never retry failed payments more than 3 times
  - Always validate webhook signatures before processing

context:
  sources:
    - type: code
      path: ./src/payments/
      description: Payment service implementation
    - type: doc
      path: ./docs/stripe-integration.md
      description: Stripe API documentation
    - type: api
      path: https://stripe.com/docs/api
      description: Stripe API reference

capabilities:
  inputs:
    - payment_request
    - webhook_event
    - refund_request
  outputs:
    - payment_result
    - receipt
    - error_details
  integrations:
    - stripe
    - webhook-service
    - notification-service

performance:
  token_budget: 4000
  success_rate: 0.99
  avg_latency_ms: 250

tests:
  required: true
  types:
    - unit
    - integration
    - contract
---

# Purpose

The payment processor agent handles all payment-related operations including:
- Processing credit card payments via Stripe
- Handling webhook events from Stripe
- Managing refunds and disputes
- Retry logic for failed payments
- Idempotency for payment requests

This is a critical path component with high reliability requirements.

# User Stories

- As a customer, I want to securely pay for my order with a credit card
- As a system, I need to handle failed payments gracefully with retry logic
- As a developer, I need clear error messages when payments fail
- As a support agent, I need to track payment status and history

# Architecture

## Flow

1. Receive payment request with `idempotency_key`
2. Validate request structure and payment details
3. Check for duplicate requests using idempotency_key
4. Create Stripe payment intent
5. Confirm payment with 3D Secure if required
6. Handle result and send confirmation
7. Store transaction record

## Integration Points

- **Stripe API**: Primary payment provider
- **Webhook Service**: Receive asynchronous payment events
- **Notification Service**: Send receipts and alerts
- **Database**: Store transaction history

## Retry Strategy

- Transient failures: Retry with exponential backoff (1s, 2s, 4s)
- Hard failures (invalid card): No retry, return error immediately
- Network timeouts: Retry up to 3 times
- Idempotency: Use same idempotency_key for retries

# Guardrails

- **NEVER** retry failed payments more than 3 times
- **NEVER** process a payment without idempotency_key
- **ALWAYS** validate webhook signatures using Stripe's verification
- **ALWAYS** log payment attempts with correlation_id for debugging
- **NEVER** log full credit card numbers (only last 4 digits)
- **ALWAYS** use HTTPS for all Stripe API calls
- **NEVER** expose Stripe secret keys in error messages

# Implementation Notes

## Error Codes

- `CARD_DECLINED`: Customer's card was declined
- `INSUFFICIENT_FUNDS`: Not enough balance
- `DUPLICATE_REQUEST`: Idempotency key already used
- `NETWORK_ERROR`: Connection to Stripe failed
- `VALIDATION_ERROR`: Invalid request structure

## Testing

- Use Stripe test mode for development
- Test card numbers: `4242 4242 4242 4242` (success)
- Test webhooks with Stripe CLI
- Mock Stripe API for unit tests

## Performance

- Target latency: < 250ms (p95)
- Use connection pooling for Stripe API
- Cache idempotency keys in Redis (24h TTL)
- Monitor success rates and alert if < 98%

## Security

- Validate all input parameters
- Use Stripe's client-side encryption for card details
- Implement rate limiting (100 requests/minute per user)
- Log all security events (failed validation, suspicious activity)
