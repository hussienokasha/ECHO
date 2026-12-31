# ADR-002: Backend Technology Stack

**Project:** ECHO  
**Status:** Proposed  
**Date:** 2026-12-29  
**Decision Category:** Technology  
**Decision Scope:** Backend Technology Stack

---

## 1. Context

ECHO requires a backend platform capable of supporting:

- User authentication and account management.
- Profile and interest management.
- User discovery and matching.
- Conversations and messaging.
- Real-time communication.
- Privacy and authorization.
- Persistent data management.
- Future scalability and maintainability.

The backend should provide a consistent development experience, strong typing, reliable tooling, and compatibility with the selected frontend ecosystem.

The project has already initialized its backend using:

- Node.js
- TypeScript
- Express 5

This ADR evaluates whether these technologies should remain the foundation of the backend.

## 2. Decision Drivers

The selected technology stack should:

1. Support TypeScript throughout the backend.
2. Provide a mature HTTP server framework.
3. Support REST API development.
4. Support real-time communication integration.
5. Provide strong ecosystem and community support.
6. Support automated testing.
7. Integrate with the Angular frontend ecosystem.
8. Remain practical for a Modular Monolith.
9. Support maintainable application architecture.
10. Avoid unnecessary framework complexity.

## 3. Considered Options

### Option A: Node.js + TypeScript + Express

**Advantages:**

- Mature and widely adopted ecosystem.
- Flexible application architecture.
- Lightweight framework.
- Strong TypeScript support.
- Large middleware ecosystem.
- Straightforward REST API implementation.
- Can support WebSocket-based communication through compatible libraries.

**Disadvantages:**

- Requires deliberate architectural organization.
- Does not impose strong module or dependency conventions.
- Validation, dependency injection, and other architectural concerns require additional decisions.
- Flexibility can result in inconsistent implementation without standards.

### Option B: Node.js + TypeScript + NestJS

**Advantages:**

- Structured application architecture.
- Built-in module and dependency injection concepts.
- Strong TypeScript integration.
- Established patterns for guards, pipes, interceptors, and providers.
- Support for REST and real-time communication.

**Disadvantages:**

- More framework concepts to learn and maintain.
- Additional abstraction and conventions.
- Potentially unnecessary complexity for the initial application.
- Greater framework dependency.

### Option C: Node.js + TypeScript + Fastify

**Advantages:**

- Performance-oriented HTTP framework.
- Built-in schema-based validation capabilities.
- Plugin-based architecture.
- TypeScript support.
- Suitable for API-focused applications.

**Disadvantages:**

- Requires architectural conventions to be established.
- Different ecosystem and middleware compatibility compared with Express.
- Some integrations may require framework-specific adaptation.

### Option D: Alternative Backend Platforms

Other platforms such as Java with Spring Boot or .NET with ASP.NET Core are technically viable.

However, introducing a different backend language and ecosystem would increase the technology diversity of the project without an established requirement that justifies it.

## 4. Proposed Decision

Adopt the following backend technology stack:

| Concern | Proposed Technology |
|---|---|
| Runtime | Node.js |
| Language | TypeScript |
| HTTP Framework | Express 5 |
| API Style | REST |
| Real-Time Communication | Technology pending ADR |
| Package Management | npm |
| Development Execution | tsx |
| Compilation | TypeScript Compiler |
| Testing Framework | Pending decision |
| Validation Library | Pending decision |
| Database | Pending decision |

The backend will use TypeScript in strict mode.

Express will provide HTTP request routing and middleware capabilities, while application and domain logic will remain independent of the HTTP framework.

## 5. Architectural Guidelines

If approved, the following guidelines will apply:

### 5.1 TypeScript

- Use TypeScript for backend application code.
- Enable strict type checking.
- Avoid unnecessary use of `any`.
- Define explicit types for important application contracts.
- Keep domain types independent of framework-specific request and response types.

### 5.2 Node.js

- Use a supported Node.js release.
- Keep runtime and package versions documented.
- Handle asynchronous operations consistently.
- Avoid blocking the event loop with expensive synchronous operations.
- Manage process shutdown and application lifecycle appropriately.

### 5.3 Express

- Keep route definitions separate from business logic.
- Use controllers for HTTP request coordination.
- Centralize error handling.
- Validate incoming requests.
- Apply authentication and authorization middleware where appropriate.
- Avoid direct database access from controllers.

### 5.4 Dependency Management

- Use npm for dependency management.
- Commit the package lockfile.
- Avoid unnecessary dependencies.
- Review dependency security and maintenance status.
- Separate production and development dependencies correctly.

### 5.5 Module System

The backend module system requires explicit review.

The current repository uses:

- `"type": "commonjs"` in `package.json`.
- `NodeNext` for TypeScript module configuration.

The final ESM/CommonJS strategy must be evaluated and documented before it is standardized across the backend.

## 6. Consequences

### Positive Consequences

- Consistent TypeScript development across frontend and backend.
- Lower technology diversity.
- Flexible architecture.
- Mature ecosystem.
- Straightforward REST API implementation.
- Compatibility with the proposed Modular Monolith structure.

### Negative Consequences

- Architectural consistency depends on project conventions.
- Additional libraries and standards are required for validation, testing, and other concerns.
- Express does not enforce domain boundaries automatically.
- The team must maintain clear dependency rules.

## 7. Rejected Alternatives

**NestJS:** Not selected as the initial framework because its additional architectural abstractions are not currently justified.

**Fastify:** Not selected because the existing Express implementation provides a practical starting point, and no demonstrated requirement currently justifies migration.

**Different Backend Platform:** Not selected because maintaining a TypeScript-based application ecosystem is currently preferable.

These alternatives may be reconsidered if requirements or technical constraints change.

## 8. Implementation Implications

If approved:

- Continue development using Node.js, TypeScript, and Express 5.
- Standardize the TypeScript module system.
- Establish backend coding conventions.
- Select a testing framework.
- Select a request validation approach.
- Define API error and response conventions.
- Establish dependency management and security review practices.
- Keep framework-specific code outside domain logic.

## 9. Review Triggers

Reconsider this decision if:

- Express becomes a significant architectural limitation.
- Performance requirements cannot be satisfied.
- Framework integration requirements materially change.
- Maintenance or ecosystem considerations change.
- A new framework provides demonstrable benefits that justify migration costs.

## 10. Related Documents

- `docs/architecture/architecture-overview.md`
- `docs/architecture/component-diagram.md`
- `docs/architecture/container-diagram.md`
- `docs/architecture/decisions/ADR-001-architecture-style.md`
- `docs/requirements/non-functional-requirements.md`
- `docs/requirements/open-questions-and-pending-decisions.md`

---

**ADR Status:** Proposed — Awaiting Review and Approval  
**Decision Owner:** Project Architecture  
**Approval Date:** Pending