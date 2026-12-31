# ECHO — Data Flow Diagram

**Document Status:** Draft  
**Version:** 0.1  
**Diagram Type:** Data Flow Diagram (DFD)  
**Diagram Source:** `docs/architecture/diagrams/data-flow-diagram.drawio`  
**Diagram Tool:** draw.io (diagrams.net)

---

## 1. Purpose

This document describes how data moves through the ECHO system.

It identifies:

- External entities.
- Internal processes.
- Data stores.
- Data flows.
- Trust boundaries.
- Security and privacy considerations.

The purpose is to provide a high-level understanding of data movement and support security, privacy, and data lifecycle design.

## 2. Scope

The data flow covers the following major capabilities:

- User registration and authentication.
- User profile management.
- Interest management and discovery.
- Conversation creation and retrieval.
- Message exchange.
- Presence and typing indicators.
- Privacy and access control.
- External service integrations.

Detailed API payloads, database schemas, and protocol specifications are outside the scope of this document.

## 3. External Entities

### 3.1 Guest User

An unauthenticated person interacting with public application functionality.

Potential data exchanged:

- Registration information.
- Login credentials.
- Publicly available application information.

### 3.2 Registered User

An authenticated ECHO user.

Potential data exchanged:

- Profile information.
- Interest information.
- Discovery requests.
- Conversation and message data.
- Presence and typing events.
- Privacy settings.

### 3.3 Platform Operator

An authorized operational actor.

Potential data exchanged:

- Operational information.
- Administrative requests.
- Security and audit information where authorized.

Administrative capabilities must be restricted according to the approved authorization model.

### 3.4 External Providers

Potential external services include:

- Email delivery.
- File or media storage.
- Monitoring and error tracking.

Only approved integrations should receive application data.

## 4. Internal Processes

### 4.1 Authentication Process

Responsibilities:

- Receive registration and login requests.
- Validate submitted data.
- Verify credentials.
- Create or verify authentication sessions or tokens.
- Return authentication results.

Sensitive credentials must never be stored or logged in plaintext.

### 4.2 User and Profile Process

Responsibilities:

- Receive profile operations.
- Validate profile data.
- Apply profile business rules.
- Enforce profile visibility and ownership restrictions.
- Read and update persistent profile data.

### 4.3 Interest and Discovery Process

Responsibilities:

- Receive interest management requests.
- Validate interest selections.
- Apply the maximum of ten interests per user.
- Evaluate discovery eligibility.
- Apply the approved shared-interest matching criterion.
- Apply the optional language filter when enabled.

### 4.4 Conversation Process

Responsibilities:

- Validate conversation operations.
- Verify participant eligibility.
- Enforce conversation access rules.
- Retrieve conversation information.
- Coordinate conversation persistence.

### 4.5 Messaging Process

Responsibilities:

- Receive message requests and real-time message events.
- Validate message content.
- Verify sender permissions.
- Persist messages as required.
- Deliver messages to authorized recipients.

### 4.6 Presence Process

Responsibilities:

- Receive connection and disconnection events.
- Update online and offline state.
- Process typing indicators.
- Apply privacy and visibility restrictions.
- Publish authorized presence updates.

### 4.7 Privacy and Authorization Process

Responsibilities:

- Evaluate access permissions.
- Enforce ownership rules.
- Apply visibility settings.
- Restrict unauthorized data access.
- Support approved privacy-related operations.

These responsibilities may be implemented through shared application services and middleware rather than a separate runtime process.

## 5. Data Stores

### 5.1 Primary Database

Stores persistent application information, potentially including:

- User account records.
- Profile data.
- Interest relationships.
- Conversations.
- Messages.
- Privacy settings.
- Required audit records.

The final database technology and schema remain undecided.

### 5.2 Temporary or Ephemeral State

Some runtime information may not require permanent storage.

Examples:

- Active connection state.
- Typing indicators.
- Short-lived operational state.
- Temporary authentication-related state, depending on the selected strategy.

The storage mechanism and retention rules remain open.

### 5.3 Logs and Monitoring Data

Operational systems may receive:

- Application errors.
- Performance metrics.
- Health information.
- Security-relevant events.
- Request correlation information.

Logs and monitoring data must be designed to avoid unnecessary personal data and sensitive information.

## 6. Major Data Flows

### 6.1 Registration and Authentication

1. Guest submits registration or login data.
2. The API receives the request over HTTPS.
3. Input validation is performed.
4. Authentication logic processes the request.
5. Required account information is read or written.
6. Authentication result is returned to the client.

Security considerations:

- Validate all submitted input.
- Protect credentials in transit.
- Hash passwords using an approved password hashing algorithm.
- Avoid exposing account-sensitive details through error responses.
- Apply appropriate rate limiting and abuse protection.

### 6.2 Profile Management

1. Authenticated user submits profile information.
2. Backend validates the authentication context.
3. Ownership and authorization are checked.
4. Profile data is validated.
5. Approved changes are persisted.
6. A response is returned to the user.

Security considerations:

- Users must not modify another user's private profile data without authorization.
- Profile visibility rules must be enforced server-side.
- Only necessary profile data should be exposed.

### 6.3 Interest Management and Discovery

1. User submits interest selections or a discovery request.
2. Backend validates the request.
3. Interest limits and matching rules are applied.
4. Eligible discovery results are retrieved.
5. Privacy and visibility restrictions are applied.
6. Authorized results are returned to the client.

Security considerations:

- Enforce the maximum of ten interests.
- Require at least one shared interest for the approved matching condition.
- Apply language filtering only when enabled by the user.
- Do not expose private profile information through discovery results.

### 6.4 Conversation Creation and Retrieval

1. User requests conversation creation or retrieval.
2. Backend validates identity and permissions.
3. Conversation eligibility rules are evaluated.
4. Conversation data is read or written.
5. Authorized conversation information is returned.

Security considerations:

- Verify participant access.
- Prevent unauthorized conversation enumeration.
- Apply consistent authorization checks to every conversation operation.

### 6.5 Message Exchange

1. Sender submits a message through the supported communication channel.
2. Backend validates sender identity and conversation access.
3. Message content and applicable business rules are validated.
4. Message data is persisted.
5. A delivery event is generated or coordinated.
6. Authorized recipients receive the message.
7. Delivery-related state is updated when supported.

Security considerations:

- Verify sender authorization.
- Prevent access to messages outside authorized conversations.
- Protect message content in transit and at rest according to the approved security design.
- Avoid logging message contents unnecessarily.

### 6.6 Presence and Typing Indicators

1. Client establishes or closes a real-time connection.
2. Backend validates the connection identity.
3. Presence state is updated.
4. Relevant privacy settings are evaluated.
5. Authorized users receive permitted presence events.

Typing indicators follow a similar flow but should generally be treated as transient information.

Security considerations:

- Authenticate real-time connections.
- Verify event permissions.
- Avoid exposing presence information to unauthorized users.
- Define expiration and cleanup behavior for stale presence state.

### 6.7 External Service Integration

1. Backend determines that an external service is required.
2. Required data is minimized.
3. Backend sends the request using a secure integration channel.
4. External service processes the request.
5. Backend handles the result.
6. Relevant application state is updated where necessary.

Security considerations:

- Share only necessary information.
- Protect provider credentials.
- Validate external service responses.
- Handle provider failures safely.
- Define data processing and retention responsibilities.

## 7. Trust Boundaries

The diagram should identify the following trust boundaries:

### 7.1 Client Boundary

The browser is outside the backend trust boundary.

All client-provided information must be considered untrusted and validated server-side.

### 7.2 Backend Boundary

The backend is responsible for authentication, authorization, validation, and business rule enforcement.

### 7.3 Data Store Boundary

Database access must be restricted to authorized backend components and operational processes.

### 7.4 External Provider Boundary

External services are independent systems.

Data sharing must be controlled, documented, and limited to approved purposes.

### 7.5 Operations Boundary

Administrative and monitoring access must be restricted and auditable where appropriate.

## 8. Data Classification Considerations

The system should classify data before finalizing storage and access policies.

Potential categories:

| Data Category | Examples | Main Considerations |
|---|---|---|
| Authentication | Password hashes, session data | Strict access and protection |
| Personal | Email, profile information | Data minimization and privacy |
| Communication | Messages and conversations | Confidentiality and access control |
| Discovery | Interests and matching data | Visibility and purpose limitation |
| Presence | Online state, last seen | User privacy and retention |
| Operational | Logs and metrics | Sensitive data minimization |
| Security | Audit and security events | Restricted access and integrity |

The final classification scheme requires security and privacy review.

## 9. Data Lifecycle Considerations

Every important data flow should be evaluated against its lifecycle:

1. Collection.
2. Validation.
3. Processing.
4. Storage.
5. Access.
6. Update.
7. Retention.
8. Archival, where applicable.
9. Deletion.
10. Backup expiration.

Retention periods and deletion guarantees remain subject to the data lifecycle design.

## 10. Security and Privacy Requirements

The data flow design must support:

- Encryption in transit.
- Appropriate protection at rest.
- Server-side authorization.
- Input validation.
- Data minimization.
- Secure credential storage.
- Controlled external data sharing.
- Safe error handling.
- Restricted operational logging.
- Defined retention and deletion behavior.
- Backup protection.
- Auditability of sensitive operations where required.

## 11. Diagram Reference

The visual data flow diagram will be maintained separately:

`docs/architecture/diagrams/data-flow-diagram.drawio`

The diagram should include:

- External entities.
- Internal processes.
- Data stores.
- Directional data flows.
- Trust boundaries.
- Important sensitive data flows.

The diagram should remain at a high level and avoid embedding detailed API payloads or database schemas.

The native `.drawio` file is the source of truth. SVG or PNG exports may be generated for documentation purposes.

## 12. Open Questions

The following topics require further design:

- Final data classification model.
- Exact data fields exchanged by each process.
- Authentication and session data flows.
- Message delivery and acknowledgment semantics.
- Presence storage and expiration.
- Data retention periods.
- Account deletion and cascading data handling.
- Backup retention and deletion behavior.
- Audit event requirements.
- External provider data sharing.
- Encryption and key management.
- Data residency and applicable legal obligations.

## 13. Related Documents

- `docs/architecture/architecture-overview.md`
- `docs/architecture/system-context.md`
- `docs/architecture/container-diagram.md`
- `docs/architecture/component-diagram.md`
- `docs/architecture/deployment-diagram.md`
- `docs/architecture/decisions/`
- `docs/requirements/privacy-requirements.md`
- `docs/requirements/data-lifecycle-requirements.md`
- `docs/requirements/business-rules.md`

---

**Document Status:** Draft — Pending Architecture and Security Review  
**Approval:** Not yet approved