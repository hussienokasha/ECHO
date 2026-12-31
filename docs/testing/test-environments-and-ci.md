# ECHO Test Environments and CI

**Document Status:** Draft  
**Version:** 0.1  
**Project:** ECHO

---

## 1. Purpose

This document defines the environments and continuous integration practices required to execute ECHO tests consistently.

## 2. Environment Types

### 2.1 Local Development

Used by developers during implementation.

Typical activities:

- Unit testing.
- Local integration testing.
- Type checking.
- Build verification.
- Manual exploratory testing.

### 2.2 Automated Test Environment

Used for repeatable automated test execution.

It should provide:

- Isolated test database.
- Controlled environment variables.
- Test data setup.
- Automated cleanup.
- Test reporting.

### 2.3 Integration Environment

Used to verify communication between integrated components.

It may include:

- Backend API.
- Angular frontend.
- PostgreSQL.
- Real-time communication infrastructure.
- Required external-service test doubles or sandbox integrations.

### 2.4 Staging Environment

Used for release candidate verification.

It should be configured to resemble production as closely as practical.

### 2.5 Production Environment

Production must not be used for destructive automated tests.

Only approved health checks and safe monitoring activities should run against production.

## 3. Environment Configuration

Each environment should have separate configuration.

Configuration should include:

- Database connection.
- API port and URLs.
- Authentication settings.
- CORS configuration.
- Real-time configuration.
- Logging level.
- External service configuration.

Secrets must be supplied through a secure configuration mechanism.

## 4. CI Pipeline

The proposed CI pipeline should execute the following stages:

1. Source checkout.
2. Dependency installation.
3. Formatting or lint checks.
4. Type checking.
5. Backend unit tests.
6. Frontend unit tests.
7. Build verification.
8. Integration tests.
9. API tests.
10. E2E tests for applicable workflows.
11. Security and dependency checks.
12. Test reporting.

The exact execution order may be optimized after the test suite is established.

## 5. Pull Request Quality Gates

A pull request should not be considered ready for merge when required checks fail.

Initial required checks:

- Backend type checking.
- Frontend type checking or applicable Angular validation.
- Backend build.
- Frontend build.
- Required automated tests.
- Critical security checks.

The final branch protection rules and CI provider remain undecided.

## 6. Test Execution Strategy

Tests should be divided according to execution cost.

### Fast Checks

Run frequently:

- Type checking.
- Linting.
- Unit tests.

### Integration Checks

Run when relevant application or infrastructure code changes.

### Full Verification

Run before merging high-risk changes and before release candidates.

## 7. Database Migrations in CI

Database-dependent tests should:

- Provision an isolated PostgreSQL instance.
- Apply migrations.
- Verify migration success.
- Run relevant tests.
- Clean up the environment.

Migration tests should detect:

- Invalid schema changes.
- Broken constraints.
- Missing indexes.
- Incompatible changes.
- Data migration failures where applicable.

## 8. Test Artifacts and Reporting

CI should retain useful test artifacts, including:

- Test result reports.
- Failure logs.
- E2E screenshots when available.
- Browser traces when available.
- Coverage reports.
- Performance reports.

Artifacts must not contain secrets or unnecessary personal data.

## 9. Flaky Tests

A flaky test is a test that produces inconsistent results without a relevant code change.

Flaky tests should be:

- Investigated.
- Reproduced.
- Fixed.
- Temporarily isolated only when necessary and documented.

Repeated retries should not be used to hide genuine failures.

## 10. Release Verification

Before a release:

- Required automated tests must pass.
- Critical defects must be resolved.
- Database migrations must be verified.
- Security findings must be reviewed.
- Performance results must be evaluated against approved targets.
- Staging smoke tests must pass.
- Known limitations must be documented.

## 11. Current Project State

At the time of this draft:

- Backend TypeScript type checking has been verified.
- Backend build has been verified.
- Angular build has been verified.
- The backend test script is currently a placeholder.
- A complete automated testing framework has not yet been established.
- CI pipeline configuration has not yet been finalized.

These statements describe the known project state and must be updated as implementation progresses.

## 12. Open Items

- CI provider selection.
- Workflow configuration.
- Test runner selection.
- PostgreSQL test infrastructure.
- Coverage reporting.
- E2E browser environment.
- Security scanning integration.
- Artifact retention policy.
- Branch protection rules.

---

**End of Document**