# ECHO — Physical Database Schema Design

- **Document Status:** Draft
- **Version:** 0.1
- **Database:** PostgreSQL
- **Schema Type:** Relational
- **Related ADR:** ADR-003

---

## 1. Purpose

This document defines the proposed physical database schema for ECHO.

It translates the conceptual entity model into an initial relational structure.

The schema is a design proposal and must not be treated as an approved production migration.

## 2. General Schema Conventions

### 2.1 Identifiers

UUID is the proposed primary key format for most independent entities.

The final UUID generation strategy remains open.

Junction tables may use composite primary keys where appropriate.

### 2.2 Timestamps

Use PostgreSQL `TIMESTAMPTZ` for timestamps representing real-world events.

Store timestamps in UTC and convert them for presentation at the application boundary.

### 2.3 Naming

- Tables use `snake_case`.
- Columns use `snake_case`.
- Primary keys use `id` unless a composite key is more appropriate.
- Foreign keys use the referenced entity name followed by `_id`.

### 2.4 Constraints

Use database constraints to enforce structural integrity.

Application validation remains responsible for business workflows and authorization.

## 3. Proposed Tables

### 3.1 users

Purpose: Stores account identity and lifecycle information.

| Column | Proposed Type | Constraints |
|---|---|---|
| id | UUID | Primary Key |
| email | VARCHAR | Unique, Not Null |
| username | VARCHAR | Unique, Not Null |
| status | VARCHAR | Not Null |
| email_verified_at | TIMESTAMPTZ | Nullable |
| created_at | TIMESTAMPTZ | Not Null |
| updated_at | TIMESTAMPTZ | Not Null |

Email normalization and case-insensitive uniqueness must be addressed in the final design.

### 3.2 profiles

Purpose: Stores user-facing profile information.

| Column | Proposed Type | Constraints |
|---|---|---|
| id | UUID | Primary Key |
| user_id | UUID | Foreign Key, Unique |
| display_name | VARCHAR | Not Null |
| bio | TEXT | Nullable |
| avatar_url | TEXT | Nullable |
| country | VARCHAR | Nullable |
| language | VARCHAR | Nullable |
| created_at | TIMESTAMPTZ | Not Null |
| updated_at | TIMESTAMPTZ | Not Null |

`user_id` references `users.id`.

The unique constraint enforces one profile per user.

### 3.3 credentials

Purpose: Stores authentication credential information.

| Column | Proposed Type | Constraints |
|---|---|---|
| id | UUID | Primary Key |
| user_id | UUID | Foreign Key, Unique |
| password_hash | TEXT | Not Null |
| password_updated_at | TIMESTAMPTZ | Nullable |
| created_at | TIMESTAMPTZ | Not Null |
| updated_at | TIMESTAMPTZ | Not Null |

This initial structure assumes password-based authentication.

It must be revisited if multiple authentication methods are introduced.

### 3.4 refresh_sessions

Purpose: Stores revocable authentication sessions.

| Column | Proposed Type | Constraints |
|---|---|---|
| id | UUID | Primary Key |
| user_id | UUID | Foreign Key |
| token_hash | TEXT | Unique, Not Null |
| expires_at | TIMESTAMPTZ | Not Null |
| revoked_at | TIMESTAMPTZ | Nullable |
| created_at | TIMESTAMPTZ | Not Null |
| last_used_at | TIMESTAMPTZ | Nullable |

Expired and revoked sessions must not be accepted by authentication logic.

### 3.5 interests

Purpose: Stores the interest catalog.

| Column | Proposed Type | Constraints |
|---|---|---|
| id | UUID | Primary Key |
| name | VARCHAR | Not Null |
| slug | VARCHAR | Unique, Not Null |
| description | TEXT | Nullable |
| is_active | BOOLEAN | Not Null |
| created_at | TIMESTAMPTZ | Not Null |
| updated_at | TIMESTAMPTZ | Not Null |

### 3.6 user_interests

Purpose: Implements the many-to-many relationship between users and interests.

| Column | Proposed Type | Constraints |
|---|---|---|
| user_id | UUID | Foreign Key |
| interest_id | UUID | Foreign Key |
| created_at | TIMESTAMPTZ | Not Null |

Proposed primary key:

`PRIMARY KEY (user_id, interest_id)`

The maximum of ten interests per user must be enforced through an atomic and concurrency-safe application workflow or an appropriately designed database mechanism.

A simple application-side count without concurrency protection is insufficient.

### 3.7 conversations

Purpose: Stores conversation metadata.

| Column | Proposed Type | Constraints |
|---|---|---|
| id | UUID | Primary Key |
| type | VARCHAR | Not Null |
| status | VARCHAR | Not Null |
| created_at | TIMESTAMPTZ | Not Null |
| updated_at | TIMESTAMPTZ | Not Null |

Conversation types and lifecycle states require final domain definitions.

### 3.8 conversation_participants

Purpose: Associates users with conversations.

| Column | Proposed Type | Constraints |
|---|---|---|
| conversation_id | UUID | Foreign Key |
| user_id | UUID | Foreign Key |
| joined_at | TIMESTAMPTZ | Not Null |
| left_at | TIMESTAMPTZ | Nullable |
| role | VARCHAR | Nullable |

Proposed primary key:

`PRIMARY KEY (conversation_id, user_id)`

The model must support the approved conversation membership and access rules.

Historical membership requirements may require a different key strategy if users can leave and rejoin.

### 3.9 messages

Purpose: Stores persistent conversation messages.

| Column | Proposed Type | Constraints |
|---|---|---|
| id | UUID | Primary Key |
| conversation_id | UUID | Foreign Key |
| sender_id | UUID | Foreign Key |
| content | TEXT | Not Null |
| message_type | VARCHAR | Not Null |
| created_at | TIMESTAMPTZ | Not Null |
| updated_at | TIMESTAMPTZ | Nullable |
| deleted_at | TIMESTAMPTZ | Nullable |

The database structure must support efficient retrieval by conversation and chronological order.

The backend must verify sender membership before inserting a message.

### 3.10 privacy_settings

Purpose: Stores user privacy preferences.

| Column | Proposed Type | Constraints |
|---|---|---|
| id | UUID | Primary Key |
| user_id | UUID | Foreign Key, Unique |
| profile_visibility | VARCHAR | Not Null |
| presence_visibility | VARCHAR | Not Null |
| message_permissions | VARCHAR | Not Null |
| created_at | TIMESTAMPTZ | Not Null |
| updated_at | TIMESTAMPTZ | Not Null |

The final structure must reflect the approved privacy rules.

### 3.11 audit_events

Purpose: Stores security and administrative audit events.

| Column | Proposed Type | Constraints |
|---|---|---|
| id | UUID | Primary Key |
| user_id | UUID | Nullable Foreign Key |
| event_type | VARCHAR | Not Null |
| actor_type | VARCHAR | Not Null |
| metadata | JSONB | Nullable |
| created_at | TIMESTAMPTZ | Not Null |

Audit metadata must be limited to necessary information and must not contain credentials or raw tokens.

## 4. Referential Integrity

The following foreign key relationships are required:

| Child Table | Foreign Key | Parent Table |
|---|---|---|
| profiles | user_id | users |
| credentials | user_id | users |
| refresh_sessions | user_id | users |
| user_interests | user_id | users |
| user_interests | interest_id | interests |
| conversation_participants | conversation_id | conversations |
| conversation_participants | user_id | users |
| messages | conversation_id | conversations |
| messages | sender_id | users |
| privacy_settings | user_id | users |
| audit_events | user_id | users |

Delete and update actions must be selected according to the data lifecycle and privacy requirements.

Cascading deletion must not be applied indiscriminately, particularly to audit and security records.

## 5. Integrity Requirements

The physical schema must support:

- Unique user identity fields according to identity policy.
- One profile per user.
- One credential record per user under the initial password model.
- Unique user-interest pairs.
- Maximum ten interests per user.
- Unique conversation-user participation records.
- Valid message ownership.
- Valid message-to-conversation relationships.
- One privacy settings record per user.

Business-level authorization must be enforced by the backend.

## 6. Message Ordering

Message retrieval must use a deterministic ordering strategy.

The initial expected ordering is based on:

- `created_at`
- A unique message identifier as a tie-breaker where required.

Pagination must use a stable cursor strategy.

The exact cursor fields and consistency behavior will be defined in API design.

## 7. Delete and Update Policies

The final schema must define behavior for:

- User deletion.
- Profile deletion.
- Credential revocation.
- Session expiration.
- Interest removal.
- Conversation deletion or archival.
- Message deletion.
- Privacy setting removal.
- Audit record retention.

Soft deletion must not be used automatically for every table.

The strategy must reflect the actual lifecycle and legal requirements.

## 8. Schema Evolution

Schema changes must be version-controlled through database migrations.

Direct untracked production schema changes are not permitted.

Migrations must be reviewed and tested before production deployment.

## 9. Deferred Decisions

- Final identifier strategy.
- Exact data types and lengths.
- Case-insensitive identity uniqueness.
- Conversation participant history.
- Message edit and deletion semantics.
- Referential actions.
- Check constraints and enum strategy.
- Maximum-interest enforcement mechanism.
- Audit retention.
- Database-level authorization strategy.
- Migration tooling.

## 10. Related Documents

- `database-architecture.md`
- `entity-relationship-diagram.md`
- `data-dictionary.md`
- `indexing-and-query-strategy.md`
- `migrations-and-versioning.md`
- `docs/requirements/business-rules.md`
- `docs/requirements/data-lifecycle-requirements.md`

## 11. Document Governance

This document is a proposed physical schema.

It must be reviewed and reconciled with the final domain model before implementation.

No production migration should be generated directly from this draft without completing that review.