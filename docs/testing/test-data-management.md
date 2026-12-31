# ECHO Test Data Management

**Document Status:** Draft  
**Version:** 0.1  
**Project:** ECHO

---

## 1. Purpose

This document defines how test data should be created, isolated, maintained, and removed throughout ECHO testing activities.

## 2. Objectives

Test data management aims to:

- Ensure repeatable test execution.
- Avoid dependencies between tests.
- Protect real user information.
- Support boundary and negative testing.
- Validate database constraints.
- Prevent accidental production data modification.

## 3. Test Data Categories

### 3.1 Static Test Data

Data that remains stable across test executions.

Examples:

- Fixed interest catalog entries.
- Known configuration values.
- Reference data.

### 3.2 Generated Test Data

Data generated dynamically for individual test scenarios.

Examples:

- User accounts.
- Profiles.
- Conversations.
- Messages.
- Sessions.

### 3.3 Boundary Test Data

Data created specifically to test limits.

Examples:

- User age at the minimum allowed boundary.
- Maximum allowed interests.
- Maximum message length.
- Empty and null values where applicable.

### 3.4 Invalid Test Data

Data designed to trigger validation and security behavior.

Examples:

- Invalid email formats.
- Malformed identifiers.
- Unsupported payload structures.
- Unauthorized resource references.

## 4. Data Isolation

Each test should have an isolated data context.

Isolation may be achieved through:

- Dedicated database per test run.
- Dedicated schema per test run.
- Transaction rollback where technically appropriate.
- Unique identifiers for generated records.

The selected strategy should account for tests that create concurrent database connections.

## 5. Data Factories

Reusable factories should create valid default entities.

Factories should allow controlled overrides for specific test scenarios.

Example conceptual factory:

```ts
const user = createUser({
  age: 18,
  interests: ['technology'],
});
```

The actual factory API will depend on the final domain model.

## 6. Fixtures

Fixtures may be used for stable reference data and reusable scenarios.

Fixtures should:

- Be version-controlled.
- Avoid personal information.
- Have predictable identifiers where needed.
- Be small and focused.
- Be maintained alongside schema changes.

## 7. Privacy and Sensitive Data

Testing must not expose real user credentials or private information.

Rules:

- Never use production passwords.
- Never commit real access tokens.
- Never include personal information in fixtures.
- Never copy production user data into test environments without an approved anonymization process.
- Use synthetic identities and addresses.
- Restrict access to test environments containing sensitive test information.

## 8. Database Lifecycle

Test data should follow a controlled lifecycle:

1. Provision test database.
2. Apply database migrations.
3. Load required reference data.
4. Create scenario-specific records.
5. Execute tests.
6. Verify expected results.
7. Clean up data or destroy the isolated environment.

## 9. Test Data Consistency

Test data should respect:

- Foreign key relationships.
- Unique constraints.
- Required fields.
- Business rules.
- Ownership rules.
- Conversation membership rules.
- Data lifecycle constraints.

## 10. Cleanup Strategy

Cleanup should be deterministic and safe.

The preferred approach depends on the testing level.

Potential approaches:

- Transaction rollback.
- Explicit record deletion.
- Database recreation.
- Schema recreation.
- Container disposal.

Tests must never perform cleanup against production databases.

## 11. Test Data for ECHO Business Rules

The following scenarios require dedicated test data:

- User younger than 18.
- User exactly 18.
- User with no interests.
- User with one interest.
- User with 10 interests.
- User attempting to add an 11th interest.
- Two users sharing an interest.
- Two users without shared interests.
- Language filter enabled.
- Language filter disabled.
- Conversation participant.
- Non-participant attempting conversation access.
- Message sender.
- User attempting to access another user's private data.

## 12. Open Items

- Test database provisioning approach.
- Test data factory library.
- Reference data ownership.
- Database reset strategy.
- Anonymization requirements.
- Parallel test isolation strategy.

---

**End of Document**