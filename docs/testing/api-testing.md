# ECHO API Testing

**Document Status:** Draft  
**Version:** 0.1  
**Project:** ECHO

---

## 1. Purpose

This document defines the testing approach for the ECHO REST API.

It covers endpoint behavior, request validation, authentication, authorization, response contracts, database integration, and error handling.

## 2. API Testing Objectives

API testing should verify:

- Correct HTTP methods and routes.
- Request validation.
- Response structure.
- HTTP status codes.
- Authentication enforcement.
- Authorization enforcement.
- Business rule enforcement.
- Data persistence.
- Error consistency.
- API compatibility.

## 3. Endpoint Coverage

The endpoint test suite should cover the proposed API domains:

- Authentication.
- Users.
- Profiles.
- Interests.
- Discovery.
- Conversations.
- Messages.
- Privacy.
- Presence.
- Health and readiness.

The endpoint catalog remains subject to final API design review.

## 4. Request Validation

Test cases should cover:

- Missing required fields.
- Invalid field types.
- Invalid formats.
- Empty values.
- Maximum and minimum lengths.
- Unexpected fields.
- Invalid identifiers.
- Invalid query parameters.
- Unsupported content types.
- Malformed JSON.

Validation must be enforced by the backend regardless of frontend validation.

## 5. Authentication Testing

Scenarios should include:

- Successful authentication.
- Invalid credentials.
- Missing credentials.
- Expired authentication.
- Revoked session.
- Invalid refresh operation.
- Logout behavior.
- Access to protected endpoints without authentication.

Final test details depend on the authentication mechanism approved in ADR-006.

## 6. Authorization Testing

Authorization tests should verify:

- Users can access their own permitted resources.
- Users cannot access unauthorized private resources.
- Conversation access requires appropriate membership.
- Message operations respect conversation permissions.
- Users cannot modify another user's protected profile data.
- Administrative permissions are not implicitly granted to ordinary users.

## 7. Business Rule Testing

Important ECHO rules include:

- Minimum user age is 18.
- A user cannot exceed 10 interests.
- At least one shared interest is required for interest-based matching.
- Language filtering is optional.
- No age matching filter should be applied.

Tests should verify both valid and invalid scenarios.

## 8. Response Contract Testing

Verify:

- Consistent response structure.
- Correct content types.
- Stable field names.
- Correct nullability.
- Correct error response format.
- No unintended sensitive fields.
- Correct pagination metadata.

The response contract should be aligned with the final API documentation.

## 9. Error Handling Testing

Test:

- Validation errors.
- Authentication errors.
- Authorization errors.
- Not-found errors.
- Conflict errors.
- Rate-limit errors.
- Unexpected server errors.
- Database failures.
- Malformed request bodies.

Unexpected internal errors must not expose stack traces or sensitive implementation details to clients.

## 10. Database Integration

API tests should verify:

- Successful persistence.
- Unique constraints.
- Foreign key constraints.
- Transaction rollback.
- Concurrent update behavior where relevant.
- Correct relationship loading.
- Consistent data after failed operations.

## 11. Pagination and Filtering

When implemented, test:

- First page.
- Subsequent pages.
- Empty result sets.
- Invalid cursors.
- Invalid page sizes.
- Sorting.
- Filtering combinations.
- Stable ordering.

## 12. Idempotency and Concurrency

Where an endpoint is defined as idempotent, repeated requests should not produce unintended duplicate effects.

Concurrency tests should verify important operations such as:

- Duplicate account registration.
- Concurrent interest updates.
- Concurrent message creation.
- Simultaneous session revocation.

## 13. Health and Readiness

Health-related tests should distinguish:

- Process liveness.
- Application readiness.
- Dependency availability.

The current `/health` endpoint is a basic application response. Its final operational meaning and the proposed `/ready` and `/live` endpoints must be reconciled during implementation review.

## 14. Security Assertions

API tests should check that responses do not expose:

- Password hashes.
- Access tokens.
- Refresh tokens.
- Internal secrets.
- Private information not authorized for the requester.

## 15. Tools

Potential tools:

- Supertest for HTTP testing.
- Vitest or Jest as a test runner.
- OpenAPI-based contract validation.

No tool has been formally selected.

## 16. Open Items

- Final API test framework.
- OpenAPI contract enforcement.
- Rate-limit implementation.
- API authentication strategy.
- Test database setup.
- API coverage thresholds.

---

**End of Document**