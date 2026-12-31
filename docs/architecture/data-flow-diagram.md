# ECHO — Data Flow Diagram

**Document Status:** Draft — Pending Architecture and Security Review  
**Version:** 0.2  
**Diagram Type:** Data Flow Diagram (DFD)  
**Diagram Source:** `docs/architecture/diagrams/data-flow-diagram.drawio`  
**Diagram Tool:** draw.io (diagrams.net)

---

## 1. Purpose

This document describes the high-level movement of information through ECHO. It identifies external entities, backend processes, data stores, major data flows, trust boundaries, and security and privacy considerations.

The document is aligned with the approved architecture decisions ADR-001 through ADR-010. It does not define detailed API payloads, database schemas, deployment-provider choices, or implementation-level event semantics.

## 2. Scope

The data flows cover:

- Registration, login, refresh, logout, and session revocation.
- User profile and privacy settings.
- Interest management and discovery.
- Conversation creation and retrieval.
- Message submission, persistence, and real-time delivery.
- Presence and typing indicators.
- File and media upload/download.
- Operational logging and monitoring.
- Approved external integrations, when configured.

## 3. Architecture Context

ECHO uses a Modular Monolith backend. The Angular client communicates with the backend through REST/JSON over HTTPS and real-time events through Socket.IO over WSS. Socket.IO is hosted within the backend deployment unit; it is not a separate application deployment.

The backend uses Node.js 24, TypeScript, and Express 5. Prisma is the data-access layer for PostgreSQL. File and media objects are stored in Object Storage, while their application metadata and ownership references are stored in PostgreSQL.

Authentication uses HttpOnly Secure Cookies, short-lived JWT access tokens, and opaque refresh tokens with rotation. Refresh-token hashes are stored in PostgreSQL. Passwords are hashed using Argon2id. CSRF protection and session revocation are part of the authentication design.

No distributed cache is initially assumed. Any ephemeral presence or typing state is represented as backend-managed transient state; its concrete storage and multi-instance strategy remain implementation/deployment decisions.

## 4. External Entities

### 4.1 Guest User

An unauthenticated person who can access public functionality and submit registration or login requests.

Potential data exchanged includes registration details, login credentials, and public application information.

### 4.2 Registered User

An authenticated ECHO user who exchanges profile, interest, discovery, conversation, message, presence, privacy, and media-related data with the system.

### 4.3 Platform Operator

An authorized operational actor. Access to administrative, security, and operational information must follow the authorization model and be auditable where required.

### 4.4 Object Storage Provider

An external storage service used for file and media objects. The provider is not selected by this document. The backend controls authorization and coordinates object operations through the storage API. The browser must not receive unrestricted storage credentials.

### 4.5 Optional External Providers

Email delivery, monitoring, and error-tracking providers may be integrated when selected and approved. Only the minimum data required for an approved purpose may be shared.

## 5. Internal Backend Processes

The following are logical processes within the single backend deployment unit, not separate deployable services.

### 5.1 API and Real-Time Entry

- Receives REST requests over HTTPS and Socket.IO connections/events over WSS.
- Applies request parsing, validation, authentication, rate limiting, and relevant security controls.
- Treats all client-provided data as untrusted.
- Routes requests and events to application use cases.

### 5.2 Authentication and Session Management

- Validates registration and login input.
- Verifies passwords against Argon2id password hashes.
- Issues short-lived JWT access tokens and opaque refresh tokens.
- Sets and clears authentication cookies using the approved cookie security attributes.
- Rotates refresh tokens and stores only their hashes in PostgreSQL.
- Enforces CSRF protection for applicable cookie-authenticated requests.
- Supports session validation, logout, and session revocation.

### 5.3 User and Profile Management

- Validates profile operations and ownership.
- Applies profile business rules and visibility settings.
- Reads and updates profile data through the application/domain layers.
- Returns only information the requesting user is authorized to see.

### 5.4 Interest and Discovery

- Enforces the maximum of ten interests per user.
- Applies the approved matching condition: at least one shared interest.
- Applies the optional language filter only when enabled by the user.
- Enforces profile visibility and discovery eligibility before returning results.

### 5.5 Conversation Management

- Creates or retrieves conversations according to business rules.
- Verifies participant eligibility and authorization.
- Coordinates persistence through the application and data-access layers.

### 5.6 Messaging

- Accepts message submissions through supported REST and Socket.IO paths.
- Authenticates the sender and verifies conversation access.
- Validates message content and applicable business rules.
- Persists message data in PostgreSQL through Prisma.
- Coordinates real-time delivery to authorized recipients through Socket.IO.
- Delivery, acknowledgment, retry, and ordering semantics remain subject to detailed messaging design.

### 5.7 Presence and Typing

- Authenticates real-time connections and validates event permissions.
- Tracks transient connection/presence information and processes typing indicators.
- Applies visibility and privacy restrictions before publishing events.
- Typing indicators are transient and are not assumed to be permanently stored.
- A distributed presence strategy is not assumed; multi-instance coordination remains an open deployment/implementation concern.

### 5.8 Privacy and Authorization

- Evaluates authentication, ownership, participant membership, role, and visibility rules.
- Enforces authorization server-side for REST requests, Socket.IO events, and media operations.
- Coordinates privacy-related operations and prevents unauthorized data exposure.

### 5.9 File and Media Management

- Validates upload intent, file metadata, ownership, and applicable restrictions.
- Coordinates upload/download operations with Object Storage.
- Stores file metadata, ownership, and object references in PostgreSQL through Prisma.
- Ensures access is authorized before issuing or proxying access to an object.
- The exact upload mechanism (for example, backend-proxied or time-limited signed access) is not fixed by this high-level DFD.

### 5.10 Operational Telemetry

- Produces operational logs, metrics, traces, and security-relevant events as configured.
- Minimizes personal and sensitive data in telemetry.
- Sends data only to approved monitoring destinations.
- Provider selection and detailed telemetry architecture remain open.

## 6. Data Stores

### 6.1 PostgreSQL

PostgreSQL is the approved primary relational database (ADR-003) and is accessed by the backend through Prisma ORM (ADR-008).

Persistent information may include:

- User accounts and Argon2id password hashes.
- Profile and privacy settings.
- Interest relationships.
- Conversations and messages.
- Refresh-token hashes and session-related records.
- File/media metadata and ownership references.
- Required audit records.

The detailed schema, transaction boundaries, and retention policies are defined by their respective database and data-lifecycle design documents.

### 6.2 Object Storage

Object Storage is the approved location for file and media objects (ADR-009). PostgreSQL stores the associated metadata and references; it is not treated as the binary object store.

The provider, bucket/container layout, encryption configuration, lifecycle rules, and access mechanism remain to be selected and specified.

### 6.3 Backend-Managed Transient State

Short-lived runtime information may include active connection state, presence state, and typing indicators. No Redis or other distributed cache is assumed initially (ADR-010).

The concrete mechanism, expiry behavior, and coordination requirements for multiple backend instances remain open. Transient state must not be treated as durable application data.

### 6.4 Operational Telemetry Store

Logs, metrics, and traces may be sent to an approved monitoring platform. The provider and retention configuration are not selected here. Telemetry must not contain plaintext passwords, raw refresh tokens, session secrets, or unnecessary message/profile content.

## 7. Major Data Flows

### 7.1 Registration and Login

1. Guest submits registration or login information to the Angular client.
2. The client sends the request to the backend over HTTPS.
3. The backend validates input and applies abuse-protection controls.
4. For registration, the password is hashed using Argon2id before persistence.
5. For login, the submitted password is verified against the stored password hash.
6. The backend creates or validates session state and issues the configured access/refresh credentials.
7. Authentication cookies are set with the approved HttpOnly and Secure attributes and appropriate cookie policy.
8. The client receives the non-secret response data; tokens are not exposed to application JavaScript.

Security considerations:

- Never store or log plaintext passwords.
- Never expose access or refresh tokens in response bodies or client-accessible storage contrary to the cookie-based design.
- Apply CSRF protection to applicable cookie-authenticated requests.
- Use generic authentication errors where appropriate.

### 7.2 Access Token Validation and Refresh

1. The browser sends the access cookie with an eligible HTTPS request or authenticated WSS connection.
2. The backend validates the access token and authentication context.
3. When refresh is required, the client sends the refresh cookie through the designated refresh endpoint.
4. The backend validates the opaque refresh token against its stored hash and session state.
5. The backend rotates the refresh token, stores the new token hash, and invalidates the prior token according to the rotation strategy.
6. The backend returns updated cookie values.
7. Logout or revocation invalidates the applicable session/refresh-token state.

Exact token lifetimes, cookie attributes beyond the approved security baseline, and session limits remain configuration/design details.

### 7.3 Profile and Privacy Management

1. Registered user submits a profile or privacy operation over HTTPS.
2. Backend validates the session and request.
3. Authorization checks confirm ownership and applicable permissions.
4. Domain rules and input validation are applied.
5. Backend reads or updates PostgreSQL through Prisma.
6. Only authorized fields are returned.

### 7.4 Interest Management and Discovery

1. User submits interest selections or a discovery request over HTTPS.
2. Backend validates identity, input, and authorization.
3. Interest rules are enforced, including the ten-interest maximum.
4. Discovery evaluates the at-least-one-shared-interest condition.
5. The optional language filter is applied only when enabled.
6. Visibility and privacy rules are applied to candidate results.
7. Authorized results are returned to the client.

### 7.5 Conversation Creation and Retrieval

1. User requests conversation creation or retrieval over HTTPS.
2. Backend validates identity and authorization.
3. Conversation eligibility and participant rules are evaluated.
4. Conversation records are read or written in PostgreSQL through Prisma.
5. Authorized conversation information is returned.

### 7.6 Message Submission and Real-Time Delivery

1. Sender submits a message using a supported REST endpoint or Socket.IO event over WSS.
2. Backend authenticates the sender and verifies membership/access to the conversation.
3. Message content and business rules are validated.
4. Message data is persisted in PostgreSQL through Prisma.
5. Backend coordinates a Socket.IO event to authorized connected recipients.
6. Recipient clients receive the event over WSS when connected.
7. Any delivery/read acknowledgment or retry state follows the separately defined messaging semantics.

The DFD does not assert exactly-once delivery or a specific acknowledgment guarantee. Persistence and delivery failure handling require explicit implementation design.

### 7.7 Presence and Typing

1. Client establishes or closes an authenticated Socket.IO connection over WSS.
2. Backend validates the connection identity.
3. Backend updates transient connection/presence state.
4. Privacy and visibility rules determine which users may receive presence updates.
5. Authorized presence events are published through Socket.IO.
6. Typing events are validated, scoped to an authorized conversation, and delivered transiently.

The diagram does not assume Redis. Expiration, reconnect behavior, and cross-instance coordination remain open.

### 7.8 File and Media Upload/Download

1. Registered user requests an upload or media access operation over HTTPS.
2. Backend authenticates the user and checks ownership/authorization and file constraints.
3. Backend coordinates the permitted transfer with Object Storage through its API.
4. Object bytes are stored or retrieved in Object Storage.
5. File metadata and ownership references are stored or retrieved in PostgreSQL through Prisma.
6. Backend returns the operation result or authorized access mechanism to the client.

The exact direct-upload, proxy, and signed-URL pattern is not decided in this document. Any temporary access credential must be narrowly scoped and time-limited if that mechanism is selected.

### 7.9 Operational Telemetry

1. Backend emits operational and security-relevant telemetry.
2. Sensitive fields are excluded or redacted.
3. Telemetry is transmitted through a protected channel to an approved monitoring destination.
4. Access and retention are controlled according to operational and privacy requirements.

## 8. Trust Boundaries

### 8.1 Browser / Client Boundary

The browser is outside the backend trust boundary. Client input, client state, and client events are untrusted and must be validated server-side.

### 8.2 Backend Boundary

The backend is the policy enforcement point for authentication, authorization, validation, business rules, and controlled access to data stores and providers.

### 8.3 PostgreSQL Boundary

PostgreSQL is accessible only to authorized backend and operational components. It must not be directly accessible from the browser. Database credentials and network access must be restricted.

### 8.4 Object Storage Boundary

Object Storage is an external system. Backend authorization must govern object access. Objects and metadata must be protected against unauthorized read, overwrite, and deletion.

### 8.5 External Provider Boundary

Email, monitoring, and other providers are independent systems. Only approved, minimized data may cross this boundary, using protected integration credentials and channels.

### 8.6 Operations Boundary

Operator and infrastructure access must be authenticated, least-privileged, and auditable where required. Secrets must not be committed to source control.

## 9. Data Classification Considerations

| Category | Examples | Main considerations |
|---|---|---|
| Authentication | Password hashes, refresh-token hashes, session records | Strict access, secure hashing, secret exclusion |
| Personal | Email and profile information | Minimization, visibility, privacy |
| Communication | Conversations and messages | Participant authorization, confidentiality |
| Discovery | Interests and matching data | Purpose limitation and visibility |
| Presence | Connection state, online status, typing | Transient handling and privacy |
| Media | Object bytes, metadata, ownership references | Authorized access and lifecycle control |
| Operational | Logs, metrics, traces | Redaction and restricted access |
| Security | Audit and security events | Integrity and restricted access |

The final classification and handling policy must be validated against privacy, security, and applicable legal requirements.

## 10. Data Lifecycle Considerations

Each important data category and flow must be assessed across:

1. Collection and purpose.
2. Validation and processing.
3. Storage location.
4. Access and disclosure.
5. Update and synchronization.
6. Retention and expiration.
7. Archival, where applicable.
8. Deletion from primary stores and Object Storage.
9. Backup retention and expiration.
10. Verification and audit of lifecycle operations.

Retention periods, deletion guarantees, backup behavior, and recovery objectives remain governed by the data-lifecycle and operational design. This DFD does not invent values for them.

## 11. Security and Privacy Requirements

The data flows must support:

- HTTPS for REST and WSS for Socket.IO.
- HttpOnly Secure Cookie-based authentication.
- Short-lived JWT access tokens and opaque refresh-token rotation.
- Argon2id password hashing and refresh-token hash storage.
- CSRF protection for applicable cookie-authenticated requests.
- Server-side authorization for HTTP, real-time, and media operations.
- Input validation and abuse protection.
- Data minimization and controlled external sharing.
- PostgreSQL access through the backend using Prisma.
- Restricted Object Storage access.
- Protection of data at rest according to the approved security design.
- Safe error handling and restricted operational logging.
- Defined retention, deletion, and backup-expiration behavior.
- Least-privilege operational access and auditability where required.

## 12. Open Questions and Deferred Details

The following remain open and must not be treated as decided by this DFD:

- Object Storage provider and exact upload/download access pattern.
- Exact database schema, aggregate boundaries, and transaction design.
- Access/refresh token lifetimes, session limits, and detailed cookie configuration.
- Detailed CSRF implementation and endpoint policy.
- Message acknowledgment, delivery guarantees, retry, and ordering semantics.
- Presence expiration and multi-instance coordination strategy.
- Whether/when Redis is justified; no distributed cache is assumed initially.
- Email, monitoring, and error-tracking providers.
- Telemetry retention and detailed redaction policy.
- Data retention periods, account deletion behavior, and backup expiration.
- Encryption/key-management details and data residency obligations.
- Hosting topology and production deployment provider.

## 13. Related Documents

- `docs/architecture/architecture-overview.md`
- `docs/architecture/system-context.md`
- `docs/architecture/container-diagram.md`
- `docs/architecture/component-diagram.md`
- `docs/architecture/deployment-diagram.md`
- `docs/architecture/decisions/`
- `docs/requirements/business-rules.md`
- `docs/requirements/privacy-requirements.md`
- `docs/requirements/data-lifecycle-requirements.md`

---

**Document Status:** Draft — Pending Architecture and Security Review  
**Version:** 0.2  
**Approval:** Not yet approved
