# ECHO — Database Data Dictionary

- **Document Status:** Draft
- **Version:** 0.1
- **Database:** PostgreSQL

---

## 1. Purpose

This document defines the initial data dictionary for ECHO.

It describes the purpose of each core entity and its expected attributes.

The data dictionary provides a common reference for backend developers, database designers, testers, and other stakeholders.

Exact PostgreSQL data types and constraints will be finalized in the physical database schema.

## 2. Naming Conventions

The database should follow these conventions:

- Use `snake_case` for table and column names.
- Use plural nouns for table names where appropriate.
- Use descriptive names.
- Use `id` for primary key columns.
- Use explicit foreign key names such as `user_id`.
- Use consistent timestamp naming.
- Avoid reserved SQL keywords.
- Use explicit names for indexes and constraints.

## 3. Common Fields

The following fields may be used across applicable tables:

| Field | Purpose |
|---|---|
| id | Primary identifier |
| created_at | Record creation timestamp |
| updated_at | Last modification timestamp |
| deleted_at | Optional soft-deletion timestamp |
| status | Record or account lifecycle state |

These fields must only be included where appropriate. Not every table requires every common field.

## 4. User

**Table:** `users`

Stores the core account identity and lifecycle information.

| Attribute | Description |
|---|---|
| id | Unique user identifier |
| email | User email address, subject to the selected identity policy |
| username | Unique or policy-controlled username |
| status | Account lifecycle state |
| email_verified_at | Email verification timestamp, if email verification is required |
| created_at | Account creation timestamp |
| updated_at | Last account update timestamp |

Security-sensitive credentials must not be stored as plaintext in this table.

## 5. Profile

**Table:** `profiles`

Stores user-facing profile information.

| Attribute | Description |
|---|---|
| id | Unique profile identifier |
| user_id | Owning user |
| display_name | Public display name |
| bio | Optional profile description |
| avatar_url | Optional avatar reference |
| country | Optional country information |
| language | Optional preferred language |
| created_at | Creation timestamp |
| updated_at | Last update timestamp |

Profile attributes must follow the approved privacy and visibility requirements.

## 6. Credential

**Table:** `credentials`

Stores authentication credential information.

| Attribute | Description |
|---|---|
| id | Credential identifier |
| user_id | Owning user |
| password_hash | Password hash, when password authentication is used |
| password_updated_at | Last password update timestamp |
| created_at | Creation timestamp |
| updated_at | Last update timestamp |

Plaintext passwords must never be stored.

The final structure may change to support additional authentication methods.

## 7. Refresh Session

**Table:** `refresh_sessions`

Stores revocable authentication session records.

| Attribute | Description |
|---|---|
| id | Session identifier |
| user_id | Owning user |
| token_hash | Secure hash or verifier for the refresh token |
| expires_at | Session expiration timestamp |
| revoked_at | Optional revocation timestamp |
| created_at | Session creation timestamp |
| last_used_at | Optional last-use timestamp |

Raw refresh tokens must not be stored in plaintext.

## 8. Interest

**Table:** `interests`

Stores the available interest definitions.

| Attribute | Description |
|---|---|
| id | Interest identifier |
| name | Interest name |
| slug | Normalized unique identifier |
| description | Optional description |
| is_active | Whether the interest is available |
| created_at | Creation timestamp |
| updated_at | Last update timestamp |

Interest names and slugs must follow consistent normalization rules.

## 9. User Interest

**Table:** `user_interests`

Associates users with their selected interests.

| Attribute | Description |
|---|---|
| user_id | Associated user |
| interest_id | Selected interest |
| created_at | Association creation timestamp |

The combination of `user_id` and `interest_id` must be unique.

The maximum of ten interests per user is a confirmed business rule.

## 10. Conversation

**Table:** `conversations`

Stores conversation-level information.

| Attribute | Description |
|---|---|
| id | Conversation identifier |
| type | Conversation type, subject to final domain definition |
| status | Conversation lifecycle state |
| created_at | Conversation creation timestamp |
| updated_at | Last relevant update timestamp |

The exact supported conversation types and lifecycle states remain subject to detailed domain design.

## 11. Conversation Participant

**Table:** `conversation_participants`

Associates users with conversations.

| Attribute | Description |
|---|---|
| conversation_id | Associated conversation |
| user_id | Participating user |
| joined_at | Participation start timestamp |
| left_at | Optional participation end timestamp |
| role | Optional participant role, if required |

The combination of conversation and user must follow the final participant uniqueness policy.

## 12. Message

**Table:** `messages`

Stores persistent conversation messages.

| Attribute | Description |
|---|---|
| id | Message identifier |
| conversation_id | Parent conversation |
| sender_id | User who sent the message |
| content | Message content |
| message_type | Message content type |
| created_at | Message creation timestamp |
| updated_at | Optional last modification timestamp |
| deleted_at | Optional deletion timestamp |

The final design must define message editing, deletion, and retention behavior.

## 13. Privacy Setting

**Table:** `privacy_settings`

Stores user privacy preferences.

| Attribute | Description |
|---|---|
| id | Privacy settings identifier |
| user_id | Owning user |
| profile_visibility | Profile visibility policy |
| presence_visibility | Presence visibility policy |
| message_permissions | Applicable communication preferences |
| created_at | Creation timestamp |
| updated_at | Last update timestamp |

The exact attributes must be reconciled with the approved privacy requirements.

## 14. Audit Event

**Table:** `audit_events`

Stores security-relevant or administrative audit records.

| Attribute | Description |
|---|---|
| id | Audit event identifier |
| user_id | Optional associated user |
| event_type | Event classification |
| actor_type | User, administrator, or system |
| metadata | Limited structured event context |
| created_at | Event timestamp |

Audit records must not contain passwords, raw tokens, or unnecessary sensitive information.

## 15. Data Classification

Data should be classified according to sensitivity.

| Classification | Examples | Handling |
|---|---|---|
| Public | Public profile fields | Controlled public visibility |
| Internal | Internal identifiers and operational metadata | Authorized application access |
| Confidential | Email, private profile information | Restricted access |
| Highly Sensitive | Password hashes, refresh token verifiers | Strictly restricted access |

The classification must be reflected in access control, logging, retention, and deletion policies.

## 16. Data Type Considerations

Potential PostgreSQL types include:

- `UUID` or another approved identifier type for primary keys.
- `VARCHAR` or `TEXT` for textual values.
- `BOOLEAN` for binary state values.
- `TIMESTAMPTZ` for timestamps.
- `JSONB` for appropriately justified structured metadata.
- `INTEGER` for numeric counters where applicable.

Final types and length restrictions must be documented in the physical schema.

## 17. Deferred Decisions

- Primary key format.
- Exact field lengths.
- Nullability.
- Default values.
- Enum versus lookup table strategy.
- JSONB usage.
- Timestamp precision.
- Soft deletion versus hard deletion.
- Encryption requirements for selected fields.
- Final privacy settings structure.

## 18. Related Documents

- `database-architecture.md`
- `entity-relationship-diagram.md`
- `database-schema.md`
- `docs/requirements/business-rules.md`
- `docs/requirements/privacy-requirements.md`
- `docs/requirements/data-lifecycle-requirements.md`

## 19. Document Governance

This dictionary is an initial design reference.

It must be reconciled with the final domain model and physical database schema before implementation.