# Database Schema

**Project:** ECHO  
**Version:** 1.0  
**Status:** Final Candidate  
**Database:** PostgreSQL  
**ORM:** Prisma

## 1. Purpose

This document defines the logical and physical database schema for ECHO.

It identifies the primary tables, columns, relationships, constraints, and database-level invariants.

## 2. General Conventions

- Primary keys use UUID.
- Timestamps use `TIMESTAMPTZ`.
- Database names use `snake_case`.
- Foreign keys enforce referential integrity.
- Required fields use `NOT NULL`.
- Unique constraints prevent duplicate values.
- CHECK constraints enforce suitable row-level rules.
- Prisma models map to PostgreSQL tables and columns.

## 3. Users

### Table: `users`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `email` | VARCHAR(255) | NOT NULL, UNIQUE |
| `password_hash` | TEXT | NOT NULL |
| `status` | VARCHAR(30) | NOT NULL |
| `email_verified_at` | TIMESTAMPTZ | NULL |
| `created_at` | TIMESTAMPTZ | NOT NULL |
| `updated_at` | TIMESTAMPTZ | NOT NULL |
| `deleted_at` | TIMESTAMPTZ | NULL |

Allowed status values:

- `PENDING_VERIFICATION`
- `ACTIVE`
- `SUSPENDED`
- `DELETION_PENDING`
- `DELETED`

Password hashes use Argon2id.

## 4. User Sessions

### Table: `user_sessions`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `user_id` | UUID | FK → users.id |
| `created_at` | TIMESTAMPTZ | NOT NULL |
| `expires_at` | TIMESTAMPTZ | NOT NULL |
| `last_used_at` | TIMESTAMPTZ | NULL |
| `revoked_at` | TIMESTAMPTZ | NULL |
| `ip_address` | INET | NULL |
| `user_agent` | TEXT | NULL |

A session belongs to one user.

## 5. Refresh Tokens

### Table: `refresh_tokens`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `session_id` | UUID | FK → user_sessions.id |
| `token_hash` | TEXT | NOT NULL, UNIQUE |
| `expires_at` | TIMESTAMPTZ | NOT NULL |
| `created_at` | TIMESTAMPTZ | NOT NULL |
| `revoked_at` | TIMESTAMPTZ | NULL |
| `replaced_by_token_id` | UUID | NULL, self-FK, UNIQUE |

Only token hashes are stored.

A replacement token can be referenced by at most one previous token.

A token must not reference itself as its replacement.

## 6. User Profiles

### Table: `user_profiles`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `user_id` | UUID | FK → users.id, UNIQUE |
| `display_name` | VARCHAR(80) | NOT NULL |
| `date_of_birth` | DATE | NOT NULL |
| `bio` | VARCHAR(500) | NULL |
| `gender` | VARCHAR(30) | NULL |
| `country_code` | CHAR(2) | NULL |
| `preferred_language` | VARCHAR(20) | NULL |
| `avatar_media_id` | UUID | NULL, FK → media_assets.id |
| `created_at` | TIMESTAMPTZ | NOT NULL |
| `updated_at` | TIMESTAMPTZ | NOT NULL |

The system must enforce the minimum account age requirement of 18 years through backend validation and appropriate database-level protection where practical.

## 7. User Preferences

### Table: `user_preferences`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `user_id` | UUID | FK → users.id, UNIQUE |
| `discoverable` | BOOLEAN | NOT NULL, DEFAULT TRUE |
| `language_filter_enabled` | BOOLEAN | NOT NULL, DEFAULT FALSE |
| `created_at` | TIMESTAMPTZ | NOT NULL |
| `updated_at` | TIMESTAMPTZ | NOT NULL |

## 8. Interests

### Table: `interests`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `name` | VARCHAR(100) | NOT NULL |
| `slug` | VARCHAR(120) | NOT NULL, UNIQUE |
| `description` | TEXT | NULL |
| `is_active` | BOOLEAN | NOT NULL, DEFAULT TRUE |
| `created_at` | TIMESTAMPTZ | NOT NULL |

### Table: `user_interests`

| Column | Type | Constraints |
|---|---|---|
| `user_id` | UUID | PK, FK → users.id |
| `interest_id` | UUID | PK, FK → interests.id |
| `created_at` | TIMESTAMPTZ | NOT NULL |

Composite primary key:

`(user_id, interest_id)`

The maximum of ten interests per user is a cross-row invariant. It must be enforced transactionally by the backend using appropriate locking or an equivalent concurrency-safe database mechanism.

A normal CHECK constraint cannot enforce this aggregate count.

## 9. Conversations

### Table: `conversations`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `type` | VARCHAR(20) | NOT NULL |
| `created_by_user_id` | UUID | FK → users.id |
| `direct_user_low_id` | UUID | NULL, FK → users.id |
| `direct_user_high_id` | UUID | NULL, FK → users.id |
| `name` | VARCHAR(120) | NULL |
| `description` | VARCHAR(500) | NULL |
| `avatar_media_id` | UUID | NULL, FK → media_assets.id |
| `created_at` | TIMESTAMPTZ | NOT NULL |
| `updated_at` | TIMESTAMPTZ | NOT NULL |
| `deleted_at` | TIMESTAMPTZ | NULL |

Allowed types:

- `DIRECT`
- `GROUP`

### Direct Conversation Constraints

For `DIRECT`:

- `direct_user_low_id` is required.
- `direct_user_high_id` is required.
- Both IDs must be different.
- `direct_user_low_id` must be less than `direct_user_high_id`.
- The pair must be unique.

For `GROUP`:

- Both direct-user fields must be NULL.

A partial unique index is recommended:

`UNIQUE (direct_user_low_id, direct_user_high_id) WHERE type = 'DIRECT'`

The database constraint prevents duplicate direct conversation pairs.

The backend must ensure that the two conversation participants correspond to the stored pair.

## 10. Conversation Participants

### Table: `conversation_participants`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `conversation_id` | UUID | FK → conversations.id |
| `user_id` | UUID | FK → users.id |
| `role` | VARCHAR(20) | NULL |
| `joined_at` | TIMESTAMPTZ | NOT NULL |
| `left_at` | TIMESTAMPTZ | NULL |
| `last_read_at` | TIMESTAMPTZ | NULL |
| `created_at` | TIMESTAMPTZ | NOT NULL |
| `updated_at` | TIMESTAMPTZ | NOT NULL |

Unique constraint:

`UNIQUE (conversation_id, user_id)`

Allowed group roles:

- `OWNER`
- `ADMIN`
- `MEMBER`

For group conversations, role is required.

For direct conversations, role is NULL.

The database must prevent more than one OWNER per group through a suitable partial unique index.

The backend transaction must guarantee that each completed group has exactly one OWNER.

## 11. Messages

### Table: `messages`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `conversation_id` | UUID | FK → conversations.id |
| `sender_id` | UUID | FK → users.id |
| `content` | TEXT | NULL |
| `message_type` | VARCHAR(30) | NOT NULL |
| `created_at` | TIMESTAMPTZ | NOT NULL |
| `updated_at` | TIMESTAMPTZ | NOT NULL |
| `edited_at` | TIMESTAMPTZ | NULL |
| `deleted_at` | TIMESTAMPTZ | NULL |

The sender must be a valid participant in the conversation.

This cross-table authorization invariant is enforced by the backend application within the message creation workflow.

Allowed message types should be defined centrally in the application and documented as database constraints where appropriate.

## 12. Media Assets

### Table: `media_assets`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `owner_user_id` | UUID | FK → users.id |
| `storage_key` | TEXT | NOT NULL, UNIQUE |
| `original_filename` | VARCHAR(255) | NULL |
| `mime_type` | VARCHAR(100) | NOT NULL |
| `size_bytes` | BIGINT | NOT NULL |
| `status` | VARCHAR(30) | NOT NULL |
| `created_at` | TIMESTAMPTZ | NOT NULL |
| `updated_at` | TIMESTAMPTZ | NOT NULL |
| `deleted_at` | TIMESTAMPTZ | NULL |

Binary content is stored in Object Storage.

PostgreSQL stores metadata and storage references.

## 13. Message Attachments

### Table: `message_attachments`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `message_id` | UUID | FK → messages.id |
| `media_asset_id` | UUID | FK → media_assets.id |
| `created_at` | TIMESTAMPTZ | NOT NULL |

A message may have multiple attachments.

The application must validate media ownership and access authorization.

## 14. Referential Actions

Recommended baseline:

- User-owned dependent records: use explicit lifecycle workflows rather than indiscriminate cascading deletion.
- User sessions and refresh tokens: revoke or delete according to authentication lifecycle policy.
- Conversation participants: preserve membership history where required.
- Messages: apply the approved retention and deletion policy.
- Media assets: coordinate database metadata removal with Object Storage cleanup.

Hard deletion behavior must be explicitly reviewed before production deployment.

## 15. Database-Level Constraints

The following constraints require explicit implementation:

- Unique email.
- Unique refresh token hash.
- Unique replacement token reference.
- Unique user profile per user.
- Unique preferences per user.
- Unique interest slug.
- Unique user-interest pair.
- Maximum ten interests per user through a transactional invariant.
- Unique direct conversation participant pair.
- Unique conversation-user participant pair.
- At most one OWNER per group.
- Direct conversation pair fields required and ordered.
- Group conversation pair fields NULL.
- Positive media size.
- Valid conversation type and role values.

## 16. Implementation Notes

Some constraints are not fully expressible using standard Prisma schema declarations.

Where necessary, implement them in reviewed SQL migration files.

Examples:

- Partial unique indexes.
- Advanced CHECK constraints.
- Database triggers or deferred constraint mechanisms, if required.

Prisma schema and PostgreSQL migrations must remain consistent.

## 17. Related Documents

- `database-architecture.md`
- `data-dictionary.md`
- `entity-relationship-diagram.md`
- `indexing-and-query-strategy.md`
- `migrations-and-versioning.md`