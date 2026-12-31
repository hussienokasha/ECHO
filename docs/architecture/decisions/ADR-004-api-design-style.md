# ADR-004: API Design Style

**Project:** ECHO  
**Status:** Proposed  
**Date:** 2026-12-29  
**Decision Category:** API Architecture  
**Decision Scope:** Client-Backend Communication

---

## 1. Context

ECHO requires a consistent communication interface between its Angular frontend and Node.js backend.

The API must support:

- Authentication and account management.
- User profile operations.
- Interest management.
- User discovery.
- Conversations.
- Messaging.
- Privacy settings.
- Future application capabilities.

The API should be predictable, secure, maintainable, and suitable for frontend integration.

## 2. Decision Drivers

The API design should:

1. Provide a consistent interface.
2. Support standard HTTP operations.
3. Enable clear resource-oriented endpoints.
4. Support request validation.
5. Provide consistent error responses.
6. Support pagination and filtering.
7. Enable API documentation.
8. Support version evolution.
9. Integrate naturally with Angular.
10. Avoid unnecessary communication complexity.

## 3. Considered Options

### Option A: REST API

**Advantages:**

- Mature and widely adopted.
- Uses standard HTTP methods and status codes.
- Easy integration with Angular.
- Straightforward caching and infrastructure support.
- Supports standard API documentation tools.
- Suitable for resource-oriented operations.

**Disadvantages:**

- May require multiple requests for complex screens.
- Response structures require deliberate design.
- Resource boundaries and endpoint conventions need consistency.

### Option B: GraphQL

**Advantages:**

- Flexible client-controlled data selection.
- Can reduce over-fetching and under-fetching.
- Provides a typed query schema.

**Disadvantages:**

- Additional schema and resolver complexity.
- More complicated authorization and caching considerations.
- Requires additional operational and security controls.

### Option C: RPC-Based API

**Advantages:**

- Operation-oriented interface.
- Strongly typed contracts are possible.
- Can be efficient for internal service communication.

**Disadvantages:**

- Less naturally aligned with resource-oriented HTTP conventions.
- Requires additional conventions for external API consistency.

## 4. Proposed Decision

Adopt **REST API over HTTPS** as the primary communication style between the Angular Client and Backend API.

The API should use resource-oriented endpoint design and standard HTTP semantics.

## 5. API Design Guidelines

If approved:

### 5.1 HTTP Methods

Use HTTP methods according to their intended semantics:

- GET: Retrieve resources.
- POST: Create resources or execute operations where appropriate.
- PUT: Replace resources.
- PATCH: Partially update resources.
- DELETE: Delete resources.

### 5.2 Response Structure

Responses should follow consistent conventions.

Successful and failed responses should have predictable structures.

The existing backend error response format may be used as a starting point:

- `success`
- `error`
- `code`
- `message`

The final response contract must be documented separately.

### 5.3 Error Handling

- Use appropriate HTTP status codes.
- Avoid exposing internal implementation details.
- Provide stable application error codes.
- Centralize error formatting.

### 5.4 Pagination and Filtering

Collection endpoints should support consistent pagination where required.

Filtering and sorting must be explicitly defined and validated.

### 5.5 API Versioning

An API versioning strategy must be defined before public API contracts are finalized.

A URL-based versioning approach may be evaluated.

### 5.6 Documentation

API contracts should be documented using an appropriate specification format, with OpenAPI as a candidate.

## 6. Consequences

### Positive Consequences

- Predictable client-server communication.
- Straightforward Angular integration.
- Mature tooling and ecosystem.
- Clear resource-oriented contracts.
- Easier API testing and documentation.

### Negative Consequences

- Some complex screens may require multiple requests.
- API contracts need careful evolution.
- Pagination, filtering, and error conventions require standardization.

## 7. Rejected Alternatives

**GraphQL:** Not selected because its flexibility and additional complexity are not currently justified by ECHO's requirements.

**RPC-Based API:** Not selected as the primary external client interface because REST provides a more straightforward resource-oriented approach.

## 8. Implementation Implications

If approved:

- Define API resource boundaries.
- Establish endpoint naming conventions.
- Standardize request and response contracts.
- Define pagination and filtering.
- Establish error response conventions.
- Define API versioning.
- Document endpoints and schemas.
- Implement contract and integration tests.

## 9. Review Triggers

Reconsider this decision if:

- Client data requirements become significantly more complex.
- REST introduces substantial performance or integration limitations.
- Multiple clients require fundamentally different data access patterns.

## 10. Related Documents

- `docs/architecture/architecture-overview.md`
- `docs/architecture/component-diagram.md`
- `docs/architecture/decisions/ADR-002-backend-technology-stack.md`
- `docs/requirements/functional-requirements.md`
- `docs/requirements/non-functional-requirements.md`

---

**ADR Status:** Proposed — Awaiting Review and Approval  
**Approval Date:** Pending