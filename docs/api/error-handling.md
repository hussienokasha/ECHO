# ECHO — API Error Handling

- **Document Status:** Draft
- **Version:** 0.1
- **Backend:** Express 5 + TypeScript

---

## 1. Purpose

This document defines the API error-handling strategy for ECHO.

It establishes consistent error responses, HTTP status mapping, validation behavior, and the separation between expected application errors and unexpected system failures.

## 2. Error Handling Principles

The API must:

1. Return consistent error structures.
2. Use appropriate HTTP status codes.
3. Avoid exposing internal implementation details.
4. Distinguish expected application errors from unexpected failures.
5. Log unexpected failures securely.
6. Preserve useful validation information.
7. Avoid exposing sensitive information.
8. Handle asynchronous errors consistently.

## 3. Standard Error Response

The proposed response format is:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request contains invalid data."
  }
}
```

Validation responses may include a documented `details` property:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed.",
    "details": [
      {
        "field": "email",
        "message": "A valid email address is required."
      }
    ]
  }
}
```

The response must not expose stack traces, SQL statements, internal file paths, or secrets.

## 4. Error Categories

### 4.1 Validation Errors

Returned when request data does not satisfy validation requirements.

Examples:

- Missing required fields.
- Invalid email format.
- Invalid identifier.
- Unsupported field values.
- Interest selection exceeds the allowed maximum.

Expected status: `400 Bad Request` or `422 Unprocessable Content`, according to the final validation policy.

### 4.2 Authentication Errors

Returned when authentication is missing or invalid.

Examples:

- Missing authentication credentials.
- Invalid credentials.
- Expired session.
- Revoked session.

Expected status: `401 Unauthorized`.

### 4.3 Authorization Errors

Returned when the authenticated user does not have permission to perform an operation.

Examples:

- Updating another user's private profile.
- Accessing an unauthorized conversation.
- Sending a message without valid membership.

Expected status: `403 Forbidden`, or `404 Not Found` where resource-disclosure policy requires hiding existence.

### 4.4 Not Found Errors

Returned when a requested resource cannot be found or is intentionally concealed by access policy.

Expected status: `404 Not Found`.

### 4.5 Conflict Errors

Returned when an operation conflicts with existing application state.

Examples:

- Duplicate identity.
- Duplicate user-interest association where not handled idempotently.
- Invalid state transition.
- Conflicting resource creation.

Expected status: `409 Conflict`.

### 4.6 Rate Limit Errors

Returned when a client exceeds the applicable request limit.

Expected status: `429 Too Many Requests`.

A `Retry-After` header may be included when appropriate.

### 4.7 Internal Errors

Returned when an unexpected server-side failure occurs.

Expected status: `500 Internal Server Error`.

The response must contain a generic message.

### 4.8 Service Unavailability

Returned when the service cannot currently process requests.

Expected status: `503 Service Unavailable`.

A `Retry-After` header may be included when recovery timing is known.

## 5. Error Codes

Application errors should use stable machine-readable codes.

Proposed examples:

| Error Code | Meaning |
|---|---|
| `VALIDATION_ERROR` | Invalid request data |
| `UNAUTHORIZED` | Authentication required or invalid |
| `FORBIDDEN` | Operation not permitted |
| `NOT_FOUND` | Resource unavailable |
| `CONFLICT` | Resource or state conflict |
| `RATE_LIMIT_EXCEEDED` | Request limit exceeded |
| `INTERNAL_SERVER_ERROR` | Unexpected server failure |
| `SERVICE_UNAVAILABLE` | Service temporarily unavailable |

More specific codes may be introduced for domain-level errors.

Codes must remain stable even if the human-readable message changes.

## 6. Backend Error Architecture

The backend should distinguish:

- Domain errors.
- Application errors.
- Validation errors.
- Infrastructure errors.
- Unexpected runtime errors.

Expected application errors should be represented through controlled error classes or an equivalent structured error model.

The global Express error-handling middleware should translate errors into HTTP responses.

Controllers and application services should not independently construct inconsistent error response formats.

## 7. Express Error Handling

The global error handler must:

- Receive errors propagated through the Express request pipeline.
- Recognize known application errors.
- Handle unexpected exceptions.
- Log unexpected failures.
- Return a safe response.
- Avoid sending a second response after headers have been sent.
- Respect Express 5 asynchronous error propagation.
- Handle relevant parser and middleware errors.

The error handler must be registered after routes and other applicable middleware.

## 8. Validation Error Handling

Validation errors should identify the relevant input fields.

The response must not include:

- Raw submitted passwords.
- Authentication tokens.
- Sensitive personal information.
- Internal validator implementation details.

Validation behavior must remain consistent across request bodies, query parameters, and route parameters.

## 9. Logging

Unexpected errors should be logged with appropriate operational context.

Where available, logs should include:

- Timestamp.
- Error classification.
- Request or correlation identifier.
- HTTP method.
- Route template.
- Relevant status code.
- Safe diagnostic context.

Logs must not include secrets or unnecessary sensitive data.

Stack traces may be retained in protected server-side logs, but must never be returned to clients.

## 10. Request Correlation

The API should support a request or correlation identifier.

The identifier can help associate:

- Client error reports.
- Backend logs.
- Operational monitoring.
- Distributed traces if introduced later.

The exact header name and propagation strategy remain to be defined.

## 11. Database Error Translation

Database errors must be translated into safe application-level errors.

Examples include:

- Unique constraint violations.
- Foreign key violations.
- Check constraint violations.
- Connection failures.
- Query timeouts.

Raw PostgreSQL error messages must not be returned to API consumers.

The backend should distinguish expected constraint conflicts from unexpected database failures.

## 12. Error Handling and Security

Error responses must not enable:

- User enumeration.
- Credential discovery.
- Internal infrastructure disclosure.
- SQL structure disclosure.
- Unauthorized resource discovery.
- Exposure of private data.

Error handling must follow the application's privacy and security requirements.

## 13. Frontend Integration

The Angular client should:

- Handle documented HTTP status codes.
- Display safe and useful messages.
- Distinguish validation errors from general failures.
- Handle expired authentication.
- Avoid exposing raw backend exceptions.
- Support request correlation when available.

Frontend behavior must not replace backend error enforcement.

## 14. Deferred Decisions

- Final validation status-code convention.
- Error-code naming policy.
- Validation details schema.
- Correlation header name.
- Logging framework.
- Error monitoring platform.
- Rate-limit error contract.
- Database error mapping.
- Public versus concealed resource errors.

## 15. Related Documents

- `api-overview.md`
- `api-design-guidelines.md`
- `api-endpoints.md`
- `authentication-and-authorization.md`
- `docs/architecture/decisions/ADR-002-backend-technology-stack.md`
- `docs/requirements/non-functional-requirements.md`
- `docs/requirements/privacy-requirements.md`

## 16. Document Governance

This document defines the proposed API error-handling contract.

The final behavior must be aligned with backend error classes, middleware implementation, OpenAPI documentation, and frontend error handling.