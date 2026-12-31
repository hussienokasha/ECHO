# ADR-005: Real-Time Communication Strategy

**Project:** ECHO  
**Status:** Proposed  
**Date:** 2026-12-29  
**Decision Category:** Communication Architecture  
**Decision Scope:** Real-Time Messaging and Presence

---

## 1. Context

ECHO requires real-time communication for interactive social features.

Expected capabilities include:

- Message delivery.
- Online and offline presence.
- Typing indicators.
- Connection lifecycle management.
- Real-time conversation updates.

The communication mechanism must integrate with the Node.js backend and Angular frontend.

## 2. Decision Drivers

The selected strategy should:

1. Support bidirectional communication.
2. Support authenticated connections.
3. Provide low-latency message delivery.
4. Handle connection interruptions.
5. Support multiple concurrent connections.
6. Integrate with Angular and Node.js.
7. Support authorization of real-time events.
8. Allow future horizontal scaling.
9. Avoid unnecessary infrastructure complexity.
10. Provide reliable message synchronization.

## 3. Considered Options

### Option A: WebSocket

**Advantages:**

- Full-duplex communication.
- Low communication overhead after connection establishment.
- Suitable for messaging and presence.
- Broad ecosystem support.

**Disadvantages:**

- Connection lifecycle management is required.
- Reconnection and synchronization need explicit design.
- Scaling across multiple backend instances requires coordination.

### Option B: Socket.IO

**Advantages:**

- Event-based communication model.
- Built-in reconnection support.
- Rooms and namespaces.
- Useful transport fallback mechanisms.
- Mature Node.js and browser ecosystem.

**Disadvantages:**

- Additional abstraction and dependency.
- Client and server must follow compatible protocol implementations.
- Horizontal scaling requires appropriate adapter and infrastructure decisions.

### Option C: Server-Sent Events

**Advantages:**

- Simple server-to-client event streaming.
- Uses standard HTTP infrastructure.
- Suitable for one-way event delivery.

**Disadvantages:**

- Does not provide native bidirectional communication.
- Client-to-server operations require separate HTTP requests.

### Option D: HTTP Polling

**Advantages:**

- Simple implementation.
- Uses existing HTTP infrastructure.

**Disadvantages:**

- Higher request overhead.
- Less suitable for frequent real-time updates.
- Delivery latency depends on polling frequency.

## 4. Proposed Decision

Adopt **bidirectional WebSocket-based communication** as the preferred real-time architecture.

Socket.IO is a candidate implementation and should be evaluated before the implementation technology is finalized.

Real-time functionality should initially be integrated into the Backend API process rather than deployed as a separate service.

## 5. Communication Guidelines

If approved:

### 5.1 Authentication

- Real-time connections must be authenticated.
- Connection identity must be verified server-side.
- Expired or invalid authentication must be handled securely.

### 5.2 Authorization

- Every sensitive event must be authorized.
- Conversation access must be verified before message delivery.
- Presence visibility rules must be respected.
- Clients must not be trusted to determine recipient permissions.

### 5.3 Messaging

- Persist messages before considering them successfully accepted.
- Define message identifiers.
- Define acknowledgment semantics.
- Handle duplicate submissions.
- Define retry and recovery behavior.
- Support synchronization after reconnection.

### 5.4 Presence

- Track connection lifecycle.
- Handle unexpected disconnections.
- Support multiple active connections.
- Define presence expiration.
- Respect user privacy settings.

### 5.5 Event Contracts

Real-time events must have documented contracts, including:

- Event name.
- Payload structure.
- Sender requirements.
- Authorization requirements.
- Expected response or acknowledgment.
- Failure behavior.

## 6. Consequences

### Positive Consequences

- Suitable communication model for messaging.
- Support for presence and typing indicators.
- Responsive user experience.
- Potential for future horizontal scaling.

### Negative Consequences

- Persistent connection management.
- More complex authorization and lifecycle handling.
- Additional testing requirements.
- Distributed coordination may become necessary when scaling.

## 7. Rejected Alternatives

**Server-Sent Events:** Not selected as the primary mechanism because ECHO requires bidirectional communication.

**HTTP Polling:** Not selected because it is less suitable for frequent interactive updates.

**Raw WebSocket versus Socket.IO:** The final library choice remains pending technical evaluation.

## 8. Implementation Implications

If approved:

- Define real-time event contracts.
- Establish connection authentication.
- Implement event-level authorization.
- Define reconnection behavior.
- Define message acknowledgment and synchronization.
- Test concurrent connections.
- Evaluate scaling requirements.
- Keep business rules in application/domain services rather than inside transport handlers.

## 9. Review Triggers

Reconsider this decision if:

- Real-time workloads change substantially.
- Scaling requirements require dedicated infrastructure.
- Operational constraints favor another protocol.
- Reliability or latency targets cannot be achieved.

## 10. Related Documents

- `docs/architecture/component-diagram.md`
- `docs/architecture/deployment-diagram.md`
- `docs/architecture/data-flow-diagram.md`
- `docs/architecture/decisions/ADR-001-architecture-style.md`
- `docs/requirements/functional-requirements.md`
- `docs/requirements/non-functional-requirements.md`

---

**ADR Status:** Proposed — Awaiting Review and Approval  
**Approval Date:** Pending