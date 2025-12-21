# Order Execution Engine (Backend Assignment)

This project is a backend-first implementation of an asynchronous order execution system.

Although the original assignment references Web3 concepts (DEXs, swaps, devnet), this implementation intentionally treats the problem as a **general backend systems design challenge**, focusing on reliability, async execution, and real-time observability rather than blockchain-specific logic.

> All external providers are mocked. No real blockchain integration exists.

## High-Level Overview

The system behaves like an order/job execution engine:

- Orders are created via an HTTP API.
- Execution happens asynchronously via a queue.
- Multiple providers are queried and compared.
- One provider is selected deterministically.
- Execution progresses through a well-defined lifecycle.
- State changes are streamed to clients via WebSockets.
- All states and failures are persisted.

## Mental Model (Non-Web3 Interpretation)

```bash
    | Assignment Term | Backend Interpretation     |
    |-----------------|----------------------------|
    | Order           | Job / Task                 |
    | DEX             | External Service Provider  |
    | Quote           | Cost / Price Estimate      |
    | Routing         | Provider selection logic   |
    | Execute swap    | Execute external operation |
    | txHash          | Execution ID               |
    | Devnet          | Test environment (mocked)  |
```

## Architecture

```bash
    HTTP API
    |
    | (enqueue)
    v
    BullMQ Queue --> Worker
    |
    | (domain events)
    v
    Order Executor
    |
    v
    State Machine + Persistence
    |
    v
    WebSocket Streaming
```

## Order Lifecycle

Each order moves through the following states:

1. `pending` – Order accepted
2. `routing` – Providers queried and compared
3. `building` – Execution prepared
4. `submitted` – Execution started
5. `confirmed` – Execution successful
6. `failed` – Execution failed (with reason)

State transitions are:

- validated
- persisted
- emitted as domain events
- streamed via WebSocket

## Technology Stack

- Node.js + TypeScript
- Fastify (HTTP + WebSocket)
- BullMQ + Redis (queue and workers)
- PostgreSQL (persistence)
- Docker (local infrastructure)
- Postman (manual testing)

## Running Locally

### Prerequisites

- Node.js v22+
- Docker + Docker Compose

### Start Infrastructure

```bash
    docker compose up -d
```

This starts:

- PostgreSQL
- Redis

### Install Dependencies

```bash
    pnpm install
    # Run the App
    pnpm dev
```

This starts:

- HTTP server
- WebSocket server
- Background worker

## Manual Testing (Postman)

A Postman collection is provided / can be created with the following flow:

1. GET `/health`

2. POST `/api/orders/execute`

3. Connect to `ws://localhost:3000/ws/orders/{orderId}`

4. Observe real-time lifecycle updates.

Order execution is intentionally asynchronous(and delayed).

### WebSocket Usage

This system streams order lifecycle updates via WebSocket.

- Endpoint: `ws://localhost:3000/ws/orders/{orderId}`

- Behavior:

  - On connection, the server immediately sends an order snapshot

  - Subsequent messages are emitted for each state transition

- Message Types:
  - Snapshot (on connect)

    ```json
    {
    "type": "order.snapshot",
    "payload": {
        "id": "uuid",
        "state": "pending"
        }
    }
    ```

  - State Change

    ```json
    {
    "type": "order.state.changed",
    "payload": {
        "orderId": "uuid",
        "from": "routing",
        "to": "building"
        }
    }
    ```

#### How to Test Manually

- Use Postman WebSocket client.
- Or any WS client (e.g. browser devtools, wscat)

> Demo is shown in the linked video

## Failure Handling

- Providers may fail or return invalid quotes
- Retries are applied with exponential backoff
- After retries are exhausted:
  - order is marked as failed
  - failure reason is persisted
  - failure is streamed via WebSocket

## Design Notes

- External providers are mocked with latency and variance
- WebSocket streaming is event-driven
- Execution logic is decoupled from transport
- System favors clarity and correctness over over-engineering

## Scope Decisions

### Implemented

- Async execution engine
- Provider routing
- Real-time WebSocket updates
- Persistence and audit trail
- Retry and failure handling

### Not Implemented

- Real blockchain transactions
- Wallets or key management
- Frontend UI
- Financial trading logic
