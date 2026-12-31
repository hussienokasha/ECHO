# ADR-008: Data Access and ORM Strategy

**Project:** ECHO  
**Status:** Proposed  
**Date:** 2026-12-29  
**Decision Category:** Data Architecture  
**Decision Scope:** Backend Persistence Access

---

## 1. Context

ECHO requires a consistent mechanism for accessing persistent data.

The backend must support:

- User account operations.
- Profile persistence.
- Interest relationships.
- Conversation management.
- Message persistence.
- Privacy settings.
- Transactions.
- Schema migrations.

PostgreSQL is the preferred database candidate under ADR-003, but its final approval is pending.

The data access strategy must support the proposed Modular Monolith and maintain separation between domain logic and persistence details.

## 2. Decision Drivers

The selected approach should:

1. Support TypeScript.
2. Provide reliable database access.
3. Support transactions.
4. Support schema migrations.
5. Provide useful type safety.
6. Support relational queries.
7. Avoid unnecessary abstraction.
8. Support testability.
9. Allow controlled schema evolution.
10. Integrate with PostgreSQL if selected.

## 3. Considered Options

### Option A: Prisma

**Advantages:**

- Type-safe query API.
- Schema-driven development.
- Migration tooling.
- Developer-friendly experience.
- Strong TypeScript integration.

**Disadvantages:**

- Introduces ORM-specific abstractions.
- Query behavior and advanced database features may require additional handling.
- Generated client and schema workflow must be maintained.

### Option B: Drizzle ORM

**Advantages:**

- TypeScript-oriented design.
- SQL-like query experience.
- Explicit schema definitions.
- Relatively lightweight abstraction.
- Migration support.

**Disadvantages:**

- Requires familiarity with its query and migration model.
- Some advanced operations may require direct SQL.
- Ecosystem and operational choices require evaluation.

### Option C: TypeORM

**Advantages:**

- Established ORM.
- Entity and repository patterns.
- Relationship and migration support.
- TypeScript ecosystem integration.

**Disadvantages:**

- Additional abstraction.
- Configuration and entity management complexity.
- Query behavior requires careful review.

### Option D: Native SQL Driver

Use a PostgreSQL driver and explicit SQL queries without a full ORM.

**Advantages:**

- Direct control over SQL.
- Minimal abstraction.
- Clear understanding of database operations.

**Disadvantages:**

- More manual query and mapping work.
- Type safety requires additional conventions.
- Repetitive persistence code may increase.

## 4. Proposed Decision

Adopt a **repository-oriented data access architecture** independent of the final ORM choice.

Prisma and Drizzle are the primary candidates for technical evaluation.

No specific ORM is approved by this ADR.

The application and domain layers must not depend directly on ORM-generated models or framework-specific persistence behavior.

## 5. Architectural Guidelines

If approved:

### 5.1 Repository Boundaries

- Encapsulate persistence operations.
- Define clear ownership of repository responsibilities.
- Prevent controllers from accessing the database directly.
- Avoid exposing ORM-specific objects as domain contracts.

### 5.2 Transactions

- Support atomic multi-operation workflows.
- Define transaction boundaries explicitly.
- Handle transaction failures consistently.
- Avoid unnecessarily long-running transactions.

### 5.3 Migrations

- Version-control schema migrations.
- Review migration changes.
- Test migrations before production deployment.
- Define safe rollback or recovery procedures.
- Avoid uncontrolled production schema changes.

### 5.4 Query Design

- Use indexes according to actual query patterns.
- Avoid unnecessary data loading.
- Review expensive queries.
- Use pagination for large collections.
- Monitor query performance.

### 5.5 Testing

- Unit-test application logic independently of persistence.
- Integration-test repository behavior.
- Verify transaction and constraint behavior.
- Test migrations against representative database environments.

## 6. Consequences

### Positive Consequences

- Persistence implementation is separated from business logic.
- ORM choice can be evaluated without redesigning the entire application.
- Better testability.
- Clearer database ownership.
- Controlled schema evolution.

### Negative Consequences

- Repository abstractions introduce additional code.
- The team must define consistent persistence conventions.
- Some ORM-specific capabilities may require explicit adapters or SQL.

## 7. Rejected Alternatives

No ORM is rejected at this stage.

Direct ORM usage from controllers and domain entities is discouraged because it creates unnecessary coupling.

The final selection between Prisma, Drizzle, TypeORM, or native SQL requires a technical proof of concept.

## 8. Implementation Implications

If approved:

- Evaluate Prisma and Drizzle against ECHO use cases.
- Verify transaction support.
- Verify migration workflows.
- Evaluate generated types and query behavior.
- Define repository conventions.
- Define transaction ownership.
- Document database access patterns.

## 9. Review Triggers

Reconsider this decision if:

- ORM limitations materially affect implementation.
- Query performance requires more direct SQL.
- Database technology changes.
- Migration or operational requirements change.
- A different approach significantly improves maintainability.

## 10. Related Documents

- `docs/architecture/decisions/ADR-003-database-technology.md`
- `docs/architecture/decisions/ADR-001-architecture-style.md`
- `docs/architecture/component-diagram.md`
- `docs/architecture/data-flow-diagram.md`
- `docs/requirements/data-lifecycle-requirements.md`

---

**ADR Status:** Proposed — Awaiting Review and Approval  
**Approval Date:** Pending