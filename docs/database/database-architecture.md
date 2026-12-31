# ECHO — Database Architecture & Design

- **Document Status:** Draft
- **Version:** 0.1
- **Database Technology:** PostgreSQL
- **Architecture Style:** Relational Database
- **Related ADR:** ADR-003

---

## 1. Purpose

This document defines the database architecture and design principles for the ECHO application.

It establishes the overall database structure, data ownership principles, relational modeling approach, integrity requirements, and interaction boundaries between the backend application and the database.

Detailed table definitions, column specifications, constraints, and indexes will be documented in subsequent database design documents.

## 2. Database Technology

PostgreSQL is the selected primary database technology for ECHO.

The selection is based on:

- Strong relational data modeling.
- Referential integrity.
- Transactional consistency.
- Support for complex relational queries.
- Advanced indexing capabilities.
- JSONB support for appropriate semi-structured data.
- Compatibility with the Node.js and TypeScript ecosystem.

PostgreSQL will serve as the primary persistent data store for application data.

## 3. Database Architecture Principles

The database design must follow these principles:

### 3.1 Relational Modeling

Core business entities should be represented through relational tables.

Relationships must be explicitly modeled using primary keys and foreign keys where appropriate.

### 3.2 Data Integrity

The database must enforce important integrity rules through:

- Primary key constraints.
- Foreign key constraints.
- Unique constraints.
- Check constraints.
- Not-null constraints.

Application-level validation must complement database constraints rather than replace them.

### 3.3 Normalization

Core transactional data should use appropriate normalization to reduce duplication and prevent update anomalies.

Denormalization may be introduced when justified by measured performance requirements.

### 3.4 Transaction Management

Operations that modify multiple related records must use database transactions when atomicity is required.

### 3.5 Security by Design

Database access must follow least-privilege principles.

Sensitive information must not be exposed through unrestricted queries, logs, or application responses.

### 3.6 Scalability and Maintainability

The database must support future growth without introducing unnecessary complexity in the initial implementation.

## 4. Logical Data Domains

The database is expected to contain the following logical domains.

| Domain | Responsibility |
|---|---|
| Identity & Authentication | User identity, credentials, and authentication-related records |
| Profiles | User profile information |
| Interests | Interest definitions and user-interest relationships |
| Discovery | Data supporting user discovery and matching |
| Conversations | Conversation records and participant relationships |
| Messaging | Messages and message-related metadata |
| Presence | User availability and presence information |
| Privacy | Privacy preferences and visibility settings |
| Audit & Security | Security-relevant records and audit information |

These are logical data domains, not necessarily separate PostgreSQL schemas or physical databases.

## 5. Core Entity Relationships

The initial conceptual model includes the following relationships:

### 5.1 Users and Profiles

- A user owns one profile.
- Profile data is associated with its owning user.
- User identity and profile information have distinct responsibilities.

### 5.2 Users and Interests

- A user can have multiple interests.
- An interest can belong to multiple users.
- The relationship is many-to-many.
- A dedicated junction table is expected.

### 5.3 Users and Conversations

- A user can participate in multiple conversations.
- A conversation can contain multiple participants.
- Conversation participation must be explicitly represented.

### 5.4 Conversations and Messages

- A conversation can contain multiple messages.
- Each message belongs to one conversation.
- Each message must reference its sender.
- Message access must be authorized through conversation membership.

### 5.5 Users and Privacy Settings

- Privacy settings belong to a specific user.
- Privacy rules must be enforced by the backend.
- Database design must support consistent privacy enforcement.

The exact cardinalities and optional relationships will be finalized in the detailed entity relationship design.

## 6. Data Access Architecture

The backend must access PostgreSQL through the infrastructure and data-access layer.

The proposed dependency direction is:

Application Layer → Data Access Contracts → Infrastructure Implementations → PostgreSQL

Business logic must not depend directly on PostgreSQL-specific implementation details.

Database access should be encapsulated behind appropriate repositories or data-access services.

The final repository and ORM strategy is governed by ADR-008 and remains subject to its own evaluation.

## 7. Schema Organization

The initial design assumes a single PostgreSQL database for the ECHO application.

Logical separation should primarily be maintained through clear table naming, domain ownership, and backend module boundaries.

Separate PostgreSQL schemas may be introduced if a concrete requirement justifies them.

Physical separation into multiple databases is not part of the initial architecture.

## 8. Data Consistency and Integrity

The database must protect critical relationships and invariants.

Examples include:

- Preventing duplicate user-interest relationships.
- Preventing invalid conversation participation records.
- Ensuring messages reference valid conversations and senders.
- Preventing invalid or inconsistent identity records.
- Maintaining ownership relationships for user-specific data.

Critical business rules must be enforced at the appropriate layers.

Not every business rule belongs in a database constraint; rules involving authorization or complex workflows must remain enforced by the backend.

## 9. Indexing Strategy

Indexes should be designed according to actual query patterns.

Expected indexing areas include:

- User identity lookup.
- Unique email or other selected identity fields.
- User-interest relationships.
- Conversation participant lookup.
- Message retrieval by conversation and creation order.
- Presence lookup, if persisted in PostgreSQL.
- Frequently used filtering and sorting operations.

Indexes must be evaluated against both read performance and write overhead.

Exact index definitions will be documented in the physical database schema design.

## 10. Transactions and Concurrency

Transactions must be used for operations that require atomic updates across related records.

Potential examples include:

- User registration and related record creation.
- Conversation creation and participant assignment.
- Message persistence and related transactional updates.
- Account deletion and dependent data handling.

Concurrency-sensitive operations must be designed to prevent inconsistent results.

The appropriate transaction isolation level and locking strategy will be selected according to actual workflow requirements.

## 11. Database Security

The database architecture must consider:

- Restricted database credentials.
- Environment-based configuration.
- Encrypted database connections where applicable.
- Least-privilege database roles.
- Secure secret management.
- Protection against SQL injection.
- Restricted production database access.
- Backup protection.
- Sensitive data handling.
- Secure logging practices.

Application users must never receive direct database access.

## 12. Data Lifecycle

Database design must support the complete lifecycle of application data:

1. Creation.
2. Validation.
3. Persistence.
4. Retrieval.
5. Modification.
6. Retention.
7. Archival where required.
8. Deletion.

Retention periods, deletion workflows, backup retention, and recovery requirements must follow the approved data lifecycle and privacy requirements.

## 13. Backup and Recovery

The database must have a defined backup and recovery strategy before production release.

The strategy must address:

- Backup frequency.
- Backup retention.
- Recovery procedures.
- Backup encryption.
- Restore verification.
- Recovery Point Objective (RPO).
- Recovery Time Objective (RTO).

Exact values and infrastructure mechanisms remain pending operational decisions.

## 14. Performance Considerations

Performance optimization must be evidence-driven.

Initial priorities include:

- Efficient relational queries.
- Appropriate indexing.
- Pagination for large result sets.
- Connection pooling.
- Avoiding unnecessary database round trips.
- Monitoring slow queries.
- Avoiding excessive transaction duration.

Caching or denormalization must only be introduced when justified by measured requirements.

## 15. Deferred Design Decisions

The following items remain open for detailed design:

- Exact table and column definitions.
- Primary key strategy.
- UUID versus other identifier formats.
- Timestamp and timezone conventions.
- ORM or query builder selection.
- Migration tooling.
- Connection pool configuration.
- Detailed indexing strategy.
- Database role structure.
- Presence persistence strategy.
- Message retention and deletion implementation.
- Backup and recovery configuration.
- Database hosting and deployment topology.

## 16. Related Documents

- `docs/architecture/architecture-overview.md`
- `docs/architecture/component-diagram.md`
- `docs/architecture/decisions/ADR-003-database-technology.md`
- `docs/architecture/decisions/ADR-008-data-access-and-orm-strategy.md`
- `docs/requirements/data-lifecycle-requirements.md`
- `docs/requirements/privacy-requirements.md`
- `docs/requirements/business-rules.md`

## 17. Document Governance

This document is a design draft.

It must be reviewed against the approved requirements, architecture decisions, and detailed database design before the database architecture is considered finalized.