# ECHO — Container Diagram

**Document Status:** Draft  
**Version:** 0.1  
**Product:** ECHO  
**Document Type:** Container Architecture

## 1. Purpose

This document describes the high-level application containers that make up the ECHO system.

It identifies their responsibilities, communication interfaces, and relationships.

The document follows the Container level of the C4 Model.

A container represents an independently executable application, service, or data store. It does not necessarily represent a Docker container.

## 2. Scope

This document focuses on:

- Frontend application.
- Backend API application.
- Real-time communication capabilities.
- Persistent data storage.
- External system integrations.
- Communication protocols and responsibilities.

Detailed internal components and implementation structures are covered by the Component Architecture documentation.

## 3. Container Overview

The proposed ECHO architecture contains the following logical containers:

| Container | Responsibility | Technology Direction |
|---|---|---|
| Web Client | User interface and client-side application behavior | Angular |
| Backend API | Business logic, authentication, authorization, and application workflows | Node.js + Express |
| Real-Time Gateway | Real-time connections and event delivery | WebSocket-based |
| Database | Persistent application data | Pending decision |
| External Services | Supporting integrations such as email and monitoring | Pending selection |

The final deployment boundaries of these containers remain subject to detailed architecture decisions.

## 4. Container Descriptions

### 4.1 Web Client

**Container Name:** ECHO Web Client

**Technology:** Angular

**Responsibilities:**

- Render the application interface.
- Handle user interactions.
- Manage client-side navigation.
- Perform client-side form validation.
- Manage application state.
- Communicate with the Backend API.
- Establish and maintain real-time connections.
- Display application errors and feedback.

**Communication:**

- HTTPS for standard API requests.
- Secure WebSocket communication for real-time functionality, subject to the final transport decision.

The Web Client must not be responsible for enforcing security-sensitive business rules.

### 4.2 Backend API

**Container Name:** ECHO Backend API

**Technology:** Node.js + Express

**Responsibilities:**

- Handle HTTP requests.
- Validate incoming data.
- Authenticate users.
- Enforce authorization.
- Execute business rules.
- Coordinate application modules.
- Manage conversations and messaging workflows.
- Apply privacy restrictions.
- Access persistent data.
- Return consistent API responses.
- Handle application errors.

**Communication:**

- HTTPS with the Web Client.
- Controlled internal interfaces with the data access layer.
- Integration interfaces with external services.
- Coordination with real-time functionality.

The backend is the primary enforcement boundary for application business rules and access control.

### 4.3 Real-Time Gateway

**Container Name:** ECHO Real-Time Gateway

**Technology Direction:** WebSocket-based communication.

**Responsibilities:**

- Manage real-time client connections.
- Authenticate real-time connections.
- Enforce event-level authorization.
- Deliver real-time messages.
- Distribute presence updates.
- Handle typing indicator events.
- Manage connection lifecycle.
- Support reconnection behavior.

The final deployment model is not yet decided.

The real-time capability may initially be implemented within the Backend API process rather than deployed as a separate application.

It is represented separately here as a logical responsibility, not as an approved independent deployment container.

### 4.4 Database

**Container Name:** ECHO Database

**Technology:** Pending decision.

**Responsibilities:**

- Persist user account information.
- Store user profile data.
- Store interests and matching-related data.
- Persist conversations and messages.
- Store privacy settings.
- Maintain required relationships and constraints.
- Support transactional data operations.

The database technology, schema, indexing strategy, and migration approach will be documented during database design.

### 4.5 External Services

External services may provide supporting capabilities.

Potential integrations include:

- Email delivery.
- File and media storage.
- Monitoring and observability.
- Hosting infrastructure.

These integrations are not confirmed implementation requirements until their business and technical needs are validated.

## 5. Container Communication

### 5.1 Web Client to Backend API

The Web Client communicates with the Backend API using HTTPS.

Typical operations include:

- Registration and login.
- Profile management.
- Interest management.
- User discovery.
- Conversation management.
- Message history retrieval.
- Privacy settings.

### 5.2 Web Client to Real-Time Gateway

The Web Client establishes a real-time connection for supported functionality.

Potential events include:

- Incoming messages.
- Presence changes.
- Typing indicators.
- Connection status updates.

Connection authentication and event authorization must be enforced.

### 5.3 Backend API to Database

The Backend API accesses persistent data through controlled data access components.

Database access must not be exposed directly to the Web Client.

### 5.4 Backend API to External Services

The Backend API communicates with external providers through controlled integration interfaces.

External service failures must be handled safely and consistently.

### 5.5 Real-Time Gateway to Backend Capabilities

Real-time operations must coordinate with backend business rules to ensure:

- Conversation membership is validated.
- Message permissions are enforced.
- Presence privacy is respected.
- Unauthorized events are rejected.
- Message persistence and delivery behavior remain consistent.

## 6. Communication Protocols

| Communication | Proposed Protocol |
|---|---|
| Web Client → Backend API | HTTPS / REST |
| Web Client → Real-Time Gateway | Secure WebSocket |
| Backend API → Database | Database-specific protocol |
| Backend API → Email Provider | Provider API |
| Backend API → External Storage | Provider API |
| Backend API → Monitoring | Monitoring integration protocol |

Specific protocols and providers must be confirmed during detailed design.

## 7. Security Boundaries

Each container must follow appropriate security responsibilities.

### 7.1 Web Client

- Must not contain trusted authorization logic.
- Must protect sensitive client-side information.
- Must use secure communication.
- Must handle authentication state safely.

### 7.2 Backend API

- Must validate incoming requests.
- Must authenticate and authorize protected operations.
- Must enforce business rules.
- Must protect sensitive information.
- Must prevent unauthorized data access.

### 7.3 Real-Time Gateway

- Must authenticate connections.
- Must authorize subscriptions and events.
- Must prevent cross-user data leakage.
- Must validate incoming event payloads.

### 7.4 Database

- Must not be directly accessible from public clients.
- Must restrict access to authorized application components.
- Must protect sensitive persisted information.
- Must support appropriate backup and recovery controls.

## 8. Deployment Considerations

The logical container structure does not define the final deployment topology.

The initial deployment may consist of:

- One Angular frontend application.
- One Node.js backend application.
- A real-time capability hosted within the backend application.
- One persistent database instance or managed database service.

Additional independent services may be introduced when justified by scalability, reliability, or operational requirements.

The deployment architecture will be documented separately.

## 9. Container Diagram

The visual container diagram is maintained as a separate draw.io source file.

**Diagram Source:**

`docs/architecture/diagrams/container-diagram.drawio`

**Diagram Format:** Native draw.io (`.drawio`).

The diagram must illustrate:

- ECHO system boundary.
- Web Client.
- Backend API.
- Real-time communication responsibility.
- Database.
- External services where relevant.
- Communication relationships and protocols.

Exported SVG or PNG files may be generated for documentation purposes.

## 10. Architectural Considerations

The following considerations require further evaluation:

1. Whether real-time functionality should remain inside the Backend API or become an independent deployment.
2. Database technology and connection management.
3. Authentication and session management.
4. API versioning and request validation.
5. Real-time message delivery guarantees.
6. Caching requirements.
7. Background job processing.
8. External service integration boundaries.
9. Deployment and scaling strategy.

These items must be resolved through detailed design and Architecture Decision Records where appropriate.

## 11. Related Documents

- `docs/architecture/architecture-overview.md`
- `docs/architecture/system-context.md`
- `docs/architecture/diagrams/container-diagram.drawio`
- `docs/requirements/functional-requirements.md`
- `docs/requirements/non-functional-requirements.md`
- `docs/requirements/privacy-requirements.md`

## 12. Document Governance

This document must be updated when container responsibilities, communication interfaces, or deployment boundaries change.

Changes must remain consistent with the system architecture, requirements baseline, and relevant Architecture Decision Records.

**End of Document**