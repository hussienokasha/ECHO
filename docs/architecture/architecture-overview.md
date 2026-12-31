# ECHO — Architecture Overview

**Document Status:** Draft — Pending Review  
**Version:** 0.2  
**Product:** ECHO  
**Document Type:** System Architecture Overview

## 1. Purpose

This document provides a high-level overview of the approved architectural direction for ECHO.

It describes the system structure, major architectural components, their responsibilities, and their interactions.

The document establishes the architectural foundation for detailed design and implementation activities.

Technology and architecture decisions approved through Architecture Decision Records (ADRs) are reflected in this document.

Implementation-level details and operational decisions that remain unresolved are explicitly identified as open decisions.

## 2. Architectural Goals

The ECHO architecture should:

1. Support the approved functional requirements.
2. Protect user information and communication data.
3. Support reliable real-time communication.
4. Maintain clear separation of responsibilities.
5. Be maintainable and testable.
6. Allow future feature expansion.
7. Support controlled scalability.
8. Provide reliable error handling and observability.
9. Maintain data integrity and consistency.
10. Minimize unnecessary architectural complexity during the initial release.

## 3. High-Level Architecture

ECHO is a client-server application built around an Angular frontend and a Node.js backend.

The frontend communicates with the backend through versioned REST APIs and Socket.IO connections.

The backend handles business logic, authentication, authorization, application workflows, data access, and real-time communication.

PostgreSQL provides persistent relational data storage, with Prisma ORM responsible for database access.

Object Storage is used for actual media files, while PostgreSQL stores associated metadata.

The initial architecture does not introduce a distributed caching infrastructure. Redis may be introduced later when justified by scalability or operational requirements.

### 3.1 Logical Architecture

The system consists of the following major components:

- Angular Client Application.
- Node.js Backend Application.
- Authentication and Authorization.
- Domain and Business Modules.
- REST API Layer.
- Real-Time Communication Layer.
- Application and Persistence Layers.
- PostgreSQL Database.
- Object Storage.
- Supporting Infrastructure.

### 3.2 High-Level Interaction

1. A user interacts with the Angular client.
2. The client sends HTTP requests to the backend REST API or establishes a Socket.IO connection.
3. The backend authenticates the user and validates authorization.
4. Relevant application and domain logic is executed.
5. Data is retrieved or modified through repository implementations and Prisma ORM.
6. PostgreSQL persists application data.
7. Media files are stored in Object Storage, with metadata maintained in PostgreSQL.
8. The backend returns appropriate API responses.
9. Real-time events are delivered through Socket.IO when required.

## 4. Architectural Style

### 4.1 Backend Architecture

The approved backend architecture is a **Modular Monolith**.

The backend is organized into cohesive business modules with clearly defined responsibilities and boundaries.

The application is deployed as a single backend deployment unit during the initial implementation.

This approach aims to:

- Keep deployment and operational complexity manageable.
- Support independent module organization.
- Improve maintainability and testability.
- Preserve clear boundaries between business capabilities.
- Allow future architectural evolution when justified by requirements.

A microservices architecture is not required for the initial implementation.

### 4.2 Architectural Principles

The system design follows these principles:

- Separation of Concerns.
- High Cohesion and Low Coupling.
- Explicit Module Boundaries.
- Dependency Inversion where appropriate.
- Single Responsibility.
- Secure by Design.
- Testability.
- Consistent API Contracts.
- Data Integrity.
- Avoidance of Premature Optimization.

Selective Clean Architecture principles are applied where they provide practical value.

Domain-Driven Design concepts may be used to organize complex business domains without introducing unnecessary abstractions.

## 5. Major System Components

### 5.1 Angular Client Application

The frontend is built using Angular and follows a feature-based architecture with Standalone Components.

It is responsible for:

- User interface rendering.
- User interactions.
- Client-side navigation.
- Form validation and feedback.
- Managing client-side application state.
- Communicating with backend REST APIs.
- Establishing Socket.IO connections.
- Displaying authentication and authorization states.

Angular Signals are used for UI and feature-level state management.

RxJS is used for asynchronous operations, HTTP workflows, event streams, and real-time event handling.

NgRx is not included in the initial architecture.

The frontend must not be considered a trusted enforcement boundary.

All critical business rules and security checks must be enforced by the backend.

### 5.2 Backend Application

The backend is implemented using:

- Node.js 24.
- TypeScript.
- Express 5.

It is responsible for:

- Handling incoming HTTP requests.
- Request validation.
- Authentication and authorization.
- Executing application and domain logic.
- Managing application workflows.
- Coordinating data access.
- Managing real-time communication.
- Returning consistent API responses.
- Handling application errors.
- Exposing health and operational endpoints.

The backend follows a Modular Monolith structure.

### 5.3 Domain and Business Modules

The backend is organized around business capabilities.

Potential modules include:

- Identity and Authentication.
- User Profiles.
- Interests.
- Discovery and Matching.
- Conversations.
- Messaging.
- Presence.
- Privacy and User Controls.

Modules should maintain clear boundaries and avoid unnecessary direct dependencies.

Final module interfaces and detailed responsibilities are established during detailed architecture design.

### 5.4 Application and Data Access Layers

The backend follows a layered approach where appropriate.

The application layer coordinates use cases and business workflows.

Repository interfaces define the persistence operations required by application logic.

Repository implementations reside in the infrastructure layer.

Prisma ORM is used for database access and is encapsulated within the infrastructure layer.

The application and domain layers should not depend directly on Prisma Client.

Database transactions must be used where required to preserve data consistency across multiple operations.

### 5.5 Real-Time Communication Layer

Socket.IO is the approved real-time communication technology.

It supports functionality such as:

- Real-time message delivery.
- Presence updates.
- Typing indicators when implemented.
- Connection lifecycle management.
- Reconnection handling.
- Real-time authorization.

Socket.IO is responsible for event transport and connection management.

PostgreSQL remains the source of truth for persistent messages and application data.

Real-time event delivery must not replace persistent data storage.

## 6. External and Supporting Infrastructure

The architecture may require supporting infrastructure for:

- PostgreSQL database hosting.
- Object Storage for media files.
- Application logging.
- Monitoring and alerting.
- Email or notification delivery.
- Deployment and runtime management.
- Backup and recovery.

The actual media files are stored in Object Storage.

PostgreSQL stores associated file metadata, ownership information, storage keys, and relevant relationships.

The storage provider has not yet been selected.

The application should use a storage abstraction to reduce coupling to a specific provider.

A distributed cache is not introduced initially.

Redis may be added later when required for:

- Distributed presence management.
- Distributed rate limiting.
- Socket.IO horizontal scaling.
- Shared caching.
- Other justified distributed coordination requirements.

Specific infrastructure providers and operational configurations remain open decisions.

## 7. Communication Architecture

### 7.1 Client-to-Backend Communication

The Angular application communicates with the backend through REST APIs.

The API follows a resource-oriented design and uses JSON request and response bodies.

The API base path is:

`/api/v1`

OpenAPI 3.1 is used to document REST API contracts.

API design should provide:

- Consistent response structures.
- Predictable error formats.
- Request validation.
- Appropriate HTTP status codes.
- Clear endpoint responsibilities.
- Versioning.
- Appropriate pagination and filtering strategies.

### 7.2 Real-Time Communication

Socket.IO is used for real-time functionality.

The implementation must define:

- Connection establishment.
- Authentication.
- Authorization.
- Event naming and payload contracts.
- Reconnection behavior.
- Error handling.
- Connection lifecycle.
- Message delivery and recovery behavior where required.

Users must be authorized before accessing protected real-time resources, including conversation rooms.

### 7.3 API Error Handling

REST API errors follow a consistent structure based on RFC 9457 Problem Details, with application-specific error codes where appropriate.

Sensitive internal information must not be exposed through error responses.

## 8. Security Architecture

Security is considered across all architectural layers.

### 8.1 Authentication and Session Management

The approved authentication strategy uses:

- JWT Access Tokens with short lifetimes.
- Opaque Refresh Tokens.
- HttpOnly Secure Cookies.
- Refresh Token Rotation.
- Server-side session management.
- Refresh Token Hash storage in PostgreSQL.
- Session revocation support.
- Argon2id password hashing.

Each login creates an independent session.

The architecture supports:

- Logout from the current session.
- Logout from all sessions.
- Refresh Token reuse detection.
- Session expiration and revocation.

Exact token lifetimes and session limits remain configurable decisions.

### 8.2 Cookie and CSRF Security

Authentication cookies must use appropriate security attributes.

These include:

- HttpOnly.
- Secure in production.
- Appropriate SameSite configuration.
- Appropriate cookie scope and path.

Cookie-based authentication requires CSRF protection.

The implementation must apply appropriate CSRF token validation and Origin checks for relevant requests.

SameSite alone must not be treated as the complete CSRF protection strategy.

### 8.3 Authorization

All critical authorization checks are enforced by the backend.

Access to protected conversations, messages, user information, and media files must be verified against the authenticated user's permissions.

Socket.IO connections must not be treated as automatically authorized for every application resource.

### 8.4 Additional Security Requirements

The system should also provide:

- Input validation.
- Protection against common web application vulnerabilities.
- Controlled access to user data.
- Secure real-time communication.
- Protection of secrets and environment configuration.
- Safe error responses.
- Appropriate security logging.
- File upload validation and access control.

## 9. Data Architecture

PostgreSQL is the approved relational database technology for ECHO.

Prisma ORM is the approved data access technology.

The data architecture must support:

- User identity and profiles.
- Interests and matching.
- Conversations and messages.
- Presence and availability.
- Privacy settings.
- Sessions and authentication data.
- Media metadata.
- Data lifecycle management.

Database design must define:

- Entities and relationships.
- Primary and foreign keys.
- Constraints.
- Indexes.
- Transaction boundaries.
- Data retention.
- Deletion behavior.

Prisma Schema is used to define database models.

Prisma Migrate is used to manage database migrations.

PostgreSQL is the source of truth for persistent application data.

## 10. Scalability and Reliability

The initial architecture should support a practical path toward future growth.

Design considerations include:

- Stateless API operations where appropriate.
- Efficient database access.
- Appropriate indexing.
- Controlled resource usage.
- Real-time connection management.
- Graceful error handling.
- Health checks.
- Monitoring and logging.
- Backup and recovery strategies.

The initial deployment does not require distributed caching.

Horizontal scaling of the backend may require additional infrastructure for shared real-time state and Socket.IO communication.

Redis may be introduced when such requirements become necessary.

Specific scalability targets and infrastructure capacity requirements must be established through the Non-Functional Requirements.

## 11. Deployment Architecture

The deployment architecture has not yet been finalized.

The initial system is expected to have separately deployable frontend and backend applications.

The backend is maintained as a single deployment unit.

Deployment design must address:

- Environment separation.
- Configuration management.
- Secret management.
- Build and release processes.
- Database migrations.
- Health monitoring.
- Rollback procedures.
- Backup and recovery.
- Object Storage connectivity.

Hosting platforms, infrastructure providers, and deployment topology remain open decisions.

## 12. Architectural Constraints and Technology Decisions

The approved technical direction is:

| Area | Approved Direction |
|---|---|
| Frontend | Angular |
| Frontend Architecture | Standalone Components + Feature-based Architecture |
| Frontend State Management | Angular Signals + RxJS |
| State Management Library | No NgRx Initially |
| Backend Runtime | Node.js 24 |
| Backend Language | TypeScript |
| Backend Framework | Express 5 |
| Backend Architecture | Modular Monolith |
| API Style | REST |
| API Versioning | URL-based `/api/v1` |
| API Documentation | OpenAPI 3.1 |
| Real-Time Communication | Socket.IO |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | HttpOnly Secure Cookies |
| Password Hashing | Argon2id |
| Media Storage | Object Storage |
| Media Metadata | PostgreSQL |
| Distributed Cache | None Initially |
| Future Cache Candidate | Redis |

These decisions are governed by their corresponding Architecture Decision Records.

## 13. Architectural Risks

The following risks require attention:

1. Unclear module boundaries may create unnecessary coupling.
2. Poor authorization design may expose private user information.
3. Real-time connection management may introduce scalability and reliability challenges.
4. Database design decisions may affect future feature development.
5. Inconsistent API contracts may increase frontend/backend integration complexity.
6. Insufficient observability may make production troubleshooting difficult.
7. Premature infrastructure complexity may slow down initial development.
8. Incorrect cookie or CSRF configuration may expose authentication sessions.
9. Inadequate media access controls may expose private files.
10. Horizontal scaling without shared real-time coordination may produce inconsistent presence and event delivery.

These risks should be evaluated during detailed architecture design and implementation.

## 14. Open Architectural Decisions

The following areas remain open and require further investigation:

- Hosting provider and deployment platform.
- Object Storage provider.
- Validation library.
- Testing framework and supporting tools.
- CI/CD pipeline.
- Access Token and Refresh Token lifetimes.
- Session idle timeout and active session limits.
- Rate limiting policies and thresholds.
- Logging and monitoring tools.
- Backup and disaster recovery strategy.
- RPO and RTO targets.
- Background processing requirements.
- Production deployment topology.

Previously approved architectural decisions must not be treated as open decisions.

New architectural decisions should be recorded through Architecture Decision Records where appropriate.

## 15. Related Documents

This document should be read alongside:

- `docs/requirements/requirements-baseline.md`
- `docs/requirements/functional-requirements.md`
- `docs/requirements/non-functional-requirements.md`
- `docs/requirements/privacy-requirements.md`
- `docs/requirements/data-lifecycle-requirements.md`

Related architecture documents provide more detailed views of the system:

- `system-context.md`
- `container-diagram.md`
- `component-diagram.md`
- `deployment-diagram.md`
- `data-flow-diagram.md`
- `sequence-diagrams.md`

Architecture decisions are documented in:

- `docs/architecture/decisions/`

## 16. Document Governance

This document is the high-level architectural reference for ECHO.

It must remain consistent with approved Architecture Decision Records, detailed architecture documents, and architecture diagrams.

Changes to approved architectural direction must be recorded through the appropriate ADR process.

Unresolved decisions must remain explicitly documented rather than being treated as approved implementation choices.

The document status should be updated to Approved after the architecture documentation alignment review is completed.

**End of Document**