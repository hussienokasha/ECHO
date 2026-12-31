# ECHO — Database Indexing and Query Strategy

- **Document Status:** Draft
- **Version:** 0.1
- **Database:** PostgreSQL

---

## 1. Purpose

This document defines the initial indexing and query optimization strategy for ECHO.

It identifies expected query patterns and the database structures that may support them.

The strategy aims to provide efficient data retrieval while maintaining acceptable write performance and database maintainability.

## 2. General Principles

Database optimization must follow these principles:

1. Design indexes based on real query patterns.
2. Avoid unnecessary indexes.
3. Consider both read and write performance.
4. Use `EXPLAIN` and `EXPLAIN ANALYZE` to investigate query plans.
5. Avoid retrieving unnecessary columns.
6. Use pagination for potentially large result sets.
7. Avoid N+1 query patterns.
8. Monitor slow queries.
9. Reevaluate indexes as data volume and usage patterns evolve.

## 3. Expected Query Patterns

### 3.1 User Identity

Expected operations:

- Find a user by email.
- Find a user by username.
- Retrieve account status.
- Retrieve user identity during authentication.

Potential indexes:

- Unique index on normalized email.
- Unique index on normalized username, if required by identity policy.

The final uniqueness strategy must account for case sensitivity and normalization.

### 3.2 User Profiles

Expected operations:

- Retrieve a profile by user ID.
- Retrieve profiles for discovery results.
- Update an individual profile.

Potential index:

- Unique index on `profiles.user_id`.

### 3.3 Interests

Expected operations:

- Retrieve active interests.
- Search the interest catalog.
- Retrieve interests selected by a user.
- Find users sharing selected interests.

Potential indexes:

- Unique index on `interests.slug`.
- Index on `interests.is_active` only if query patterns justify it.
- Composite primary key on `user_interests(user_id, interest_id)`.
- Additional index on `user_interests(interest_id, user_id)`.

The two-column ordering should reflect the most frequent lookup direction.

### 3.4 Discovery and Matching

Expected operations:

- Retrieve users sharing one or more interests.
- Exclude the current user.
- Exclude blocked or otherwise ineligible users when applicable.
- Apply optional language filtering.
- Apply profile visibility rules.
- Paginate discovery results.

The database query must respect the confirmed matching rules:

- At least one shared interest is sufficient.
- A user can select a maximum of ten interests.
- Language filtering is optional.
- No age matching filter is applied.

Authorization and eligibility rules must be applied consistently.

The matching implementation must avoid returning duplicate users when multiple interests match.

### 3.5 Conversations

Expected operations:

- Retrieve conversations for a user.
- Verify user participation.
- Retrieve conversation participants.
- Retrieve conversation metadata.

Potential indexes:

- Composite primary key on `conversation_participants(conversation_id, user_id)`.
- Index on `conversation_participants(user_id, conversation_id)`.

The second index supports retrieving conversations by user.

### 3.6 Messages

Expected operations:

- Retrieve messages by conversation.
- Retrieve recent messages.
- Paginate older messages.
- Retrieve messages in chronological order.
- Retrieve message details by identifier.

Potential index:

- Composite index on `messages(conversation_id, created_at, id)`.

The exact sort direction and cursor conditions must match the API pagination design.

If message retrieval filters on deletion state, a partial index may be evaluated.

### 3.7 Refresh Sessions

Expected operations:

- Find a session by token verifier.
- Retrieve active sessions for a user.
- Revoke a session.
- Remove expired sessions according to retention policy.

Potential indexes:

- Unique index on `refresh_sessions.token_hash`.
- Index on `refresh_sessions(user_id, expires_at)`.

Additional indexes should be introduced only if cleanup and session-management queries justify them.

### 3.8 Privacy Settings

Expected operations:

- Retrieve privacy settings by user.
- Update user privacy preferences.

Potential index:

- Unique index on `privacy_settings.user_id`.

### 3.9 Audit Events

Expected operations:

- Retrieve audit events by user.
- Retrieve events by event type.
- Retrieve events within a time range.

Potential indexes:

- Index on `audit_events(user_id, created_at)`.
- Index on `audit_events(event_type, created_at)` if operational queries justify it.

Retention and partitioning may be considered if audit volume becomes significant.

## 4. Pagination Strategy

Large result sets must use pagination.

Offset pagination may be acceptable for small administrative or reference-data queries.

Cursor-based pagination is preferred for:

- Messages.
- Conversation lists.
- Discovery results when result sets become large.

Cursor pagination must use deterministic ordering and a unique tie-breaker.

The API design must define cursor encoding and validation.

## 5. Query Efficiency

Backend queries should:

- Select only required columns.
- Use appropriate joins.
- Avoid loading unnecessary related entities.
- Use database-side filtering where appropriate.
- Avoid repeated queries for the same data.
- Use parameterized statements.
- Apply pagination at the database level.
- Keep transactions short.

Queries involving user visibility or authorization must not rely on frontend filtering.

## 6. Index Types

PostgreSQL index types may be used according to query requirements.

### B-tree

Expected default for:

- Equality.
- Range filtering.
- Sorting.
- Unique constraints.

### GIN

May be considered for:

- JSONB queries.
- Full-text search.
- Array-based queries where justified.

### GiST

May be considered for specialized data types and search requirements.

### Partial Indexes

May be useful when queries consistently target a subset of records, such as active sessions or non-deleted messages.

### Composite Indexes

Must follow actual filtering and ordering patterns.

Index column order is important and must be evaluated using query plans.

## 7. Full-Text Search

The initial search requirements must be clarified before selecting a full-text search strategy.

PostgreSQL full-text search may be evaluated for profile or interest search.

External search infrastructure must not be introduced without a justified product or performance requirement.

## 8. Performance Measurement

Query performance must be evaluated using representative data volumes and query patterns.

The following should be monitored:

- Query execution time.
- Slow query frequency.
- Sequential scans on large tables.
- Index usage.
- Lock contention.
- Connection pool utilization.
- Database CPU and memory utilization.
- Query errors and timeouts.

`EXPLAIN ANALYZE` should be used carefully because it executes the query.

## 9. Index Maintenance

The database maintenance strategy should consider:

- Index size.
- Index usage.
- Table growth.
- Vacuum behavior.
- Analyze statistics.
- Bloat monitoring.
- Index creation impact.

Unused indexes should be reviewed before removal.

## 10. Deferred Decisions

- Final index definitions.
- Exact query patterns.
- Search requirements.
- Cursor pagination contract.
- Expected data volumes.
- Performance targets.
- Partial index requirements.
- Partitioning strategy.
- Query monitoring implementation.
- Full-text search implementation.

## 11. Related Documents

- `database-architecture.md`
- `database-schema.md`
- `entity-relationship-diagram.md`
- `docs/api/`
- `docs/requirements/non-functional-requirements.md`

## 12. Document Governance

This document defines an initial indexing strategy.

Indexes must be validated against actual queries and representative data before being finalized.