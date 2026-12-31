# ECHO — Container Diagram

**Document Status:** Draft  
**Version:** 0.2  
**Product:** ECHO  
**Document Type:** Container Architecture

## 1. Purpose

This document describes the high-level container architecture of ECHO.

It identifies the main application containers, their responsibilities, technologies, communication protocols, and relationships.

The document provides a logical view of the application's runtime structure without describing internal components or implementation-level details.

The architecture follows the approved Modular Monolith approach documented in ADR-001.

## 2. Architecture Overview

ECHO follows a client-server architecture consisting of:

- An Angular-based client application.
- A Node.js backend application.
- A PostgreSQL relational database.
- An Object Storage service for file and media storage.

The backend is implemented as a Modular Monolith and provides both REST API and real-time communication capabilities.

The application uses a single backend deployment unit initially.

Real-time functionality is integrated into the backend application through Socket.IO rather than being deployed as a separate service.

## 3. Container Overview

The architecture contains the following primary containers and supporting systems.

| Container / System | Responsibility | Technology |
|---|---|---|
| Angular Client | User interface and client-side application logic | Angular, TypeScript |
| Backend Application | Business logic, API, authentication, authorization, and real-time communication | Node.js 24, TypeScript, Express 5, Socket.IO |
| Relational Database | Persistent application data and metadata | PostgreSQL |
| Object Storage | File and media storage | Object Storage service |

PostgreSQL and Object Storage are supporting systems accessed by the backend. Their infrastructure providers and deployment arrangements remain subject to infrastructure decisions.

## 4. Container Responsibilities

### 4.1 Angular Client

**Type:** Web Application

**Technology:**
- Angular
- TypeScript
- Angular Standalone Components
- Angular Signals
- RxJS

**Responsibilities:**

- Provide the user interface.
- Handle user interactions.
- Manage client-side application state.
- Display user profiles and discovery results.
- Support conversations and messaging interfaces.
- Establish real-time connections.
- Communicate with the backend through REST APIs.
- Display presence and availability information.
- Manage client-side routing and navigation.
- Handle application loading, success, and error states.

**Architectural Considerations:**

- Uses a feature-based application structure.
- Uses Standalone Components.
- Uses Angular Signals for application and UI state.
- Uses RxJS for asynchronous streams and event-driven operations.
- Does not use NgRx initially.
- Does not independently enforce security-sensitive business rules.
- Does not directly access PostgreSQL or Object Storage.
- Relies on the backend for authentication, authorization, and business-rule enforcement.

### 4.2 Backend Application

**Type:** Backend Application

**Technology:**
- Node.js 24
- TypeScript
- Express 5
- Socket.IO
- Prisma ORM

**Architecture:**
- Modular Monolith
- Selective Clean Architecture
- Domain-oriented module organization where appropriate

**Responsibilities:**

- Expose versioned REST API endpoints.
- Handle authentication and authorization.
- Manage user accounts and profiles.
- Manage user interests.
- Implement user discovery and matching.
- Manage conversations.
- Process and deliver messages.
- Manage user presence.
- Enforce privacy and access-control rules.
- Validate incoming requests.
- Coordinate database operations.
- Coordinate file and media storage operations.
- Manage real-time communication.
- Handle application-level errors.
- Protect sensitive application data.

**API Interface:**

The backend exposes REST endpoints under:

`/api/v1`

The API uses JSON for request and response payloads.

API documentation follows OpenAPI 3.1.

**Real-Time Interface:**

The backend integrates Socket.IO for real-time functionality, including:

- Messaging events.
- Presence updates.
- Relevant conversation events.
- Other authorized real-time notifications.

Real-time connections must authenticate users and enforce authorization for every relevant event.

**Architectural Considerations:**

- The backend operates as a single deployment unit initially.
- Business modules are organized within the same application.
- Real-time functionality is part of the backend application.
- No separate Real-Time Gateway deployment is required initially.
- Prisma is used as the approved ORM.
- Database access is restricted to backend application components.
- Business rules are enforced on the server side.

### 4.3 PostgreSQL Database

**Type:** Relational Database

**Technology:** PostgreSQL

**Responsibilities:**

- Persist user account information.
- Store profile information.
- Store user interests.
- Store discovery and matching-related data.
- Persist conversations.
- Persist messages.
- Store session and refresh-token metadata.
- Store file and media metadata.
- Support relational integrity and transactional operations.

**Architectural Considerations:**

- PostgreSQL is the approved relational database.
- Prisma ORM provides the application's database access layer.
- Relational integrity and database constraints must support business-rule enforcement.
- Sensitive information must be appropriately protected.
- Database access must occur through authorized backend components.
- Database schema changes must be managed through controlled migrations.

### 4.4 Object Storage

**Type:** Object Storage System

**Technology:** Object Storage service.

**Responsibilities:**

- Store uploaded files.
- Store user media.
- Store other supported binary resources.
- Provide file retrieval capabilities.
- Support file deletion and lifecycle operations.

**Architectural Considerations:**

- Object Storage is the approved approach for file and media storage.
- The backend coordinates storage operations.
- PostgreSQL stores the associated file and media metadata.
- File metadata and stored objects must remain logically consistent.
- Access to stored resources must follow authorization and privacy requirements.
- Storage credentials must not be exposed to unauthorized clients.
- The specific Object Storage provider remains undecided.

## 5. Container Relationships

The following relationships describe how the main containers and supporting systems communicate.

### 5.1 Angular Client → Backend Application

**Protocol:** HTTPS  
**Communication Style:** REST / JSON

The Angular Client communicates with the Backend Application to:

- Register and authenticate users.
- Manage user profiles.
- Manage interests.
- Request discovery results.
- Create and access conversations.
- Send and retrieve messages.
- Manage privacy settings.
- Access other protected application functionality.

Authentication and session handling follow the approved cookie-based authentication strategy.

### 5.2 Angular Client ↔ Backend Application

**Protocol:** Socket.IO over secure transport (WSS)

The Angular Client establishes an authenticated real-time connection with the Backend Application.

The connection supports:

- Real-time messaging.
- Message delivery events.
- Presence updates.
- Conversation-related events.
- Other authorized real-time notifications.

The backend is responsible for authenticating connections, validating events, and enforcing access permissions.

### 5.3 Backend Application ↔ PostgreSQL

**Technology:** Prisma ORM  
**Communication:** Database connection

The Backend Application accesses PostgreSQL through Prisma.

The database stores persistent application data and metadata.

All database operations must be performed through authorized backend application components.

### 5.4 Backend Application ↔ Object Storage

**Communication:** Object Storage API

The Backend Application coordinates file and media operations, including:

- Uploading objects.
- Retrieving objects.
- Deleting objects.
- Managing access to stored resources.

Associated metadata is maintained in PostgreSQL.

## 6. Communication Protocols

| Source | Destination | Protocol / Technology | Purpose |
|---|---|---|---|
| Angular Client | Backend Application | HTTPS / REST / JSON | Application API communication |
| Angular Client | Backend Application | Socket.IO over WSS | Real-time communication |
| Backend Application | PostgreSQL | Database connection through Prisma | Persistent data access |
| Backend Application | Object Storage | Storage API | File and media operations |

All communication across untrusted network boundaries must use appropriate secure transport mechanisms.

## 7. Authentication and Authorization

Authentication and session management follow ADR-006.

The approved strategy includes:

- HttpOnly Secure Cookies.
- Short-lived JWT Access Tokens.
- Opaque Refresh Tokens.
- Refresh Token Rotation.
- Hashed Refresh Token storage in PostgreSQL.
- CSRF protection.
- Session revocation.
- Argon2id password hashing.

The Backend Application is responsible for authentication and authorization enforcement.

The Angular Client must not be treated as a trusted authorization boundary.

Protected REST endpoints and real-time events must enforce the appropriate access-control rules.

## 8. Data Management

### 8.1 Relational Data

Application data is stored in PostgreSQL.

Prisma provides the approved data access abstraction.

The database is responsible for supporting:

- Relational consistency.
- Referential integrity.
- Transactional operations.
- Persistent application records.
- Session-related metadata.
- File and media metadata.

### 8.2 File and Media Data

Binary files and media are stored in Object Storage.

PostgreSQL stores the corresponding metadata and references.

The backend coordinates operations between PostgreSQL and Object Storage.

The architecture must account for possible partial failures between database and storage operations.

### 8.3 Data Access Rules

- The Angular Client must not access the database directly.
- The Angular Client must not have unrestricted access to Object Storage.
- The Backend Application controls data access.
- Authorization must be enforced before accessing protected resources.
- Data lifecycle requirements must be respected.
- Sensitive information must not be exposed through unauthorized responses or storage access.

## 9. Caching Strategy

ECHO does not introduce a distributed caching system initially.

The approved initial approach is:

- PostgreSQL remains the primary persistent data store.
- No Redis deployment is required initially.
- No distributed cache is assumed.
- Caching may be introduced when justified by measured performance or scalability requirements.

Any future caching introduction must be evaluated against consistency, invalidation, operational complexity, and performance requirements.

This strategy follows ADR-010.

## 10. Security Boundaries

The container architecture recognizes the following security boundaries.

### 10.1 Client and Backend Boundary

The Angular Client is considered an untrusted environment.

The backend must independently validate requests and enforce authorization.

### 10.2 Backend and Database Boundary

Database access is restricted to authorized backend application components.

Database credentials must be protected.

### 10.3 Backend and Object Storage Boundary

Object Storage access must be controlled by the backend.

Storage credentials and resource access mechanisms must be protected.

### 10.4 Real-Time Communication Boundary

Socket.IO connections must be authenticated.

Real-time events must enforce authorization and conversation membership rules.

### 10.5 Authentication and Session Boundary

Session credentials must be protected using the approved cookie strategy.

CSRF protection and session revocation must be supported.

### 10.6 Operational Boundary

Access to application infrastructure and operational resources must be restricted to authorized personnel.

Operational privileges must follow least-privilege principles.

## 11. Scalability and Deployment Considerations

The initial architecture uses a Modular Monolith with a single backend deployment unit.

The following considerations apply:

- The Angular Client and Backend Application are logically separate containers.
- The Backend Application contains both REST API and Socket.IO functionality.
- PostgreSQL provides persistent relational storage.
- Object Storage provides file and media storage.
- No separate real-time service is required initially.
- No distributed cache is required initially.

Future scaling decisions may introduce additional infrastructure components when justified by measured requirements.

Potential future considerations include:

- Multiple backend application instances.
- Appropriate Socket.IO scaling and connection coordination.
- Redis or another distributed coordination mechanism if required.
- Database performance optimization.
- Additional storage capacity and operational improvements.

These possibilities do not represent approved initial infrastructure deployments.

The hosting provider, deployment topology, and production infrastructure remain undecided.

## 12. Architectural Decisions

This container architecture reflects the following approved Architecture Decision Records:

| ADR | Decision | Status |
|---|---|---|
| ADR-001 | Modular Monolith Architecture | Approved |
| ADR-002 | Node.js 24 + TypeScript + Express 5 | Approved |
| ADR-004 | REST API and OpenAPI 3.1 | Approved |
| ADR-005 | Socket.IO for Real-Time Communication | Approved |
| ADR-006 | HttpOnly Secure Cookies Authentication Strategy | Approved |
| ADR-007 | Angular Signals + RxJS without NgRx initially | Approved |
| ADR-008 | Prisma ORM | Approved |
| ADR-009 | Object Storage + PostgreSQL Metadata | Approved |
| ADR-010 | No Distributed Cache Initially | Approved |

ADR-003 is not included in this table because the database and ORM decisions are represented separately by ADR-003 and ADR-008 in the decision documentation.

## 13. Diagram Reference

The Container Diagram is maintained separately using draw.io.

**Diagram Source:**

`docs/architecture/diagrams/container-diagram.drawio`

**Diagram Format:** Native draw.io file (`.drawio`).

An exported SVG or PNG may be generated when the diagram needs to be embedded in documentation.

The diagram must represent:

- Angular Client.
- Backend Application.
- PostgreSQL Database.
- Object Storage.
- Communication relationships.
- Relevant technologies and responsibilities.
- The distinction between ECHO application containers and supporting external systems.

Real-time communication must be represented as a relationship between the Angular Client and Backend Application, not as a separate deployed container.

## 14. Related Documents

- `docs/architecture/architecture-overview.md`
- `docs/architecture/system-context.md`
- `docs/architecture/component-diagram.md`
- `docs/architecture/deployment-diagram.md`
- `docs/architecture/data-flow-diagram.md`
- `docs/architecture/sequence-diagrams.md`
- `docs/architecture/decisions/`
- `docs/requirements/requirements-baseline.md`
- `docs/requirements/functional-requirements.md`
- `docs/requirements/non-functional-requirements.md`
- `docs/requirements/privacy-requirements.md`
- `docs/requirements/data-lifecycle-requirements.md`

## 15. Document Governance

This document must be updated whenever:

- Container responsibilities change.
- A new application container is introduced.
- Communication protocols change.
- Database or storage architecture changes.
- A relevant approved ADR is superseded.
- Deployment architecture introduces significant changes to the logical container structure.

The associated draw.io diagram must be updated whenever the documented container architecture changes.

Any architectural change must be evaluated for its impact on security, privacy, reliability, scalability, and maintainability.

**End of Document**