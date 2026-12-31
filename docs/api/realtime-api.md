# ECHO — Real-Time Communication API

- **Document Status:** Draft
- **Version:** 0.1
- **Communication Model:** WebSocket-based
- **Related ADR:** ADR-005
- **Implementation Technology:** Pending Selection

---

## 1. Purpose

This document defines the proposed real-time communication contract for ECHO.

It describes the responsibilities, connection lifecycle, event categories, authentication requirements, and delivery expectations of the real-time layer.

The exact WebSocket library and protocol implementation remain subject to ADR-005.

## 2. Real-Time Responsibilities

The real-time layer is responsible for delivering time-sensitive application events.

Expected responsibilities include:

- Message delivery notifications.
- Conversation-related events.
- Presence updates.
- Connection lifecycle management.
- Reconnection support.
- Authenticated event subscriptions.

REST remains responsible for standard resource retrieval and management.

WebSocket communication complements the REST API and does not replace persistent message storage.

## 3. Architecture

The real-time gateway is initially expected to operate within the backend application.

It is a logical responsibility and does not imply a separate microservice.

The real-time layer must integrate with:

- Authentication.
- Authorization.
- Conversation management.
- Messaging.
- Presence.
- Application services.
- Data-access infrastructure.

Business rules must not be duplicated independently inside WebSocket event handlers.

## 4. Connection Lifecycle

The expected connection lifecycle is:

1. Client establishes a WebSocket connection.
2. Server authenticates the connection.
3. Server associates the connection with the authenticated user.
4. Client subscribes to permitted real-time resources where required.
5. Server authorizes requested subscriptions.
6. Events are exchanged.
7. Connection is closed or invalidated when necessary.

The exact handshake and authentication mechanism remain pending.

## 5. Authentication

Every authenticated real-time connection must be associated with a valid user identity.

The implementation must consider:

- Credential validation.
- Session expiration.
- Session revocation.
- Connection authentication.
- Secure credential transport.
- Unauthorized connection rejection.

Authentication credentials must not be exposed in URLs or application logs.

## 6. Authorization

Authentication alone does not grant access to all real-time events.

The server must verify:

- Conversation membership.
- Resource visibility.
- Event subscription permissions.
- Sender permissions.
- Applicable privacy settings.

Clients must not be allowed to subscribe to arbitrary users or conversations without authorization.

## 7. Event Naming

Event names should use consistent lowercase names with dot-separated resource and action identifiers.

Proposed examples:

```text
message.created
message.updated
message.deleted

conversation.created
conversation.updated
conversation.participant.joined
conversation.participant.left

presence.updated

connection.ready
connection.error
```

These names are provisional and must be finalized during event contract design.

## 8. Event Envelope

Real-time events should follow a consistent envelope.

Illustrative structure:

```json
{
  "event": "message.created",
  "eventId": "event-id",
  "occurredAt": "2026-12-29T12:00:00.000Z",
  "data": {
    "conversationId": "conversation-id",
    "messageId": "message-id"
  }
}
```

The envelope should provide:

- Event name.
- Unique event identifier.
- Event occurrence timestamp.
- Event-specific payload.

Only the minimum data necessary for the event should be transmitted.

Sensitive information must not be included unless explicitly required and authorized.

## 9. Message Events

The real-time layer may publish events for:

### message.created

Indicates that a message has been persisted and is available to authorized conversation participants.

### message.updated

Indicates an authorized message modification, if message editing is supported.

### message.deleted

Indicates that a message has been deleted or made unavailable according to the approved deletion policy.

Message persistence must be completed before the system reports successful durable message creation.

WebSocket delivery must not be treated as proof of database persistence.

## 10. Conversation Events

Proposed conversation events include:

- `conversation.created`
- `conversation.updated`
- `conversation.participant.joined`
- `conversation.participant.left`

Events must be delivered only to authorized participants.

The exact event set depends on final conversation domain rules.

## 11. Presence Events

The real-time layer may publish:

- `presence.updated`

Presence events should represent permitted presence information.

The implementation must consider:

- Connection establishment.
- Disconnection.
- Multiple active connections.
- Reconnection.
- Presence visibility.
- Stale connection cleanup.

Presence state must not be assumed to be perfectly accurate at every instant.

The authoritative presence policy and persistence strategy remain subject to detailed design.

## 12. Message Delivery Semantics

The system must distinguish between:

- Message accepted by the API.
- Message persisted in the database.
- Event emitted by the backend.
- Event delivered to a connected client.
- Event acknowledged by a client, if acknowledgments are supported.

Successful WebSocket transmission does not guarantee that a recipient has read the message.

The final delivery guarantee and acknowledgment model remain undecided.

## 13. Reconnection and Synchronization

Clients must be able to recover from temporary connection loss.

The expected recovery process includes:

1. Re-establish the connection.
2. Re-authenticate if required.
3. Restore authorized subscriptions.
4. Retrieve missed persistent data through REST APIs.
5. Resume real-time event processing.

Persistent message history must remain available independently of WebSocket connection state.

The exact event replay and synchronization mechanism remains pending.

## 14. Ordering and Duplicate Events

The implementation must consider:

- Event ordering.
- Duplicate delivery.
- Reconnection-related duplicate events.
- Delayed events.
- Concurrent message creation.

Clients should be able to identify events through unique event identifiers.

Message ordering must rely on persistent message data and its defined ordering contract, not solely on arrival order over the network.

## 15. Failure Handling

The real-time layer must handle:

- Invalid authentication.
- Unauthorized subscriptions.
- Expired sessions.
- Connection interruptions.
- Server-side failures.
- Invalid event payloads.
- Excessive connection attempts.
- Rate-limit violations.

Errors must follow a documented real-time error format.

Sensitive internal information must not be exposed.

## 16. Scalability

The initial architecture may run real-time responsibilities inside the backend process.

If multiple backend instances are introduced, the architecture must address:

- Cross-instance event distribution.
- Connection routing.
- Presence consistency.
- Shared session information.
- Event delivery coordination.

A dedicated message broker or distributed adapter may be introduced when justified.

Redis is a possible future infrastructure candidate, not an approved dependency for the initial implementation.

## 17. Security Requirements

The implementation must consider:

- Secure WebSocket connections in production.
- Authentication during connection establishment.
- Authorization for every protected subscription.
- Input validation.
- Connection and event rate limiting.
- Origin validation.
- Session expiration and revocation.
- Safe event payloads.
- Prevention of unauthorized event injection.
- Resource cleanup.

## 18. Deferred Decisions

- WebSocket library selection.
- Connection authentication mechanism.
- Subscription protocol.
- Event acknowledgment.
- Delivery guarantees.
- Event replay.
- Ordering guarantees.
- Duplicate event handling.
- Presence storage.
- Multi-instance event distribution.
- Rate limits.
- Heartbeat and timeout configuration.
- Real-time monitoring.

## 19. Related Documents

- `api-overview.md`
- `api-endpoints.md`
- `authentication-and-authorization.md`
- `error-handling.md`
- `docs/architecture/decisions/ADR-005-real-time-communication.md`
- `docs/architecture/decisions/ADR-006-authentication-and-session-management.md`
- `docs/requirements/functional-requirements.md`
- `docs/requirements/privacy-requirements.md`

## 20. Document Governance

This document defines the proposed real-time API contract.

The final implementation must be aligned with the accepted real-time architecture decision and the approved messaging and presence requirements.