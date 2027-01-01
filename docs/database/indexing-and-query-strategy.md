# Indexing and Query Strategy

**Project:** ECHO  
**Version:** 1.0  
**Status:** Final Candidate  
**Database:** PostgreSQL

## 1. Purpose

This document defines the indexing strategy and major query patterns for ECHO.

The objective is to provide efficient data access while maintaining relational integrity and avoiding unnecessary indexes.

## 2. General Principles

- Index columns frequently used in filtering.
- Index foreign keys used in joins and lookups.
- Create unique indexes for uniqueness requirements.
- Use composite indexes for common multi-column queries.
- Avoid redundant indexes.
- Review execution plans before introducing additional indexes.
- Monitor slow queries.
- Consider write overhead when adding indexes.

Indexes must be based on actual application access patterns.

## 3. Users and Authentication

### Users

Required index:

`UNIQUE (email)`

Purpose:

- Account lookup during login.
- Duplicate email prevention.

If soft-deleted accounts must release their email address, that policy requires a separate reviewed uniqueness strategy. Do not silently change the current unique constraint.

### User Sessions

Recommended indexes:

- `(user_id, created_at DESC)`
- `(user_id, expires_at)`
- A partial index for active sessions if query patterns justify it.

Purpose:

- Retrieve a user's sessions.
- Identify expired or active sessions.
- Revoke sessions efficiently.

### Refresh Tokens

Required indexes:

- `UNIQUE (token_hash)`
- `UNIQUE (replaced_by_token_id)` where non-null
- `(session_id, created_at DESC)`

Purpose:

- Token verification.
- Token rotation.
- Session token retrieval.

## 4. Profiles and Preferences

### User Profiles

Required index:

`UNIQUE (user_id)`

### User Preferences

Required index:

`UNIQUE (user_id)`

Additional indexes should only be added when discovery query plans demonstrate a need.

## 5. Interests and Matching

### Interests

Required index:

`UNIQUE (slug)`

Optional index:

`(is_active, name)`

Use this only if active-interest catalog queries require it.

### User Interests

Required composite primary key:

`(user_id, interest_id)`

Additional index:

`(interest_id, user_id)`

Purpose:

- Retrieve interests for a user.
- Find users sharing a specific interest.
- Support interest matching queries.

Example:

```sql
SELECT ui.user_id
FROM user_interests ui
WHERE ui.interest_id = $1
  AND ui.user_id <> $2;
```

For multi-interest matching, aggregate shared interests and filter according to discovery rules.

The initial matching rule requires at least one shared interest.

## 6. Conversations

### Direct Conversation Uniqueness

Required partial unique index:

```sql
CREATE UNIQUE INDEX uq_direct_conversation_pair
ON conversations (direct_user_low_id, direct_user_high_id)
WHERE type = 'DIRECT';
```

This guarantees that one canonical pair cannot have duplicate direct conversation records.

The application must normalize the IDs before inserting.

### Conversation Participants

Required unique constraint:

`UNIQUE (conversation_id, user_id)`

Recommended indexes:

- `(user_id, conversation_id)`
- `(conversation_id, joined_at DESC)`

A partial index on active participants may be useful:

```sql
CREATE INDEX idx_active_conversation_participants
ON conversation_participants (conversation_id, user_id)
WHERE left_at IS NULL;
```

The unique constraint on `(conversation_id, user_id)` remains necessary even when a participant has left. This supports a single participant record per user and conversation, with `left_at` representing membership state.

If the product later requires repeated membership periods, a separate membership-history model should be considered.

## 7. Messages

Required index:

```sql
CREATE INDEX idx_messages_conversation_cursor
ON messages (conversation_id, created_at DESC, id DESC);
```

Purpose:

- Efficient message retrieval.
- Cursor-based pagination.
- Conversation timeline queries.

Recommended sender index:

`(sender_id, created_at DESC)`

Add it only if sender-oriented message queries justify the write and storage cost.

### Cursor Pagination

Message pagination should use a stable composite cursor.

Example:

```sql
SELECT *
FROM messages
WHERE conversation_id = $1
  AND (created_at, id) < ($2, $3)
ORDER BY created_at DESC, id DESC
LIMIT $4;
```

The cursor must include both `created_at` and `id`.

Offset pagination should be avoided for large message histories.

## 8. Media Assets

Required indexes:

- `UNIQUE (storage_key)`
- `(owner_user_id, created_at DESC)`

Purpose:

- Retrieve user-owned media.
- Validate media ownership.
- Identify media records for lifecycle operations.

### Message Attachments

Recommended indexes:

- `(message_id)`
- `(media_asset_id)`

The message attachment table must support efficient retrieval of attachments for a message.

## 9. Query Strategy

### 9.1 Login

- Look up account by unique email.
- Retrieve the password hash and account status.
- Verify the password using Argon2id.
- Retrieve or create session records as appropriate.

### 9.2 Discovery

- Filter eligible discoverable users.
- Apply interest matching.
- Apply language filtering only when enabled.
- Exclude the requesting user.
- Exclude users who should not appear according to privacy and blocking rules when implemented.
- Use pagination for result sets.

Discovery query design must be validated with realistic data volumes.

### 9.3 Conversation List

The query should:

1. Retrieve conversations for which the user is an active participant.
2. Retrieve relevant conversation metadata.
3. Retrieve the latest message for each conversation.
4. Apply cursor pagination.
5. Avoid N+1 queries.

### 9.4 Direct Conversation Lookup

Normalize the two user IDs and query the unique canonical pair.

Do not rely exclusively on a prior application-level existence check because concurrent requests can race.

The unique index is the final protection against duplicates.

### 9.5 Group Membership

- Query participants by conversation ID.
- Filter active memberships where required.
- Retrieve roles for authorization.
- Verify ownership before owner-sensitive operations.

### 9.6 Message History

- Query by conversation ID.
- Order by timestamp and ID.
- Use cursor pagination.
- Retrieve attachments efficiently.
- Enforce participant authorization before returning results.

## 10. Query Optimization

Use:

- Prisma `select` to retrieve required fields.
- Prisma `include` carefully to avoid oversized responses.
- Batch queries where appropriate.
- Transactions for consistency-sensitive workflows.
- `EXPLAIN ANALYZE` for performance investigation.
- Database query logging in controlled environments.

Avoid:

- Unbounded queries.
- Deep offset pagination.
- Unnecessary full-table scans.
- Fetching large message histories in one request.
- Over-indexing write-heavy tables.

## 11. Index Review Process

Before adding an index:

1. Identify the actual query.
2. Review its execution plan.
3. Check existing indexes.
4. Estimate read improvement.
5. Estimate write and storage overhead.
6. Add the index through a migration.
7. Compare performance before and after.

## 12. Initial Index Inventory

| Table | Index |
|---|---|
| users | UNIQUE(email) |
| user_sessions | (user_id, created_at DESC) |
| refresh_tokens | UNIQUE(token_hash) |
| refresh_tokens | UNIQUE(replaced_by_token_id) |
| refresh_tokens | (session_id, created_at DESC) |
| user_profiles | UNIQUE(user_id) |
| user_preferences | UNIQUE(user_id) |
| interests | UNIQUE(slug) |
| user_interests | PK(user_id, interest_id) |
| user_interests | (interest_id, user_id) |
| conversations | Partial unique direct pair |
| conversation_participants | UNIQUE(conversation_id, user_id) |
| conversation_participants | (user_id, conversation_id) |
| messages | (conversation_id, created_at DESC, id DESC) |
| media_assets | UNIQUE(storage_key) |
| media_assets | (owner_user_id, created_at DESC) |
| message_attachments | (message_id) |
| message_attachments | (media_asset_id) |

The inventory is a starting point. Redundant indexes should be removed after reviewing the actual PostgreSQL schema and query plans.

## 13. Performance Monitoring

Monitor:

- Query latency.
- Slow queries.
- Sequential scans on large tables.
- Index usage.
- Database connection utilization.
- Transaction duration.
- Lock contention.
- Table and index growth.

Do not introduce Redis or other distributed caching infrastructure until measured requirements justify it.

## 14. Related Documents

- `database-architecture.md`
- `database-schema.md`
- `data-dictionary.md`
- `entity-relationship-diagram.md`
- `migrations-and-versioning.md`