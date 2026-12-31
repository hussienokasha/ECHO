# ADR-003: Database Technology

- **Project:** ECHO
- **Status:** Accepted
- **Decision:** PostgreSQL
- **Decision Category:** Database Architecture
- **Date:** 2026-12-29

## 1. Context

ECHO requires a primary database to manage structured application data, including:

- User accounts and profiles.
- User interests and interest relationships.
- Discovery and matching data.
- Conversations and participants.
- Messages and message metadata.
- Privacy settings and access-related data.

The system contains multiple relational entities with important integrity requirements.

Data consistency, referential integrity, transactional operations, and support for complex relational queries are important architectural requirements.

## 2. Decision Drivers

The decision is based on:

1. Strong relational data modeling.
2. Referential integrity and database constraints.
3. Transaction support.
4. Support for complex queries and joins.
5. Indexing capabilities.
6. Reliable data management.
7. TypeScript and Node.js ecosystem compatibility.
8. Long-term maintainability.

## 3. Considered Options

### Option A: PostgreSQL

A relational database with strong transactional capabilities, relational constraints, indexing, and JSONB support.

### Option B: MongoDB

A document-oriented NoSQL database with flexible document structures, indexing, aggregation pipelines, and transaction support.

### Option C: Hybrid Database Strategy

Using PostgreSQL and MongoDB together.

## 4. Decision

**PostgreSQL is selected as the primary database technology for ECHO.**

The primary reasons are:

- ECHO's core entities have clear relational structures.
- Relationships between users, interests, conversations, and messages require reliable integrity.
- Complex relational queries are expected.
- Transactional consistency is important for critical application operations.
- PostgreSQL provides JSONB support where flexible document-like structures are beneficial.

PostgreSQL will serve as the system's primary source of persistent application data.

## 5. Architectural Implications

The database design should follow a relational model.

Expected design considerations include:

- Primary and foreign keys.
- Unique constraints.
- Check constraints.
- Appropriate indexes.
- Transaction boundaries.
- Referential integrity.
- Data retention and deletion policies.
- Query performance and pagination.

Database access should remain isolated behind the application's data-access and infrastructure boundaries.

## 6. Consequences

### Positive Consequences

- Strong relational integrity.
- Reliable transaction support.
- Structured and maintainable data modeling.
- Powerful SQL querying capabilities.
- Support for relational and semi-structured data.

### Trade-offs

- Requires deliberate schema design.
- Schema changes need migration management.
- Complex relationships require careful query and index design.
- Horizontal scaling may require additional architectural planning.

## 7. Deferred Decisions

The following decisions remain open:

- ORM or query builder selection.
- Database migration tooling.
- Connection pooling strategy.
- Indexing strategy.
- Backup and recovery configuration.
- Replication and high-availability strategy.
- Database hosting provider.
- Partitioning strategy, if required.

These decisions will be addressed in the relevant database and infrastructure design documents.

## 8. Related Decisions

- ADR-001: Architecture Style.
- ADR-002: Backend Technology Stack.
- ADR-008: Data Access and ORM Strategy.
- ADR-010: Caching Strategy.

## 9. Review

This decision should be revisited only if significant changes in application requirements, data characteristics, or scalability needs justify reconsidering the primary database technology.