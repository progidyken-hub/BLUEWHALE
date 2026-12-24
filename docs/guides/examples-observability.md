# Example Applications Observability & Readiness Guide

## Health & Readiness Probes
- `/healthz` reports liveness of the HTTP process.
- `/readyz` verifies downstream RPC and database connectivity before accepting traffic.

## Structured JSON Audit Output
- Compliance and exchange examples emit single-line JSON logs containing `timestamp`, `level`, `requestId`, and `routingOutcome`.
