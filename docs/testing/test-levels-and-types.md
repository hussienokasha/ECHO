# ECHO Test Levels and Types

**Document Status:** Draft  
**Version:** 0.1  
**Project:** ECHO

---

## 1. Purpose

This document defines the testing levels and testing types used to verify ECHO.

It describes what each test level validates, where it should be applied, and which risks it addresses.

## 2. Testing Levels

### 2.1 Unit Testing

Unit tests verify isolated units of application logic.

Examples:

- Password policy validation.
- Interest limit validation.
- Shared-interest matching rules.
- Language filter behavior.
- Message validation.
- Authorization policy decisions.
- Domain entity behavior.
- Application service logic.

Unit tests should be:

- Fast.
- Deterministic.
- Independent of external infrastructure.
- Focused on observable behavior.

External dependencies should be replaced with controlled test doubles when appropriate.

### 2.2 Integration Testing

Integration tests verify communication between application components and infrastructure.

Examples:

- Application service with repository implementation.
- API service with PostgreSQL.
- Database transaction behavior.
- Authentication middleware with session validation.
- Error middleware behavior.
- Database constraint enforcement.

Integration tests should use controlled infrastructure and isolated test data.

### 2.3 API Testing

API tests verify HTTP behavior and API contracts.

Examples:

- Request validation.
- Response structure.
- HTTP status codes.
- Authentication requirements.
- Authorization checks.
- Pagination.
- Error responses.
- Resource ownership.

### 2.4 Contract Testing

Contract tests verify that independently developed components agree on their communication contracts.

Relevant boundaries include:

- Angular client and backend API.
- Backend modules and shared interfaces.
- Real-time client and server events.
- External integrations.

Contracts should define:

- Request and response structures.
- Event payloads.
- Required fields.
- Optional fields.
- Error behavior.
- Compatibility expectations.

### 2.5 End-to-End Testing

End-to-end tests validate complete user journeys through the application.

Initial critical journeys:

1. User registration.
2. User login.
3. Profile completion.
4. Interest selection.
5. User discovery.
6. Conversation creation.
7. Message sending and receiving.
8. Logout and session invalidation.
9. Privacy preference updates.
10. Account deletion.

E2E tests should focus on critical user-visible behavior rather than every minor UI interaction.

### 2.6 System Testing

System testing validates the integrated ECHO application as a complete system.

It covers:

- Functional requirements.
- Cross-module behavior.
- Data consistency.
- Security boundaries.
- Real-time behavior.
- Failure handling.
- Operational readiness.

### 2.7 Acceptance Testing

Acceptance testing determines whether the implemented functionality satisfies approved business and user expectations.

Acceptance scenarios should be derived from the approved acceptance criteria.

## 3. Testing Types

### 3.1 Functional Testing

Verifies that a feature behaves according to its requirements.

### 3.2 Negative Testing

Verifies behavior when invalid, incomplete, unauthorized, or unexpected input is provided.

Examples:

- Invalid registration data.
- Invalid credentials.
- Missing required fields.
- Unauthorized conversation access.
- Invalid message content.

### 3.3 Boundary Testing

Verifies behavior at the limits of accepted values.

Examples:

- Exactly 18 years old.
- Below the minimum allowed age.
- Exactly 10 selected interests.
- Attempting to select an 11th interest.
- Empty and maximum-length message content.

### 3.4 Regression Testing

Ensures that changes do not break previously working functionality.

Regression tests should prioritize critical user journeys and high-risk business rules.

### 3.5 Security Testing

Verifies authentication, authorization, input handling, session security, and protection against common vulnerabilities.

### 3.6 Privacy Testing

Verifies that personal information is accessible only under approved privacy rules.

### 3.7 Performance Testing

Evaluates response time, throughput, concurrency, and resource usage.

### 3.8 Reliability Testing

Verifies behavior during failures, reconnections, dependency outages, and recovery operations.

### 3.9 Compatibility Testing

Verifies application behavior across supported browsers, screen sizes, and environments.

### 3.10 Accessibility Testing

Verifies keyboard navigation, semantic structure, accessible names, contrast, and assistive technology support.

## 4. Testing Pyramid

The preferred test distribution follows a testing pyramid:

- Many focused unit tests.
- A smaller number of integration tests.
- A limited number of high-value end-to-end tests.

This is a guiding principle, not a fixed percentage.

## 5. Testing by ECHO Domain

| Domain | Primary Test Coverage |
|---|---|
| Authentication | Unit, integration, API, security, E2E |
| User Profiles | Unit, integration, API, E2E |
| Interests | Unit, integration, API |
| Discovery | Unit, integration, API, E2E |
| Conversations | Unit, integration, API, E2E |
| Messaging | Unit, integration, API, real-time, E2E |
| Presence | Unit, integration, real-time |
| Privacy | Unit, integration, API, security |
| Data Lifecycle | Integration, security, recovery |

## 6. Test Isolation

Tests should avoid depending on:

- Execution order.
- Shared mutable data.
- External production services.
- Real user accounts.
- Previous test results.

Each test should establish its own required state and clean up after execution.

## 7. Test Selection

Test cases should be selected according to:

- Business criticality.
- Failure impact.
- Requirement complexity.
- Security and privacy exposure.
- Integration complexity.
- Historical defect patterns.

## 8. Open Items

- Final testing tools.
- Test coverage thresholds.
- Browser compatibility requirements.
- Exact acceptance-test ownership.
- Automation execution strategy.

---

**End of Document**