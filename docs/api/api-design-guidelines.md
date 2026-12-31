# ECHO — API Design Guidelines

- **Document Status:** Draft
- **Version:** 0.1
- **API Style:** REST
- **Transport:** HTTPS

---

## 1. Purpose

This document establishes consistent REST API design conventions for ECHO.

All backend modules must follow these guidelines to provide predictable and maintainable API contracts.

## 2. Resource Naming

Resource names must:

- Use plural nouns.
- Use lowercase letters.
- Use kebab-case when multiple words are required.
- Represent resources rather than actions.
- Avoid unnecessary abbreviations.

Examples:

```text
/users
/profiles
/interests
/conversations
/messages
/privacy-settings
```

## 3. HTTP Methods

| Method | Purpose |
|---|---|
| GET | Retrieve resources |
| POST | Create resources or execute explicitly defined operations |
| PUT | Replace a resource |
| PATCH | Partially update a resource |
| DELETE | Delete or deactivate a resource according to its contract |

Endpoints must use HTTP methods consistently.

GET requests must not modify application state.

## 4. HTTP Status Codes

The API should use standard HTTP status codes.

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 202 | Request accepted for asynchronous processing |
| 204 | Successful request with no response body |
| 400 | Invalid request |
| 401 | Authentication required or invalid |
| 403 | Access denied |
| 404 | Resource not found |
| 409 | Resource conflict |
| 422 | Semantically invalid request, where applicable |
| 429 | Rate limit exceeded |
| 500 | Unexpected server error |
| 503 | Service temporarily unavailable |

The final status-code mapping must remain consistent with the backend error-handling implementation.

## 5. Request Format

JSON is the default request and response format.

Clients should send:

`Content-Type: application/json`

Requests containing files may use an appropriate multipart format when file-upload functionality is defined.

The API must validate request bodies, query parameters, and route parameters.

## 6. Response Format

Successful responses should use consistent JSON structures.

Example:

```json
{
  "success": true,
  "data": {
    "id": "resource-id"
  }
}
```

Responses without a resource body may use HTTP 204.

The API must not expose database-specific fields or internal implementation details.

## 7. Error Format

Error responses should follow a consistent structure.

Example:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request contains invalid data."
  }
}
```

Additional validation details may be included through a documented `details` field.

Sensitive internal information must never be returned.

See `error-handling.md`.

## 8. Filtering

Filtering should use query parameters.

Example:

```http
GET /api/v1/discovery?language=en
```

Only documented filters are supported.

Filtering must be validated and authorized by the backend.

## 9. Sorting

Sorting should use explicit query parameters where required.

Example:

```http
GET /api/v1/conversations?sort=updatedAt&order=desc
```

The API must define allowed sort fields and directions.

Arbitrary database column names must not be accepted from clients.

## 10. Pagination

Paginated endpoints must define a consistent pagination contract.

Cursor-based pagination is preferred for large or continuously changing collections, especially messages.

An illustrative response:

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "nextCursor": "opaque-cursor",
    "hasMore": true
  }
}
```

The cursor must be treated as opaque by the client.

Exact pagination parameters and response fields will be finalized in endpoint contracts.

## 11. Resource Identifiers

Resource identifiers must be opaque to API consumers.

The current database design proposes UUID identifiers, but the final identifier strategy remains subject to database design approval.

Clients must not depend on identifier internals.

## 12. Validation

Validation must occur on the backend.

Validation should cover:

- Required fields.
- Data types.
- String lengths.
- Allowed values.
- Identifier formats.
- Business constraints.
- Cross-field dependencies.
- Resource ownership and authorization.

Validation errors should identify the relevant fields without exposing internal details.

## 13. Idempotency

Operations that may be retried and could create duplicate effects should be evaluated for idempotency support.

Potential use cases include:

- Message submission.
- Resource creation.
- Payment-like or externally integrated operations, if introduced.

An idempotency mechanism must define key scope, retention, conflict behavior, and response replay semantics.

The exact implementation remains undecided.

## 14. Security Guidelines

All endpoints must follow these principles:

- Use HTTPS in production.
- Authenticate protected operations.
- Authorize every resource access.
- Validate all external input.
- Use parameterized database queries.
- Avoid exposing secrets.
- Apply rate limits where appropriate.
- Avoid trusting client-supplied ownership information.
- Protect sensitive operations against abuse.

## 15. Compatibility

Changes to existing API contracts must consider existing clients.

Breaking changes should be introduced through an approved versioning strategy.

Additive changes must still be evaluated for compatibility.

## 16. Related Documents

- `api-overview.md`
- `api-endpoints.md`
- `authentication-and-authorization.md`
- `error-handling.md`
- `api-versioning-and-documentation.md`

## 17. Document Governance

These guidelines are the proposed API conventions for ECHO.

Final conventions must be reflected consistently in the OpenAPI specification and backend implementation.