# ECHO — Backend Component Diagram

**Document Status:** Draft — Pending Architecture Review  
**Version:** 0.2  
**Architecture Level:** C4 — Component Level  
**Architecture Style:** Modular Monolith  
**Parent Document:** `architecture-overview.md`  
**Diagram Source:** `docs/architecture/diagrams/component-diagram.drawio`  
**Diagram Tool:** draw.io (diagrams.net)

---

## 1. Purpose

This document describes the internal component architecture of the ECHO Backend Application.

It identifies the logical layers, components, responsibilities, dependencies, and interactions within the backend.

The component architecture follows the approved Modular Monolith approach and applies Selective Clean Architecture and Domain-Driven Design principles where appropriate.

The objective is to establish clear responsibility boundaries, maintainability, testability, and controlled dependencies without introducing unnecessary architectural complexity.

## 2. Scope

This document focuses on the internal structure of the ECHO Backend Application.

It covers:

- API routing and request handling.
- Request validation and security middleware.
- Application services and use-case coordination.
- Domain models and business rules.
- Authentication and authorization.
- Database access through Prisma.
- Real-time communication through Socket.IO.
- File and media management.
- Shared infrastructure and cross-cutting components.
- Component dependency and interaction rules.

This document does not define:

- The final PostgreSQL database schema.
- Detailed API endpoint contracts.
- Deployment topology.
- Exact domain aggregate boundaries.
- The implementation details of every application service.

These concerns are documented separately where appropriate.

## 3. Architecture Overview

The ECHO Backend Application follows a Modular Monolith architecture.

The application is organized into five logical layers:

1. API Layer
2. Application Layer
3. Domain Layer
4. Infrastructure Layer
5. Shared Components

These layers represent logical responsibility and dependency boundaries within a single backend application.

They do not represent separate processes, independently deployed services, or microservices.

### 3.1 Architectural Principles

The component architecture follows these principles:

- Modular Monolith as the primary architectural style.
- Separation of concerns.
- Selective Clean Architecture.
- Domain-driven organization where useful.
- Dependency Inversion.
- Explicit application use cases.
- Backend-enforced business rules.
- Infrastructure abstraction where it provides meaningful value.
- Avoidance of unnecessary abstraction and premature service decomposition.

### 3.2 Technology Stack

| Area | Approved Technology |
|---|---|
| Runtime | Node.js 24 |
| Language | TypeScript |
| HTTP Framework | Express 5 |
| Real-Time Communication | Socket.IO |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | HttpOnly Secure Cookies strategy |
| Password Hashing | Argon2id |

## 4. API Layer

The API Layer is the entry point for external application requests.

It receives HTTP requests and real-time events, performs appropriate request-level processing, and delegates application operations to the Application Layer.

### 4.1 Routes

**Responsibilities:**

- Define REST API endpoints.
- Map HTTP methods and paths to controllers.
- Apply route-level middleware.
- Organize API endpoints by application feature.
- Delegate requests to the appropriate controllers.

**Architectural Rules:**

- Routes must not contain business logic.
- Routes must not access the database directly.
- Route definitions should remain focused on request mapping and middleware composition.

### 4.2 Controllers

**Responsibilities:**

- Receive HTTP requests.
- Extract validated request parameters and payloads.
- Obtain the authenticated user context.
- Invoke the appropriate application service.
- Convert application results into HTTP responses.
- Delegate error handling to centralized mechanisms.

**Architectural Rules:**

- Controllers must remain thin.
- Controllers must not implement domain business rules.
- Controllers must not directly access Prisma.
- Controllers must not contain complex application workflows.

### 4.3 Request Validation

**Responsibilities:**

- Validate incoming request payloads.
- Validate route parameters and query parameters.
- Enforce input structure and applicable constraints.
- Reject invalid requests before application processing.
- Produce consistent validation errors.

**Architectural Rules:**

- Validation must occur before application operations.
- Validation must not replace domain-level business-rule enforcement.
- The backend must never rely exclusively on client-side validation.

The specific validation library remains undecided.

### 4.4 Security Middleware

**Responsibilities:**

- Enforce authentication requirements for protected routes.
- Apply authorization checks where appropriate.
- Support CSRF protection.
- Apply request security controls.
- Support rate limiting when required by the security design.
- Establish trusted request authentication context.

**Architectural Rules:**

- Authentication and authorization must be enforced by the backend.
- Security middleware must not contain complex business workflows.
- Sensitive authentication information must not be exposed through request responses or logs.

### 4.5 Socket.IO Event Handlers

**Responsibilities:**

- Receive incoming Socket.IO events.
- Validate event payloads.
- Obtain the authenticated connection context.
- Route events to appropriate application services.
- Coordinate message and presence workflows.
- Return or emit appropriate event responses.

**Architectural Rules:**

- Event handlers must not contain domain business rules.
- Event handlers must not access Prisma directly.
- Event handlers must enforce connection and event authorization.
- Event handlers must delegate business operations to the Application Layer.

Socket.IO is integrated into the existing Backend Application and is not deployed as a separate service.

## 5. Application Layer

The Application Layer coordinates application use cases and business workflows.

It acts as the boundary between incoming requests and domain behavior.

Application services coordinate domain operations and infrastructure abstractions without depending directly on infrastructure implementation details.

### 5.1 Authentication Service

**Responsibilities:**

- Coordinate user registration.
- Coordinate login and logout workflows.
- Coordinate credential verification.
- Manage refresh and session-related workflows.
- Coordinate refresh token rotation.
- Coordinate session revocation.
- Apply authentication-related application rules.

**Architectural Considerations:**

- Authentication follows ADR-006.
- Password hashing and verification use Argon2id.
- Access tokens and refresh tokens follow the approved token strategy.
- Authentication workflows use infrastructure abstractions for persistence and cryptographic operations.
- Session-related state is persisted using PostgreSQL.

### 5.2 User Service

**Responsibilities:**

- Coordinate user account operations.
- Manage user profile use cases.
- Coordinate profile updates.
- Manage account-related application workflows.
- Apply user-related business rules.
- Coordinate user data access.

### 5.3 Interest and Discovery Service

**Responsibilities:**

- Manage user interest operations.
- Enforce the maximum number of interests per user.
- Coordinate discovery requests.
- Apply approved interest matching criteria.
- Apply optional language filtering when enabled.
- Respect profile visibility and privacy restrictions.

**Architectural Considerations:**

- Matching requires at least one shared interest.
- A user may have a maximum of ten interests.
- Language filtering is optional.
- Age matching is not part of the approved discovery strategy.

### 5.4 Conversation Service

**Responsibilities:**

- Coordinate conversation creation.
- Retrieve conversation information.
- Manage conversation participation workflows.
- Validate conversation access.
- Enforce conversation-related business rules.
- Coordinate conversation persistence.

### 5.5 Message Service

**Responsibilities:**

- Coordinate message creation.
- Retrieve conversation messages.
- Enforce messaging business rules.
- Validate sender permissions.
- Coordinate message persistence.
- Coordinate real-time message delivery.
- Support message-related lifecycle operations.

**Architectural Considerations:**

- Message persistence and delivery are separate concerns.
- Message access must respect conversation membership.
- Real-time delivery must not bypass application authorization.

### 5.6 Presence Service

**Responsibilities:**

- Coordinate online and offline presence workflows.
- Manage availability-related operations.
- Coordinate last-seen updates.
- Coordinate typing indicator workflows.
- Apply privacy and visibility rules.
- Coordinate presence-related event delivery.

**Architectural Considerations:**

Presence-related business rules must be enforced independently of the real-time transport mechanism.

### 5.7 File and Media Service

**Responsibilities:**

- Coordinate file upload workflows.
- Validate file ownership and access permissions.
- Coordinate file metadata creation and retrieval.
- Coordinate object storage operations.
- Manage file deletion workflows.
- Apply file and media lifecycle requirements.

**Architectural Considerations:**

- Binary files are stored in Object Storage.
- File and media metadata is stored in PostgreSQL.
- The backend controls authorization for file operations.
- File metadata and stored objects must be managed consistently.

### 5.8 Application Service Dependency Rules

Application services:

- Coordinate use cases.
- Depend on Domain behavior and required abstractions.
- Depend on interfaces for infrastructure operations.
- Must not depend directly on Express or Socket.IO implementation details.
- Must not depend directly on Prisma implementation details.
- Must not contain transport-specific request or response handling.

## 6. Domain Layer

The Domain Layer contains ECHO's core business concepts, rules, and invariants.

It is independent of HTTP frameworks, database implementations, and external infrastructure technologies.

### 6.1 Identity and Access Domain

**Responsibilities:**

- Represent identity-related domain concepts.
- Define account-related business rules.
- Define relevant authentication and account invariants.
- Support account status and access-related domain behavior.

### 6.2 User Profile Domain

**Responsibilities:**

- Represent user profile concepts.
- Define profile-related business rules.
- Define profile visibility behavior.
- Support profile-related domain invariants.

### 6.3 Interests and Discovery Domain

**Responsibilities:**

- Represent user interests.
- Define interest-related business rules.
- Define matching eligibility.
- Represent discovery-related domain behavior.
- Support optional language filtering rules.

### 6.4 Conversation Domain

**Responsibilities:**

- Represent conversations and participants.
- Define conversation membership rules.
- Define conversation access invariants.
- Support conversation-related domain behavior.

### 6.5 Messaging Domain

**Responsibilities:**

- Represent messages.
- Define message-related business rules.
- Define sender and conversation-related invariants.
- Support message lifecycle rules.

### 6.6 Presence Domain

**Responsibilities:**

- Represent presence-related concepts.
- Define availability rules.
- Define last-seen and visibility behavior.
- Support privacy-related presence constraints.

### 6.7 Privacy Domain

**Responsibilities:**

- Define privacy-related business rules.
- Define visibility and access restrictions.
- Support user privacy preferences.
- Ensure domain operations respect applicable privacy constraints.

### 6.8 Media Domain

**Responsibilities:**

- Represent file and media metadata concepts.
- Define file ownership rules.
- Define applicable file lifecycle rules.
- Support media-related domain invariants.

### 6.9 Domain Layer Rules

- Domain logic must remain independent of infrastructure implementation details.
- Domain models must not depend on Prisma models.
- Domain components must not depend on Express or Socket.IO.
- Business invariants must be enforced within appropriate domain operations.
- Domain interfaces must be introduced only when justified by domain or application requirements.
- Aggregate boundaries must be established through detailed domain modeling.

## 7. Infrastructure Layer

The Infrastructure Layer provides concrete implementations of the technical interfaces required by the Application Layer and, where appropriate, the Domain Layer.

It isolates external technical dependencies from application workflows.

### 7.1 Prisma Data Access

**Technology:** Prisma ORM

**Database:** PostgreSQL

**Responsibilities:**

- Implement persistence interfaces.
- Execute database queries and mutations.
- Manage database transactions.
- Persist and retrieve application data.
- Persist authentication and session-related metadata.
- Persist file and media metadata.
- Support relational integrity.
- Coordinate database migrations.

**Architectural Rules:**

- Prisma is accessed through infrastructure data access components.
- Application services must not depend directly on Prisma implementation details.
- Domain entities must remain independent of Prisma models.
- Database operations must respect application and domain boundaries.
- Database access is restricted to authorized backend components.

### 7.2 Socket.IO Infrastructure

**Technology:** Socket.IO

**Responsibilities:**

- Manage real-time connection lifecycle.
- Establish authenticated connections.
- Manage connection-related infrastructure.
- Handle transport-level event communication.
- Deliver authorized real-time events.
- Coordinate communication with application workflows.

**Architectural Rules:**

- Socket.IO is part of the Backend Application.
- Socket.IO infrastructure must not contain domain business rules.
- Real-time transport concerns must remain separate from message and presence business logic.
- Connection authentication and event authorization must be enforced.
- The infrastructure must support the application's real-time communication requirements.

### 7.3 Authentication Infrastructure

**Responsibilities:**

- Implement access token generation and verification.
- Implement refresh token generation.
- Support secure refresh token storage and verification.
- Support refresh token rotation.
- Support session revocation.
- Manage secure cookie configuration.
- Provide password hashing and verification through Argon2id.
- Support CSRF-related security mechanisms.

**Architectural Considerations:**

The implementation follows ADR-006.

The approved strategy includes:

- HttpOnly Secure Cookies.
- Short-lived JWT Access Tokens.
- Opaque Refresh Tokens.
- Refresh Token Rotation.
- Hashed Refresh Token storage in PostgreSQL.
- CSRF protection.
- Session revocation.
- Argon2id password hashing.

Authentication infrastructure implements the technical mechanisms required by authentication application workflows.

### 7.4 Object Storage Adapter

**Responsibilities:**

- Implement file storage interfaces.
- Upload binary objects.
- Retrieve stored objects.
- Delete stored objects.
- Manage storage-related operations.
- Handle storage provider communication.
- Support file lifecycle workflows.

**Architectural Considerations:**

- Object Storage is the approved file and media storage strategy.
- PostgreSQL stores associated metadata.
- The specific Object Storage provider remains undecided.
- Provider-specific implementation details must remain isolated from application services.

### 7.5 External Integrations

External integrations may be introduced when required by approved product scope.

Potential integrations include:

- Email delivery providers.
- Monitoring and observability services.
- Other approved third-party services.

**Architectural Rules:**

- External integrations must be isolated behind appropriate adapters.
- External provider details must not leak into domain logic.
- Integration failures must be handled through appropriate application and infrastructure mechanisms.
- No external integration should be treated as approved merely because its component appears in this document.

Email delivery provider selection and monitoring provider selection remain undecided.

## 8. Shared Components

Shared Components provide cross-cutting functionality used by multiple backend areas.

They should remain focused and must not become a general location for unrelated business logic.

### 8.1 Error Handling

**Responsibilities:**

- Define application error types.
- Provide centralized error handling.
- Map application errors to appropriate HTTP responses.
- Produce consistent API error responses.
- Handle unexpected errors safely.
- Prevent sensitive internal information from being exposed.

API error responses follow the documented RFC 9457-style error response strategy.

### 8.2 Logging

**Responsibilities:**

- Provide structured application logging.
- Record relevant operational events.
- Record application failures.
- Support request and operation correlation.
- Prevent sensitive information from being logged.

### 8.3 Configuration

**Responsibilities:**

- Load environment-based configuration.
- Validate required configuration values.
- Centralize configuration access.
- Protect sensitive configuration values.
- Provide consistent configuration to application components.

### 8.4 Observability

**Responsibilities:**

- Provide application health checks.
- Support operational metrics.
- Support request correlation.
- Support error monitoring.
- Provide operational visibility.

The specific observability tools and providers remain undecided.

### 8.5 Security Utilities

**Responsibilities:**

- Provide reusable security-related utilities.
- Support safe request and data handling.
- Provide shared security mechanisms where appropriate.
- Avoid duplicating authentication and authorization business workflows.

Security utilities must not replace dedicated authentication and authorization components.

## 9. Component Interaction

### 9.1 HTTP Request Flow

The expected request flow is:

1. The client sends an HTTP request.
2. The API route identifies the target endpoint.
3. Applicable security middleware processes the request.
4. Request validation checks the incoming data.
5. The controller receives the validated request.
6. The controller invokes the appropriate Application Service.
7. The Application Service coordinates the required domain behavior.
8. The Application Service uses required interfaces for persistence or infrastructure operations.
9. Infrastructure implementations execute the required technical operations.
10. The result returns through the Application Layer.
11. The controller produces the HTTP response.
12. Shared error handling processes failures where applicable.

### 9.2 Authentication Flow

1. A client submits registration or login information.
2. The API Layer validates the incoming request.
3. The Authentication Service coordinates the authentication workflow.
4. Credentials are verified using the authentication infrastructure.
5. Required account and session operations are coordinated through application interfaces.
6. Prisma Data Access persists relevant session information in PostgreSQL.
7. The authentication infrastructure generates the required tokens and secure cookies.
8. The API Layer returns the appropriate authentication response.

### 9.3 Real-Time Messaging Flow

1. The client establishes a Socket.IO connection.
2. Socket.IO infrastructure authenticates the connection.
3. An authenticated client submits a messaging event.
4. The Socket.IO Event Handler validates the event.
5. The handler invokes the Message Service.
6. The Message Service enforces the applicable application and domain rules.
7. Message persistence is performed through the required data access interface.
8. The real-time infrastructure delivers the resulting event to authorized recipients.

### 9.4 Presence Flow

1. A client establishes or terminates a real-time connection.
2. Socket.IO infrastructure processes the connection lifecycle event.
3. The appropriate event handler invokes the Presence Service.
4. Presence-related domain rules and privacy constraints are evaluated.
5. Required presence state changes are persisted or coordinated.
6. Authorized recipients receive relevant presence updates.

### 9.5 File and Media Flow

1. A client initiates a file or media operation.
2. The API Layer validates the request and authentication context.
3. The File and Media Service coordinates the operation.
4. File ownership and authorization rules are enforced.
5. The Object Storage Adapter performs the required storage operation.
6. Prisma Data Access manages the associated metadata in PostgreSQL.
7. The application returns the appropriate result.

The architecture must account for partial failures between database and object storage operations.

## 10. Dependency Rules

The architecture follows Dependency Inversion and controlled dependency direction.

### 10.1 Allowed Dependencies

- API Layer may depend on the Application Layer.
- API Layer may use Shared Components.
- Application Layer may depend on Domain behavior.
- Application Layer may depend on interfaces defining required infrastructure operations.
- Infrastructure Layer implements interfaces required by the Application Layer.
- Infrastructure Layer may depend on Shared Components.
- Shared Components may be used by multiple layers where appropriate.

### 10.2 Restricted Dependencies

- Domain Layer must not depend on Infrastructure Layer implementations.
- Domain Layer must not depend on Express.
- Domain Layer must not depend on Socket.IO.
- Domain Layer must not depend on Prisma.
- Application Layer must not depend directly on Prisma implementation details.
- Application Layer must not depend directly on Express request or response objects.
- Application Layer must not depend directly on Socket.IO transport objects.
- Controllers must not directly access database implementations.
- Infrastructure-specific implementations must not leak into domain business logic.

### 10.3 Dependency Inversion

When an application workflow requires persistence or an external technical operation:

1. The Application Layer defines or consumes the required interface.
2. The Infrastructure Layer provides the concrete implementation.
3. The application receives the implementation through an appropriate composition or dependency injection mechanism.
4. The application remains independent of the concrete infrastructure technology.

For example:

- Message Service depends on a message persistence abstraction.
- Prisma Data Access implements that abstraction.
- The Message Service does not depend directly on Prisma Client.

The same principle applies to Object Storage and other infrastructure integrations.

## 11. Modular Monolith Boundaries

The backend is deployed as one application while maintaining logical module boundaries.

The following business areas should remain identifiable:

- Authentication and Identity.
- Users and Profiles.
- Interests and Discovery.
- Conversations.
- Messaging.
- Presence.
- Privacy.
- Files and Media.

Each module should own its relevant application workflows and domain responsibilities.

Cross-module interactions must occur through controlled application interfaces rather than unrestricted access to internal implementation details.

The exact module boundaries and aggregate relationships may be refined during detailed domain design.

## 12. Caching Strategy

The initial architecture does not introduce a distributed caching component.

According to ADR-010:

- PostgreSQL remains the primary persistent data store.
- Redis is not required initially.
- No distributed cache is assumed.
- Caching may be introduced later if justified by measured performance or scalability requirements.

Any future caching component must be evaluated for consistency, invalidation, operational complexity, and performance impact.

## 13. Testing Considerations

The component architecture should support testing at multiple levels.

### 13.1 Domain Testing

- Test domain business rules.
- Test domain invariants.
- Test value objects and domain behavior.
- Avoid dependencies on infrastructure implementations.

### 13.2 Application Testing

- Test application use cases.
- Test service orchestration.
- Test business workflow outcomes.
- Replace infrastructure interfaces with suitable test implementations where appropriate.

### 13.3 API Testing

- Test HTTP request handling.
- Test request validation.
- Test authentication and authorization.
- Test error response consistency.

### 13.4 Infrastructure Testing

- Test Prisma data access.
- Test Object Storage adapters.
- Test Socket.IO infrastructure.
- Test authentication infrastructure.

### 13.5 Integration Testing

- Test interactions between application modules.
- Test database integration.
- Test real-time application workflows.
- Test file and media workflows.
- Test relevant security boundaries.

Detailed testing requirements are defined in the testing documentation.

## 14. Architectural Decisions

This component architecture reflects the following approved decisions:

| ADR | Decision | Status |
|---|---|---|
| ADR-001 | Modular Monolith Architecture | Approved |
| ADR-002 | Node.js 24 + TypeScript + Express 5 | Approved |
| ADR-003 | PostgreSQL Database Strategy | Approved |
| ADR-004 | REST API and OpenAPI 3.1 | Approved |
| ADR-005 | Socket.IO for Real-Time Communication | Approved |
| ADR-006 | HttpOnly Secure Cookies Authentication Strategy | Approved |
| ADR-007 | Angular Signals + RxJS without NgRx initially | Approved |
| ADR-008 | Prisma ORM | Approved |
| ADR-009 | Object Storage + PostgreSQL Metadata | Approved |
| ADR-010 | No Distributed Cache Initially | Approved |

ADR-007 concerns the Angular Client architecture and is included for cross-container consistency. The component structure described in this document focuses on the Backend Application.

## 15. Open Architectural Decisions

The following details remain subject to further design and technical decisions:

- Exact domain entity and aggregate boundaries.
- Final module-level internal interfaces.
- Transaction boundaries across application workflows.
- Event delivery and failure-handling guarantees.
- Specific request validation library.
- Specific Object Storage provider.
- Email delivery provider and integration requirements.
- Observability and monitoring technology.
- Detailed authorization policy implementation.

These open items do not change the approved high-level component architecture.

Any significant architectural decision must be evaluated and documented through an appropriate Architecture Decision Record when necessary.

## 16. Diagram Reference

The visual component diagram is maintained separately using draw.io.

**Diagram Source:**

`docs/architecture/diagrams/component-diagram.drawio`

**Diagram Format:** Native draw.io file (`.drawio`).

The diagram should represent:

- Backend Application boundary.
- API Layer.
- Application Layer.
- Domain Layer.
- Infrastructure Layer.
- Shared Components.
- Main application services.
- Infrastructure adapters.
- Important dependency relationships.
- Relevant technology labels.

The diagram must follow the dependency rules defined in this document.

The native `.drawio` file is the source of truth for the visual representation.

SVG or PNG exports may be generated for documentation purposes.

## 17. Related Documents

- `docs/architecture/architecture-overview.md`
- `docs/architecture/system-context.md`
- `docs/architecture/container-diagram.md`
- `docs/architecture/deployment-diagram.md`
- `docs/architecture/data-flow-diagram.md`
- `docs/architecture/sequence-diagrams.md`
- `docs/architecture/decisions/`
- `docs/requirements/functional-requirements.md`
- `docs/requirements/business-rules.md`
- `docs/requirements/non-functional-requirements.md`
- `docs/requirements/privacy-requirements.md`
- `docs/requirements/data-lifecycle-requirements.md`
- `docs/testing/testing-strategy.md`

## 18. Document Governance

This document must be updated when:

- Backend component responsibilities change.
- Application module boundaries change significantly.
- New infrastructure adapters are introduced.
- Dependency rules change.
- Authentication architecture changes.
- Real-time communication architecture changes.
- Database or storage architecture changes.
- An approved ADR is superseded.

The associated draw.io diagram must be updated whenever the documented component architecture changes.

Any architectural change must be evaluated for its impact on security, privacy, reliability, scalability, testability, and maintainability.

---

**Document Status:** Draft — Pending Architecture Review  
**Version:** 0.2

**End of Document**