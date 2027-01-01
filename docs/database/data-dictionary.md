# Data Dictionary

**Project:** ECHO  
**Version:** 1.0  
**Status:** Final Candidate

## 1. Purpose

This document defines the meaning, purpose, constraints, and usage of the data elements stored in the ECHO database.

It complements `database-schema.md` by providing semantic definitions.

## 2. General Data Conventions

| Convention | Definition |
|---|---|
| UUID | Universally unique identifier |
| TIMESTAMPTZ | Timestamp with timezone |
| UTC | Coordinated Universal Time |
| Nullable | Value may be NULL |
| PK | Primary Key |
| FK | Foreign Key |
| UNIQUE | Unique constraint |

## 3. Users Domain

### `users`

| Field | Description |
|---|---|
| `id` | Unique identifier for the account |
| `email` | User's unique email address |
| `password_hash` | Argon2id password hash |
| `status` | Current account lifecycle status |
| `email_verified_at` | Date and time when email verification was completed |
| `created_at` | Account creation timestamp |
| `updated_at` | Last account update timestamp |
| `deleted_at` | Soft deletion timestamp, when applicable |

### Account Status Values

| Value | Meaning |
|---|---|
| `PENDING_VERIFICATION` | Account awaits email verification |
| `ACTIVE` | Account is active |
| `SUSPENDED` | Account access is suspended |
| `DELETION_PENDING` | Account deletion has been requested |
| `DELETED` | Account deletion has been completed logically |

## 4. Authentication Domain

### `user_sessions`

| Field | Description |
|---|---|
| `id` | Unique session identifier |
| `user_id` | Account associated with the session |
| `created_at` | Session creation timestamp |
| `expires_at` | Session expiration timestamp |
| `last_used_at` | Most recent recorded session usage |
| `revoked_at` | Session revocation timestamp |
| `ip_address` | Recorded client IP address, if collected |
| `user_agent` | Recorded client user agent, if collected |

### `refresh_tokens`

| Field | Description |
|---|---|
| `id` | Unique refresh token record identifier |
| `session_id` | Associated session |
| `token_hash` | Secure hash of the opaque refresh token |
| `expires_at` | Token expiration timestamp |
| `created_at` | Token creation timestamp |
| `revoked_at` | Token revocation timestamp |
| `replaced_by_token_id` | Replacement token record, when rotated |

Security requirements:

- Never store raw refresh tokens.
- Never log raw refresh tokens.
- Rotation must be atomic.
- Reuse detection and session revocation must follow the authentication design.

## 5. Profile Domain

### `user_profiles`

| Field | Description |
|---|---|
| `id` | Profile record identifier |
| `user_id` | Account owning the profile |
| `display_name` | Public display name |
| `date_of_birth` | User date of birth |
| `bio` | Optional profile description |
| `gender` | Optional gender information |
| `country_code` | Optional ISO country code |
| `preferred_language` | Preferred language identifier |
| `avatar_media_id` | Reference to the avatar media asset |
| `created_at` | Profile creation timestamp |
| `updated_at` | Last profile update timestamp |

The platform is restricted to users aged 18 or older.

### `user_preferences`

| Field | Description |
|---|---|
| `id` | Preferences record identifier |
| `user_id` | Account owning the preferences |
| `discoverable` | Whether the user can appear in discovery |
| `language_filter_enabled` | Whether language filtering is enabled |
| `created_at` | Preferences creation timestamp |
| `updated_at` | Last preferences update timestamp |

`language_filter_enabled` defaults to false.

## 6. Interests Domain

### `interests`

| Field | Description |
|---|---|
| `id` | Unique interest identifier |
| `name` | Human-readable interest name |
| `slug` | Unique normalized identifier |
| `description` | Optional description |
| `is_active` | Whether the interest can currently be selected |
| `created_at` | Creation timestamp |

### `user_interests`

| Field | Description |
|---|---|
| `user_id` | User selecting the interest |
| `interest_id` | Selected interest |
| `created_at` | Selection timestamp |

Business rules:

- A user can select no more than ten interests.
- A user cannot select the same interest more than once.
- At least one shared interest is required for interest-based matching.
- Inactive interests cannot be newly selected.

## 7. Conversations Domain

### `conversations`

| Field | Description |
|---|---|
| `id` | Unique conversation identifier |
| `type` | Conversation classification |
| `created_by_user_id` | User who created the conversation |
| `direct_user_low_id` | Canonical first user ID for a direct conversation |
| `direct_user_high_id` | Canonical second user ID for a direct conversation |
| `name` | Optional group name |
| `description` | Optional group description |
| `avatar_media_id` | Optional group avatar reference |
| `created_at` | Creation timestamp |
| `updated_at` | Last conversation update |
| `deleted_at` | Logical deletion timestamp |

### Conversation Types

| Value | Meaning |
|---|---|
| `DIRECT` | Conversation between exactly two users |
| `GROUP` | Conversation between three or more users |

For direct conversations, the two participant IDs are stored in canonical order:

`direct_user_low_id < direct_user_high_id`

For group conversations, both fields are NULL.

### `conversation_participants`

| Field | Description |
|---|---|
| `id` | Participant record identifier |
| `conversation_id` | Conversation identifier |
| `user_id` | Participating user |
| `role` | Group role, NULL for direct conversations |
| `joined_at` | Membership start timestamp |
| `left_at` | Membership end timestamp, if applicable |
| `last_read_at` | Timestamp of the latest read position |
| `created_at` | Participant record creation |
| `updated_at` | Last participant record update |

### Group Roles

| Value | Meaning |
|---|---|
| `OWNER` | Group owner with full ownership responsibilities |
| `ADMIN` | Group administrator |
| `MEMBER` | Regular group participant |

Rules:

- Every completed group must have exactly one owner.
- A group can have multiple administrators.
- A group can have multiple members.
- Direct conversations do not use group roles.
- Ownership must be transferred before the current owner leaves or is removed.
- Administrative actions must be authorized by the backend.

## 8. Messaging Domain

### `messages`

| Field | Description |
|---|---|
| `id` | Unique message identifier |
| `conversation_id` | Conversation containing the message |
| `sender_id` | User who sent the message |
| `content` | Optional textual content |
| `message_type` | Type of message |
| `created_at` | Message creation timestamp |
| `updated_at` | Last message update |
| `edited_at` | Edit timestamp, if edited |
| `deleted_at` | Logical deletion timestamp, if deleted |

A message sender must be an active participant at the time of sending.

### `message_attachments`

| Field | Description |
|---|---|
| `id` | Attachment record identifier |
| `message_id` | Associated message |
| `media_asset_id` | Associated media asset |
| `created_at` | Attachment creation timestamp |

## 9. Media Domain

### `media_assets`

| Field | Description |
|---|---|
| `id` | Unique media identifier |
| `owner_user_id` | User who owns the media asset |
| `storage_key` | Object Storage reference |
| `original_filename` | Original filename, if retained |
| `mime_type` | Media MIME type |
| `size_bytes` | Binary file size |
| `status` | Media processing or lifecycle status |
| `created_at` | Media registration timestamp |
| `updated_at` | Last metadata update |
| `deleted_at` | Logical deletion timestamp |

Binary data is not stored directly in PostgreSQL.

## 10. Data Classification

| Classification | Examples | Handling |
|---|---|---|
| Authentication-sensitive | Password hashes, refresh token hashes | Strict access control |
| Personal | Email, date of birth | Restricted access |
| Profile | Display name, bio, interests | Privacy-aware access |
| Communication | Messages, attachments | Conversation authorization |
| Operational | Session timestamps, status | Internal access |
| Media metadata | Storage keys, MIME types | Restricted access |

## 11. Data Integrity Rules

- All entity IDs must be unique.
- Foreign keys must reference valid records.
- Email addresses must be unique.
- User-interest pairs must be unique.
- Conversation-user pairs must be unique.
- Direct conversation pairs must be unique.
- Refresh token hashes must be unique.
- A replacement refresh token must be referenced by at most one token.
- A group must have exactly one owner.
- Message senders must be authorized participants.
- Media ownership and access must be validated.

## 12. Data Lifecycle Notes

Retention and permanent deletion behavior must follow the approved data lifecycle policy.

This dictionary does not independently define retention periods.

Sensitive data must be removed or anonymized when required by the applicable lifecycle and legal requirements.

## 13. Related Documents

- `database-architecture.md`
- `database-schema.md`
- `entity-relationship-diagram.md`
- `indexing-and-query-strategy.md`
- `migrations-and-versioning.md`
- `../requirements/data-lifecycle-requirements.md`
- `../requirements/privacy-requirements.md`