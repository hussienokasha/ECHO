# ECHO — Sequence Diagrams

**Document Status:** Draft  
**Version:** 0.1  
**Diagram Type:** UML Sequence Diagrams  
**Diagram Source:** `docs/architecture/diagrams/sequence-diagrams.drawio`  
**Diagram Tool:** draw.io (diagrams.net)

---

## 1. Purpose

This document describes the interactions between ECHO system components over time.

It provides a sequence-oriented view of the main application workflows and clarifies how clients, backend components, infrastructure, and external services collaborate.

The diagrams are intended to support:

- Architecture validation.
- API design.
- Backend implementation.
- Real-time communication design.
- Security and authorization reviews.
- Integration testing.

## 2. Scope

The initial sequence diagrams cover:

1. User Registration.
2. User Login.
3. Profile Update.
4. Interest Management.
5. User Discovery.
6. Conversation Creation.
7. Message Sending.
8. Real-Time Message Delivery.
9. Presence Management.
10. Account Deletion.

These represent logical workflows. Exact API endpoints, event names, payloads, and infrastructure technologies remain subject to detailed design.

## 3. Participants

The following logical participants may appear across the diagrams:

| Participant | Responsibility |
|---|---|
| User | Initiates application actions |
| Angular Client | Handles client-side interaction |
| API Routes | Routes incoming HTTP requests |
| Middleware | Applies cross-cutting request checks |
| Controller | Coordinates HTTP request handling |
| Application Service | Executes application use cases |
| Domain Logic | Enforces business rules |
| Repository | Provides data access abstraction |
| Database | Stores persistent application data |
| Real-Time Component | Handles real-time communication |
| External Provider | Provides an approved external capability |

These participants are logical components and do not necessarily represent separate services or processes.

## 4. User Registration

### 4.1 Scenario

A guest creates a new ECHO account.

### 4.2 Main Flow

1. User submits registration information.
2. Angular Client sends the registration request.
3. API Routes forward the request to the appropriate controller.
4. Request validation checks the submitted data.
5. Authentication Service processes registration.
6. Domain rules validate account eligibility.
7. Repository checks for conflicting account information.
8. Credentials are securely hashed.
9. Repository persists the new account.
10. The backend returns the registration result.

### 4.3 Alternative Flows

- Invalid input: return a validation error.
- Existing account: return an appropriate conflict response.
- Account eligibility failure: reject registration.
- Persistence failure: return a safe server error.

### 4.4 Security Considerations

- Registration must enforce the 18+ eligibility rule.
- Passwords must never be stored in plaintext.
- Sensitive registration information must not appear in logs.
- Server-side validation is mandatory.

## 5. User Login

### 5.1 Scenario

An existing user authenticates with ECHO.

### 5.2 Main Flow

1. User submits login credentials.
2. Angular Client sends the authentication request.
3. API validates the request structure.
4. Authentication Service retrieves the account.
5. Credential verification is performed.
6. Authentication infrastructure establishes the selected session or token.
7. The backend returns the authentication result.

### 5.3 Alternative Flows

- Invalid credentials: reject authentication.
- Ineligible or restricted account: apply the relevant account policy.
- Authentication infrastructure failure: return a safe server error.

### 5.4 Security Considerations

- Authentication failures should not disclose sensitive account details.
- Appropriate rate limiting should be applied.
- Session or token handling must follow the approved authentication design.

## 6. Profile Update

### 6.1 Scenario

An authenticated user updates their profile.

### 6.2 Main Flow

1. User edits profile information.
2. Angular Client sends an update request.
3. Authentication middleware verifies the request identity.
4. Controller forwards the request to User Service.
5. User Service validates ownership and applicable business rules.
6. Repository retrieves the existing profile.
7. Approved changes are persisted.
8. Updated profile information is returned.

### 6.3 Alternative Flows

- Invalid profile data: return validation error.
- Unauthorized modification: reject the request.
- User not found: return not found.
- Persistence failure: return safe server error.

## 7. Interest Management

### 7.1 Scenario

An authenticated user updates their selected interests.

### 7.2 Main Flow

1. User selects interests.
2. Angular Client submits the selection.
3. Authentication middleware verifies identity.
4. Interest Service validates the selection.
5. Domain rules enforce the maximum of ten interests.
6. Repository persists the approved selection.
7. Updated interest information is returned.

### 7.3 Alternative Flows

- More than ten interests: reject the selection.
- Invalid or unavailable interest: return validation error.
- Unauthorized operation: reject the request.

## 8. User Discovery

### 8.1 Scenario

A user requests discovery results based on shared interests.

### 8.2 Main Flow

1. User opens discovery.
2. Angular Client submits a discovery request.
3. Backend verifies authentication.
4. Discovery Service retrieves the user's interests and preferences.
5. Matching logic identifies eligible candidates.
6. At least one shared interest is required.
7. Language filtering is applied only if enabled.
8. Privacy and visibility restrictions are evaluated.
9. Eligible discovery results are returned.

### 8.3 Alternative Flows

- No eligible candidates: return an empty result.
- User has no qualifying interests: apply the defined discovery eligibility behavior.
- Language filter enabled: restrict candidates according to the selected language criteria.
- Unauthorized or restricted account: reject the operation.

### 8.4 Business Rules

- Maximum ten interests per user.
- At least one shared interest is required.
- Language filter is optional.
- No age matching filter is applied.

## 9. Conversation Creation

### 9.1 Scenario

An authenticated user initiates a conversation with another eligible user.

### 9.2 Main Flow

1. User initiates a conversation.
2. Angular Client sends the request.
3. Backend verifies authentication.
4. Conversation Service evaluates participant eligibility.
5. Authorization rules are checked.
6. Repository checks for an existing conversation when required by the conversation policy.
7. Conversation is created or an existing conversation is returned according to the approved policy.
8. Result is returned to the client.

### 9.3 Alternative Flows

- Invalid participant: reject the request.
- Restricted access: return forbidden.
- Existing conversation: apply the approved duplicate-handling policy.
- Persistence failure: return safe server error.

## 10. Message Sending

### 10.1 Scenario

An authenticated participant sends a message in an existing conversation.

### 10.2 Main Flow

1. Sender submits a message.
2. Angular Client sends the message through the selected communication channel.
3. Backend authenticates the sender.
4. Conversation access is verified.
5. Message Service validates the message.
6. Domain rules evaluate message eligibility.
7. Repository persists the message.
8. Backend coordinates message delivery.
9. Sender receives an appropriate acknowledgment.

### 10.3 Alternative Flows

- Invalid message: reject it.
- Unauthorized conversation access: reject it.
- Missing conversation: return not found.
- Persistence failure: return a safe error.
- Recipient unavailable: apply the defined delivery policy.

### 10.4 Design Considerations

The final design must define:

- Message identifiers.
- Message ordering.
- Duplicate request handling.
- Delivery acknowledgment.
- Retry behavior.
- Offline recipient handling.
- Message status transitions.

These details must be aligned with the messaging requirements and API contracts.

## 11. Real-Time Message Delivery

### 11.1 Scenario

A persisted message is delivered to an authorized recipient through a real-time connection.

### 11.2 Main Flow

1. Sender's message is accepted by the backend.
2. Message is persisted successfully.
3. Backend generates or coordinates a delivery event.
4. Real-Time Component identifies authorized recipient connections.
5. Recipient receives the event if connected.
6. Delivery state is updated according to the approved delivery semantics.

### 11.3 Alternative Flows

- Recipient disconnected: message remains available through the approved persistence and retrieval mechanism.
- Connection interrupted: client reconnects and follows the approved synchronization strategy.
- Delivery fails: retry or recovery behavior follows the messaging design.
- Unauthorized recipient: event must not be delivered.

## 12. Presence Management

### 12.1 Scenario

A user's online or offline state changes.

### 12.2 Main Flow

1. User opens or closes an application connection.
2. Real-Time Component receives the connection lifecycle event.
3. Connection identity is verified.
4. Presence Service evaluates the user's current connection state.
5. Presence state is updated.
6. Visibility rules are applied.
7. Authorized subscribers receive the appropriate presence event.

### 12.3 Alternative Flows

- Connection lost unexpectedly: stale connection cleanup is triggered.
- Multiple active connections: aggregate presence state is evaluated.
- User privacy settings restrict visibility: unauthorized updates are suppressed.

### 12.4 Design Considerations

The final design must define:

- Multiple-device behavior.
- Heartbeat or connection health strategy.
- Presence expiration.
- Last-seen semantics.
- Privacy and visibility behavior.

## 13. Account Deletion

### 13.1 Scenario

An authenticated user requests account deletion.

### 13.2 Main Flow

1. User initiates account deletion.
2. Angular Client sends the deletion request.
3. Backend verifies identity.
4. Backend applies the approved deletion authorization and confirmation policy.
5. Application Service initiates the account deletion workflow.
6. Related data is processed according to approved lifecycle rules.
7. Authentication sessions or tokens are invalidated as required.
8. Backend returns the deletion request result.

### 13.3 Alternative Flows

- Unauthorized request: reject it.
- Account not found: return the appropriate response.
- Deletion partially fails: apply the approved recovery and consistency strategy.
- Data subject to retention requirements: handle it according to applicable legal and retention rules.

### 13.4 Design Considerations

The deletion process must be aligned with:

- Data lifecycle requirements.
- Privacy requirements.
- Backup retention.
- Audit requirements.
- External provider data handling.

## 14. Diagram Organization

The visual sequence diagrams will be maintained in:

`docs/architecture/diagrams/sequence-diagrams.drawio`

Recommended organization:

- Page 1: Registration and Login.
- Page 2: Profile and Interest Management.
- Page 3: User Discovery.
- Page 4: Conversation Creation.
- Page 5: Message Sending and Delivery.
- Page 6: Presence Management.
- Page 7: Account Deletion.

Each diagram should clearly identify:

- Participants.
- Lifelines.
- Requests and responses.
- Synchronous and asynchronous interactions.
- Alternative and failure paths.
- Relevant trust boundaries.

## 15. Design Constraints

The sequence diagrams must not imply unapproved implementation decisions.

In particular:

- Real-time communication is not yet tied to a final technology.
- Database technology is not yet selected.
- Authentication mechanism is not yet finalized.
- External providers are not mandatory unless approved.
- Real-Time Component may remain part of the Backend API process.
- Exact API paths and event names will be defined in API design documents.

## 16. Related Documents

- `docs/architecture/architecture-overview.md`
- `docs/architecture/system-context.md`
- `docs/architecture/container-diagram.md`
- `docs/architecture/component-diagram.md`
- `docs/architecture/deployment-diagram.md`
- `docs/architecture/data-flow-diagram.md`
- `docs/requirements/functional-requirements.md`
- `docs/requirements/business-rules.md`
- `docs/requirements/privacy-requirements.md`
- `docs/requirements/data-lifecycle-requirements.md`
- `docs/requirements/acceptance-criteria.md`

---

**Document Status:** Draft — Pending Architecture Review  
**Approval:** Not yet approved