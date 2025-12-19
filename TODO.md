# Project TODO (Execution-First Plan)

## Phase 0 – Repo & Infra (30–45 min)

* [X] Initialize repo (Node + TS)
* [X] Setup linting + formatting (ESLint, Prettier)
* [X] Add Docker + docker-compose
  * [X] Redis
  * [X] PostgreSQL
* [X] Setup env config (`dotenv`, typed config loader)
* [X] Add `pnpm` or `npm` lockfile

## Phase 1 – Core Domain Modeling (45–60 min)

* [X] Define **OrderState enum**
  * `pending | routing | building | submitted | confirmed | failed`
* [X] Define core domain types:
  * `Order`
  * `Quote`
  * `ExecutionResult`
  * `Provider`
* [X] Define state transition rules (pure functions)
* [X] Define domain errors (`RoutingError`, `ExecutionError`)
* [X] Tests

## Phase 2 – Persistence Layer (45–60 min)

* [X] Setup DB connection (Prisma / Drizzle / Knex)
* [X] Orders table
* [X] OrderEvents table (audit trail)
* [X] Failure metadata storage
* [X] Repository layer
  * `createOrder`
  * `updateOrderState`
  * `appendOrderEvent`
  * `getOrderById`
* [X] Tests

## Phase 3 – Mock Provider Implementations (45 min)

* [X] Create Provider interface
* [X] Implement:
  * `RaydiumMockProvider`
  * `MeteoraMockProvider`
* [X] Simulate:
  * latency
  * price variance
  * deterministic failures
* [X] Add provider comparison logic (router)
* [X] Tests

## Phase 4 – Queue & Worker System (60–75 min)

* [ ] Setup BullMQ
* [ ] Define queue concurrency (≤10 workers)
* [ ] Implement worker:
  * routing
  * building
  * execution
* [ ] Add retry logic with exponential backoff (≤3)
* [ ] Emit domain events on every state change

## Phase 5 – WebSocket Event Streaming (45–60 min)

* [ ] Setup Fastify WS
* [ ] Implement connection registry (orderId → sockets)
* [ ] Subscribe WS to domain events
* [ ] Emit lifecycle updates in real time
* [ ] Handle reconnects gracefully (best-effort)

## Phase 6 – HTTP API Layer (30–45 min)

* [ ] POST `/api/orders/execute`
* [ ] Validate input
* [ ] Create order + enqueue job
* [ ] Return `orderId`
* [ ] Upgrade same connection to WebSocket

## Phase 7 – Tests (Important) (90–120 min)

* [ ] Unit tests
  * routing logic
  * state transitions
  * retry behavior
* [ ] Integration tests
  * queue execution
  * WebSocket lifecycle
* [ ] Failure tests
  * provider failure
  * retry exhaustion

## Phase 8 – Docs & Demo (45–60 min)

* [ ] README
  * architecture
  * order lifecycle
  * why market order
  * extension points
* [ ] Postman collection
* [ ] Demo script (for video)
* [ ] Deployment (Render / Fly / Railway)
