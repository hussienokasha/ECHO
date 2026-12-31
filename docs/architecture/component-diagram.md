# ECHO — Backend Component Diagram

**Document Status:** Draft  
**Version:** 0.1  
**Architecture Level:** C4 — Component Level  
**Parent Document:** `architecture-overview.md`  
**Diagram Source:** `docs/architecture/diagrams/component-diagram.drawio`  
**Diagram Tool:** draw.io (diagrams.net)

---

## 1. Purpose

This document describes the proposed internal component structure of the ECHO Backend API.

It identifies the main responsibilities, boundaries, and interactions between backend components.

The purpose is to establish a clear architectural direction before implementation, without prematurely locking in technical details that remain undecided.

## 2. Scope

This diagram focuses on the Backend API application.

It covers:

- API routing and request handling.
- Authentication and authorization responsibilities.
- Application and domain logic.
- Data access responsibilities.
- Real-time communication responsibilities.
- Cross-cutting infrastructure components.

It does not define the final database schema, API contracts, or deployment topology.

## 3. High-Level Component Structure

The proposed backend is organized into the following logical layers:

1. API Layer
2. Application Layer
3. Domain Layer
4. Infrastructure Layer
5. Shared Components

These are logical boundaries. They do not necessarily represent separate processes or deployable services.

## 4. API Layer

The API Layer receives external requests and coordinates their handling.

### 4.1 Routes

Responsibilities:

- Define API endpoints.
- Map HTTP methods and paths to handlers.
- Apply route-level middleware.
- Delegate requests to the appropriate controllers.

### 4.2 Controllers

Responsibilities:

- Receive validated HTTP requests.
- Extract request parameters and authenticated user context.
- Call the appropriate application services.
- Convert application results into HTTP responses.
- Avoid containing business rules or direct database operations.

### 4.3 Request Validation

Responsibilities:

- Validate request payloads and parameters.
- Enforce input structure and basic constraints.
- Return consistent validation errors.
- Prevent invalid input from reaching application logic.

The validation library and exact validation strategy remain open.

## 5. Application Layer

The Application Layer coordinates use cases and business workflows.

Proposed application components include:

### 5.1 Authentication Service

Responsibilities:

- Coordinate registration and login workflows.
- Coordinate credential verification.
- Manage authentication-related operations.
- Integrate with token or session infrastructure.

### 5.2 User Service

Responsibilities:

- Coordinate user account operations.
- Manage profile-related use cases.
- Enforce application-level user rules.
- Coordinate user-related data access.

### 5.3 Interest and Discovery Service

Responsibilities:

- Manage user interest operations.
- Coordinate discovery requests.
- Apply the approved interest matching criteria.
- Apply optional language filtering when enabled.

### 5.4 Conversation Service

Responsibilities:

- Coordinate conversation creation and retrieval.
- Enforce conversation access rules.
- Coordinate participant-related operations.

### 5.5 Message Service

Responsibilities:

- Coordinate message creation and retrieval.
- Enforce message-related business rules.
- Coordinate persistence and real-time message delivery.

### 5.6 Presence Service

Responsibilities:

- Coordinate online and offline presence.
- Manage availability and last-seen workflows.
- Coordinate typing indicator updates.
- Apply relevant privacy and visibility rules.

These are logical service responsibilities. Their final boundaries may change after domain modeling.

## 6. Domain Layer

The Domain Layer contains the core business concepts and rules of ECHO.

Potential domain areas include:

- Identity and Access
- User Profiles
- Interests and Discovery
- Conversations
- Messaging
- Presence
- Privacy

Responsibilities:

- Represent domain entities and value objects.
- Define business invariants.
- Encapsulate domain behavior.
- Remain independent of HTTP and database implementation details.

The exact domain model and aggregate boundaries will be defined during detailed domain design.

## 7. Infrastructure Layer

The Infrastructure Layer provides implementations for external technical dependencies.

### 7.1 Data Access

Responsibilities:

- Implement persistence operations.
- Provide repositories or equivalent data access abstractions.
- Translate between persistence models and domain/application models where needed.
- Handle database-specific operations.

The database technology and data access approach remain undecided.

### 7.2 Real-Time Communication

Responsibilities:

- Manage real-time connections.
- Handle connection lifecycle events.
- Deliver messages and presence updates.
- Coordinate typing indicator events.
- Enforce authenticated connection access.

The real-time technology and exact integration strategy remain open.

### 7.3 Authentication Infrastructure

Responsibilities:

- Implement token or session mechanisms.
- Verify authentication credentials or tokens.
- Provide authenticated identity context.
- Support secure credential handling.

The final authentication strategy is pending an architecture decision.

### 7.4 External Integrations

Potential responsibilities:

- Email delivery.
- File or media storage.
- Monitoring and observability integrations.
- Other approved third-party services.

Only integrations required by approved product scope should be implemented.

## 8. Shared Components

Shared components provide functionality used across multiple backend areas.

Proposed components include:

### 8.1 Error Handling

- Centralized error definitions.
- Consistent error response formatting.
- Appropriate HTTP status mapping.
- Safe handling of unexpected errors.

### 8.2 Logging

- Structured application logging.
- Error and operational event recording.
- Avoidance of sensitive information in logs.

### 8.3 Configuration

- Environment-based configuration.
- Configuration validation.
- Centralized access to application settings.

### 8.4 Security Middleware

- Authentication enforcement.
- Authorization checks where appropriate.
- Request security controls.
- Rate limiting when defined by the security design.

### 8.5 Observability

- Health checks.
- Operational metrics.
- Request correlation.
- Error monitoring.

The exact observability stack remains undecided.

## 9. Component Interaction

The expected request flow is:

1. A client sends an HTTP request.
2. A route identifies the target endpoint.
3. Middleware performs applicable security and validation checks.
4. A controller receives the request.
5. The controller invokes an application service.
6. The application service coordinates domain behavior.
7. Required persistence or infrastructure operations are performed.
8. The result returns through the application and API layers.
9. The controller produces the HTTP response.

For real-time operations:

1. A client establishes an authenticated real-time connection.
2. The real-time component validates the connection context.
3. Incoming events are routed to the appropriate application workflow.
4. Domain and application rules are enforced.
5. Events are persisted or delivered as required.
6. Authorized recipients receive the resulting real-time event.

## 10. Dependency Rules

The proposed dependency direction is:

- API Layer may depend on the Application Layer.
- Application Layer may depend on Domain abstractions and required interfaces.
- Domain Layer must not depend on HTTP, database, or infrastructure implementations.
- Infrastructure Layer implements interfaces required by the Application or Domain Layers.
- Shared Components may be used across layers when their responsibilities justify it.

Direct database access from controllers should be avoided.

Business rules should not be implemented inside route handlers or HTTP middleware.

## 11. Diagram Reference

The visual component diagram will be maintained separately:

`docs/architecture/diagrams/component-diagram.drawio`

The diagram should show:

- Backend application boundary.
- Main logical layers.
- Application services.
- Shared components.
- Infrastructure dependencies.
- Important dependency and interaction directions.

The native `.drawio` file is the source of truth. SVG or PNG exports may be generated for documentation purposes.

## 12. Architectural Considerations

The component structure should support:

- Clear separation of responsibilities.
- Testable application workflows.
- Independent evolution of domain areas.
- Secure access to application capabilities.
- Maintainable persistence and infrastructure integrations.
- Future scaling without requiring premature service decomposition.

The structure is compatible with a Modular Monolith approach, but this architecture style has not yet been formally approved.

## 13. Open Architectural Decisions

The following decisions remain pending:

- Final backend module boundaries.
- Domain entity and aggregate design.
- Repository and data access strategy.
- Database technology.
- Authentication and session strategy.
- Real-time communication technology.
- Event handling and delivery guarantees.
- Transaction management.
- Caching strategy.
- Logging and monitoring stack.

These decisions should be evaluated and documented through Architecture Decision Records when appropriate.

## 14. Related Documents

- `docs/architecture/architecture-overview.md`
- `docs/architecture/system-context.md`
- `docs/architecture/container-diagram.md`
- `docs/architecture/decisions/`
- `docs/requirements/functional-requirements.md`
- `docs/requirements/non-functional-requirements.md`
- `docs/requirements/privacy-requirements.md`

---

**Document Status:** Draft — Pending Architecture Review  
**Approval:** Not yet approved