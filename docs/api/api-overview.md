# ECHO — API Overview

- **Document Status:** Draft
- **Version:** 0.1
- **API Style:** REST
- **Backend:** Node.js + TypeScript + Express 5
- **Primary Database:** PostgreSQL
- **Real-Time Communication:** WebSocket-based
- **API Base Path:** `/api/v1`

---

## 1. Purpose

This document defines the high-level API architecture for the ECHO application.

It describes the API responsibilities, communication model, architectural boundaries, and the relationship between the Angular client and the backend.

Detailed endpoint definitions and request/response contracts are documented separately.

## 2. API Responsibilities

The ECHO API is responsible for:

- User registration and authentication.
- User account management.
- Profile management.
- Interest management.
- User discovery and matching.
- Conversation management.
- Message persistence and retrieval.
- Privacy settings management.
- Session management.
- Authorization and access control.
- Input validation.
- Consistent error responses.

The API is the authoritative boundary for business rules and access control.

## 3. API Architecture

The API follows a REST-oriented architecture over HTTPS.

The backend is expected to use a Modular Monolith architecture.

Logical responsibilities include:

- Identity and Authentication.
- User Profiles.
- Interests and Discovery.
- Conversations.
- Messaging.
- Presence.
- Privacy.

These responsibilities are logical backend modules and do not imply independent services.

## 4. Client Communication

The Angular client communicates with the backend through:

### REST API

Used for:

- Authentication.
- User and profile operations.
- Interest management.
- Discovery requests.
- Conversation management.
- Message history.
- Privacy settings.
- Account management.

### WebSocket

Used for real-time communication responsibilities such as:

- Message delivery notifications.
- Presence updates.
- Conversation-related real-time events.

The exact event contracts are documented in `realtime-api.md`.

## 5. API Base URL

The proposed API base path is:

`/api/v1`

Example development URL:

`http://localhost:3000/api/v1`

Production must use HTTPS.

The production hostname and deployment configuration remain undecided.

## 6. API Design Principles

The API must follow these principles:

1. Resource-oriented endpoint design.
2. Consistent HTTP semantics.
3. Explicit request and response contracts.
4. Server-side validation.
5. Server-side authorization.
6. Consistent error handling.
7. Secure authentication.
8. Predictable pagination.
9. Backward-compatible evolution where possible.
10. No exposure of internal database structures.

## 7. API and Database Boundaries

The API must not expose PostgreSQL tables or database implementation details directly.

The expected request flow is:

Angular Client → API Route → Middleware → Controller → Application Service → Repository → PostgreSQL

The response follows the reverse direction.

Controllers should remain thin and delegate business operations to application services.

Database access must remain inside the infrastructure and data-access boundaries.

## 8. Security Responsibilities

The API must enforce:

- Authentication for protected operations.
- Authorization for resource access.
- Input validation.
- Rate limiting where required.
- Secure session handling.
- Protection against unauthorized data access.
- Privacy and visibility rules.
- Safe error responses.
- Request size restrictions.
- Appropriate security headers.

Client-side checks must never replace backend enforcement.

## 9. API Environments

The API is expected to operate in:

- Development.
- Testing.
- Staging.
- Production.

Environment-specific configuration must be managed outside source code.

Secrets must not be committed to the repository.

## 10. API Documentation

API contracts should be documented using OpenAPI.

The documentation must describe:

- Endpoint paths.
- HTTP methods.
- Authentication requirements.
- Request parameters.
- Request bodies.
- Response schemas.
- Status codes.
- Error responses.
- Pagination behavior.

The exact OpenAPI tooling and generated documentation location remain pending.

## 11. Related Documents

- `api-design-guidelines.md`
- `api-endpoints.md`
- `authentication-and-authorization.md`
- `error-handling.md`
- `realtime-api.md`
- `api-versioning-and-documentation.md`
- `docs/architecture/architecture-overview.md`
- `docs/architecture/decisions/ADR-004-api-design-style.md`
- `docs/architecture/decisions/ADR-005-real-time-communication.md`

## 12. Document Governance

This document defines the proposed API architecture.

It must be reconciled with the final requirements, architecture decisions, and implementation contracts before API implementation is considered complete.