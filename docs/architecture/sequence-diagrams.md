# ECHO — Sequence Diagrams

**Document Status:** Draft — Pending Architecture Review  
**Version:** 0.2  
**Diagram Type:** UML Sequence Diagrams  
**Diagram Source:** `docs/architecture/diagrams/sequence-diagrams.drawio`  
**Diagram Tool:** draw.io (diagrams.net)

---

## 1. Purpose

This document describes the time-ordered interactions between the ECHO client, the Modular Monolith backend, domain/application components, persistence infrastructure, and external storage capabilities.

It supports architecture validation, API and real-time design, security review, implementation planning, and integration testing. The diagrams describe logical responsibilities; they do not imply that each participant is a separately deployed service.

## 2. Scope

Version 0.2 covers:

1. User Registration.
2. User Login and Session Establishment.
3. Access Token Validation and Refresh Token Rotation.
4. Logout and Session Revocation.
5. Profile Update.
6. Interest Management.
7. User Discovery.
8. Conversation Creation.
9. Message Sending and Persistence.
10. Real-Time Message Delivery.
11. Presence Management.
12. File and Media Upload/Download.
13. Account Deletion.
14. Authorization Failure.

Exact endpoint paths, Socket.IO event names, payload schemas, token lifetimes, delivery guarantees, and provider-specific details remain governed by their respective API and detailed-design documents.

## 3. Architecture Context and Participants

| Participant | Responsibility |
|---|---|
| User | Initiates an application action |
| Angular Client | Renders UI and calls REST APIs or connects through Socket.IO |
| Express API / Socket.IO | HTTP and real-time entry points within the same backend deployment unit |
| Middleware | Authentication, CSRF, rate limiting, request validation, and other cross-cutting checks |
| Controller / Event Handler | Adapts HTTP requests or Socket.IO events to application use cases |
| Application Service | Orchestrates a use case |
| Domain Logic | Enforces domain invariants and business rules |
| Repository / Prisma | Implements persistence access through application-owned abstractions |
| PostgreSQL | Stores persistent application data, including account, session, conversation, message, and media metadata |
| Object Storage | Stores file and media binary objects |
| Transient State | Backend-managed short-lived state, including presence/typing-related state where required |
| Monitoring Provider | Optional approved operational telemetry destination; provider is not selected |

**Deployment interpretation:** Express REST handling and Socket.IO are part of the same Node.js 24 / TypeScript / Express 5 Modular Monolith deployment unit. They are logical entry points, not separate microservices.

## 4. User Registration

### 4.1 Main Flow

1. The user submits registration details from the Angular Client.
2. The client sends an HTTPS REST request.
3. Middleware applies request parsing, validation, rate limiting, and applicable security checks.
4. The controller invokes the registration use case.
5. The application service applies registration policy and asks domain logic to enforce eligibility, including the 18+ rule.
6. The repository checks relevant uniqueness constraints and persists the account through Prisma.
7. Password credentials are hashed using the approved Argon2id approach before persistence.
8. The backend returns a safe registration result.

### 4.2 Alternative Flows

- Invalid input: return a validation error.
- Existing account or uniqueness conflict: return an appropriate conflict response without leaking sensitive account information.
- Eligibility failure: reject registration.
- Persistence failure: return a safe server error.

### 4.3 Security Notes

Passwords are never stored in plaintext. Sensitive registration values and credentials must not be written to logs. Server-side validation and the approved security controls are mandatory.

## 5. User Login and Session Establishment

### 5.1 Main Flow

1. The user submits credentials from the Angular Client over HTTPS.
2. Middleware validates request structure and applies applicable rate limits and CSRF policy.
3. The authentication use case retrieves the account through the repository.
4. Authentication logic verifies the password hash using Argon2id.
5. The backend creates a session and issues a short-lived JWT access token and an opaque refresh token.
6. The refresh token is stored as a hash in PostgreSQL; the raw refresh token is not persisted.
7. Tokens are delivered using the approved HttpOnly, Secure cookie strategy, with cookie attributes and CSRF protections applied as required.
8. The client receives a safe authentication response that does not expose token values in response JSON.

### 5.2 Alternative Flows

- Invalid credentials: reject authentication with a non-enumerating response.
- Restricted or ineligible account: apply the relevant account policy.
- Session persistence failure: do not report successful login; return a safe server error.
- Rate limit exceeded: reject according to the API error contract.

## 6. Access Token Validation and Refresh Token Rotation

### 6.1 Protected Request

1. Angular sends an HTTPS request with the applicable authentication cookie.
2. Authentication middleware validates the access JWT, including signature and required claims.
3. Authorization checks resolve the authenticated principal and required permissions.
4. The request proceeds to the controller and application service.
5. The use case accesses data through repositories/Prisma as needed.
6. The backend returns the requested result.

### 6.2 Refresh Flow

1. When the access token is expired or otherwise unusable, the client requests token refresh using the refresh cookie.
2. Middleware applies CSRF and request security checks.
3. Authentication logic hashes/identifies the presented opaque refresh token and looks up its stored hash/session record in PostgreSQL.
4. The backend validates the token's status, expiry, and session state.
5. The current refresh token is invalidated and a replacement opaque refresh token is issued (rotation).
6. The replacement token hash is persisted in PostgreSQL and the new access/refresh cookies are set.
7. The backend returns a safe refresh result.

### 6.3 Alternative Flows

- Missing, expired, revoked, or invalid refresh token: reject refresh and clear/expire relevant cookies according to the authentication contract.
- Reuse of a rotated/revoked refresh token: apply the approved token-reuse response and session-revocation policy.
- Persistence failure during rotation: fail safely; do not issue a token whose state was not successfully persisted.

### 6.4 Design Notes

Access-token lifetime, refresh-token lifetime, absolute/idle session limits, and exact reuse-detection policy remain detailed-design parameters and are not fixed by this diagram.

## 7. Logout and Session Revocation

### 7.1 Main Flow

1. The user requests logout from the Angular Client.
2. The client sends an HTTPS request with the session cookies and required CSRF protection.
3. Middleware authenticates the request/session.
4. The logout use case identifies the active session.
5. Authentication infrastructure revokes the refresh-token/session record in PostgreSQL.
6. The backend clears or expires the authentication cookies.
7. The client receives a logout result and clears local authenticated state.

### 7.2 Alternative Flows

- Session already revoked or expired: handle idempotently according to the API contract.
- Session persistence failure: return a safe error and do not claim server-side revocation succeeded.
- Missing/invalid session: clear client cookies where appropriate and return the contract-defined result.

## 8. Profile Update

1. The user edits profile information.
2. Angular sends an HTTPS request.
3. Middleware authenticates the access token and applies CSRF protection where required.
4. The controller invokes the profile use case.
5. The application service checks ownership and applicable business rules.
6. Domain logic validates permitted state changes.
7. The repository reads and updates the profile through Prisma/PostgreSQL.
8. The backend returns the updated, appropriately filtered profile representation.

Alternative flows: invalid profile data returns a validation error; unauthorized modification is rejected; a missing user returns not found where disclosure is appropriate; persistence failure returns a safe server error.

## 9. Interest Management

1. The user selects interests in Angular.
2. Angular sends the selection over HTTPS.
3. Middleware authenticates the user.
4. The interest-management use case validates the selected identifiers.
5. Domain logic enforces the maximum of ten interests.
6. The repository persists the approved selection through Prisma/PostgreSQL.
7. The updated interest information is returned.

Alternative flows: more than ten interests, invalid/unavailable interests, unauthorized operations, and persistence failures are rejected using the API error contract.

## 10. User Discovery

1. The user opens discovery in Angular.
2. Angular sends an authenticated HTTPS request with applicable discovery preferences.
3. Middleware authenticates the request.
4. The discovery use case retrieves the user's interests and preferences.
5. Matching logic identifies candidates with at least one shared interest.
6. The optional language filter is applied only when enabled.
7. Privacy, visibility, eligibility, and exclusion rules are evaluated server-side.
8. Eligible results are returned using the API's agreed pagination strategy.

Business rules: maximum ten interests; at least one shared interest; optional language filter; no age-matching filter; backend-enforced privacy and visibility. No eligible candidates returns an empty result. Discovery eligibility behavior for users without qualifying interests remains governed by product requirements.

## 11. Conversation Creation

1. An authenticated user selects an eligible target user.
2. Angular sends an HTTPS conversation-creation request.
3. Middleware authenticates the requester.
4. The conversation use case evaluates participant eligibility and authorization.
5. Domain logic validates conversation invariants.
6. The repository checks for an existing conversation according to the conversation policy.
7. The repository creates or retrieves the conversation using PostgreSQL/Prisma.
8. The backend returns the conversation result.

Invalid participants and restricted access are rejected. Concurrent creation consistency is enforced through database constraints/transactional behavior as defined in detailed design. The exact uniqueness and duplicate-conversation policy remain open.

## 12. Message Sending and Persistence

1. The sender submits a message from Angular.
2. The client sends the message using the communication operation defined by the API contract. The design supports REST/HTTPS and Socket.IO/WSS entry points; the final operation-to-channel mapping must be consistent across API documentation and implementation.
3. The backend authenticates the sender and validates the request.
4. The messaging use case verifies conversation membership and send permission.
5. Domain logic validates message eligibility and applicable constraints.
6. The repository persists the message through Prisma/PostgreSQL.
7. Only after successful persistence does the backend produce the accepted/persisted result.
8. The backend coordinates subsequent recipient delivery through the real-time flow described in Section 13.

Alternative flows: invalid messages, unauthorized access, missing conversations, and persistence failures are rejected. Recipient unavailability does not undo successful persistence; the message remains available through the approved retrieval mechanism.

### 12.1 Distinct Message Semantics

- **Accepted/persisted:** the backend has successfully stored the message.
- **Delivered:** the message has been sent to the recipient's active connection according to the eventual delivery contract.
- **Read/seen:** the recipient has acknowledged viewing the message, if supported by the product/API contract.

These states are not interchangeable. This document does not assert exactly-once delivery, guaranteed delivery, or a specific retry policy.

### 12.2 Open Detailed-Design Items

Message identifiers, ordering, idempotency/duplicate handling, acknowledgement semantics, retry policy, offline synchronization, and status transitions must be defined in messaging/API design.

## 13. Real-Time Message Delivery

1. A message has been persisted successfully.
2. The backend coordinates a message-delivery event through Socket.IO within the same backend deployment unit.
3. The Socket.IO layer resolves active recipient connections associated with the authenticated recipient.
4. The backend verifies that the recipient is authorized to receive the conversation event.
5. If connected, the event is emitted over WSS.
6. The recipient Angular Client processes the event and updates the conversation UI.
7. Any delivery acknowledgement or status transition follows the separately approved messaging contract.

If the recipient is disconnected, the persisted message remains retrievable through the approved conversation-history API. Reconnect synchronization, retry behavior, multi-device fan-out, and delivery guarantees remain detailed-design decisions.

Socket.IO is approved (ADR-005), but it is not a separately deployed Real-Time Gateway. Redis-based cross-instance coordination is not assumed.

## 14. Presence Management

1. An authenticated Angular Client establishes or closes a Socket.IO connection.
2. The Socket.IO lifecycle handler validates the session identity.
3. The presence use case evaluates the user's active connection state.
4. Backend-managed transient state is updated.
5. Presence visibility and privacy rules are applied.
6. Authorized subscribers receive the appropriate event over Socket.IO/WSS.

Unexpected disconnects trigger stale-connection cleanup. Multiple-connection aggregation, heartbeat, expiry, last-seen semantics, and multi-instance coordination remain open. No distributed cache is assumed initially (ADR-010); Redis is not a baseline dependency.

## 15. File and Media Upload/Download

### 15.1 Upload

1. An authenticated user requests permission to upload a file/media object.
2. Angular sends an HTTPS request.
3. Middleware authenticates and applies authorization, validation, and applicable size/type restrictions.
4. The media use case validates ownership and target-resource context.
5. The backend coordinates the approved Object Storage upload mechanism.
6. The binary object is uploaded to Object Storage using the selected secure transfer approach.
7. File metadata, ownership, and object reference are persisted in PostgreSQL through Prisma.
8. The backend returns the authorized media metadata/result.

### 15.2 Download

1. An authenticated user requests access to a media object.
2. The backend authenticates and evaluates authorization/visibility.
3. The backend retrieves metadata and ownership/reference information from PostgreSQL.
4. If authorized, the backend provides access through the approved Object Storage delivery mechanism.
5. The client retrieves the object using the authorized mechanism.

Object Storage holds binary content; PostgreSQL holds metadata and ownership/reference information (ADR-009). Provider selection, direct-upload versus backend-proxied transfer, signed-access strategy, scanning, size limits, and orphan cleanup remain open. If object upload succeeds but metadata persistence fails, a defined cleanup/reconciliation strategy is required; the operation must not be reported as fully complete.

## 16. Account Deletion

1. An authenticated user initiates deletion through Angular.
2. Angular sends an HTTPS request with required authentication and CSRF protections.
3. Middleware authenticates and applies the approved confirmation/authorization policy.
4. The deletion use case evaluates privacy and data-lifecycle requirements.
5. The backend processes account-related records and relationships in PostgreSQL according to the approved deletion policy.
6. Associated Object Storage objects are scheduled for or processed through the defined deletion workflow.
7. Authentication sessions and refresh-token records are revoked/invalidated as required.
8. The backend returns the deletion result or workflow status defined by the API contract.

Partial failure across PostgreSQL and Object Storage requires a documented retry/reconciliation workflow; no cross-system atomic transaction is implied. Retention exceptions, deletion states, asynchronous processing, and recovery semantics remain detailed-design items.

## 17. Authorization Failure

1. A user requests a protected resource or attempts an operation.
2. Middleware validates authentication/session state.
3. The application service evaluates resource-level authorization and ownership.
4. If authorization fails, processing stops before protected data is returned or mutated.
5. The backend returns the standardized safe authorization error response.
6. Security-relevant information is logged without exposing credentials, tokens, message content, or unnecessary personal data.

Missing/invalid authentication returns the contract-defined unauthenticated response; authenticated but unauthorized access returns the contract-defined forbidden response. Sensitive resource-existence disclosure follows the API policy. Unauthorized Socket.IO events are rejected without emitting protected data.

## 18. Diagram Organization

The visual source is maintained at `docs/architecture/diagrams/sequence-diagrams.drawio`.

The v0.2 Draw.io file contains these pages:

1. Registration
2. Login & Session
3. Token Refresh & Rotation
4. Logout & Revocation
5. Profile & Interests
6. Discovery
7. Conversation Creation
8. Message Persistence
9. Real-Time Delivery
10. Presence
11. Media Upload & Download
12. Account Deletion
13. Authorization Failure

Each page identifies participants, lifelines, request/response direction, and synchronous/asynchronous interactions. The diagrams are logical architecture views; detailed alternative branches may be expanded as API contracts are finalized.

## 19. Design Constraints and Open Decisions

### 19.1 Approved Decisions Reflected

- Modular Monolith; one backend deployment unit.
- Node.js 24, TypeScript, Express 5.
- REST/JSON API over HTTPS.
- Socket.IO for real-time communication over WSS.
- PostgreSQL as the relational database.
- Prisma as ORM/data-access technology.
- HttpOnly Secure Cookies, short-lived JWT access tokens, opaque refresh tokens with rotation, and hashed refresh-token persistence.
- Argon2id password hashing.
- Angular Standalone Components with Signals and RxJS; no NgRx initially.
- Object Storage for binary media and PostgreSQL for metadata.
- No distributed cache initially; Redis is not assumed.

### 19.2 Open Detailed-Design Decisions

- Access/refresh token lifetimes, session limits, and refresh-token reuse response.
- Exact API paths, request/response schemas, Socket.IO event names, and channel mapping for message operations.
- Message idempotency, ordering, delivery/read acknowledgements, retry, and offline synchronization guarantees.
- Conversation uniqueness and duplicate-creation policy.
- Presence storage mechanism, heartbeat, expiry, last-seen semantics, multi-device behavior, and multi-instance coordination.
- Object Storage provider, upload/download mechanism, signed-access strategy, scanning, and orphan cleanup.
- Account deletion workflow, retention exceptions, asynchronous processing, and cross-system reconciliation.
- Monitoring/telemetry provider and operational delivery policy.

## 20. Related Documents

- `docs/architecture/architecture-overview.md`
- `docs/architecture/system-context.md`
- `docs/architecture/container-diagram.md`
- `docs/architecture/component-diagram.md`
- `docs/architecture/deployment-diagram.md`
- `docs/architecture/data-flow-diagram.md`
- `docs/architecture/decisions/`
- `docs/requirements/functional-requirements.md`
- `docs/requirements/business-rules.md`
- `docs/requirements/privacy-requirements.md`
- `docs/requirements/data-lifecycle-requirements.md`
- `docs/requirements/acceptance-criteria.md`
- `docs/api/`

---

**Document Status:** Draft — Pending Architecture Review  
**Approval:** Not yet approved
