# Entity Relationship Diagram

**Project:** ECHO  
**Version:** 1.0  
**Status:** Final Candidate  
**Diagram Source:** Draw.io

## 1. Purpose

This document describes the relationships between ECHO database entities.

The editable visual representation is maintained using Draw.io.

## 2. Database Entities

The ERD contains the following entities:

1. users
2. user_sessions
3. refresh_tokens
4. user_profiles
5. user_preferences
6. interests
7. user_interests
8. conversations
9. conversation_participants
10. messages
11. media_assets
12. message_attachments

## 3. Relationships

### 3.1 Users and Authentication

| Parent | Child | Cardinality | Description |
|---|---|---|---|
| users | user_sessions | 1:N | A user may have multiple sessions |
| user_sessions | refresh_tokens | 1:N | A session may have multiple rotated tokens |

`refresh_tokens.replaced_by_token_id` creates a self-referencing relationship between refresh token records.

A token may reference one replacement token, and a replacement token may be referenced by at most one previous token.

### 3.2 Users and Profiles

| Parent | Child | Cardinality | Description |
|---|---|---|---|
| users | user_profiles | 1:0..1 | A user has at most one profile |
| users | user_preferences | 1:0..1 | A user has at most one preferences record |

### 3.3 Users and Interests

| Parent | Child | Cardinality | Description |
|---|---|---|---|
| users | user_interests | 1:N | A user can select multiple interests |
| interests | user_interests | 1:N | An interest can belong to multiple users |

This is a many-to-many relationship resolved through `user_interests`.

A maximum of ten selections per user is enforced through a concurrency-safe transactional invariant.

### 3.4 Users and Conversations

| Parent | Child | Cardinality | Description |
|---|---|---|---|
| users | conversations | 1:N | A user may create multiple conversations |
| conversations | conversation_participants | 1:N | A conversation has multiple participant records |
| users | conversation_participants | 1:N | A user may participate in multiple conversations |

The many-to-many relationship between users and conversations is resolved through `conversation_participants`.

### 3.5 Conversation Types

A conversation is represented by one record in `conversations`.

#### Direct Conversation

- Exactly two participants.
- Canonical user pair stored in `direct_user_low_id` and `direct_user_high_id`.
- Unique canonical pair prevents duplicate direct conversations.
- Both direct participant IDs must correspond to the actual participant records.

#### Group Conversation

- Three or more participants after creation.
- Group metadata is stored in `conversations`.
- Participant roles are stored in `conversation_participants.role`.
- Exactly one participant has the `OWNER` role.
- Multiple `ADMIN` and `MEMBER` participants are allowed.

### 3.6 Conversations and Messages

| Parent | Child | Cardinality | Description |
|---|---|---|---|
| conversations | messages | 1:N | A conversation contains multiple messages |
| users | messages | 1:N | A user can send multiple messages |

A message belongs to one conversation and has one sender.

The backend must verify that the sender is a valid participant.

### 3.7 Messages and Attachments

| Parent | Child | Cardinality | Description |
|---|---|---|---|
| messages | message_attachments | 1:N | A message may contain multiple attachments |
| media_assets | message_attachments | 1:N | A media asset may be referenced by attachment records according to lifecycle policy |

### 3.8 Media Relationships

| Parent | Child | Cardinality | Description |
|---|---|---|---|
| users | media_assets | 1:N | A user may own multiple media assets |
| media_assets | user_profiles | 1:0..N | A media asset may be referenced as an avatar according to the application's reuse policy |
| media_assets | conversations | 1:0..N | A media asset may be referenced as a group avatar according to the application's reuse policy |

The avatar foreign keys are optional.

The actual binary content remains in Object Storage.

## 4. Relationship Summary

```text
users
 ├── user_sessions
 │    └── refresh_tokens
 │
 ├── user_profiles
 ├── user_preferences
 ├── user_interests
 │    └── interests
 │
 ├── conversations (created_by_user_id)
 │    ├── conversation_participants
 │    └── messages
 │         └── message_attachments
 │              └── media_assets
 │
 └── media_assets
```

## 5. Key Constraints

### Identity

- `users.email` is unique.
- `user_profiles.user_id` is unique.
- `user_preferences.user_id` is unique.

### Authentication

- `refresh_tokens.token_hash` is unique.
- `refresh_tokens.replaced_by_token_id` is unique when non-null.

### Interests

- `(user_id, interest_id)` is unique.
- Maximum ten interests per user is a transactional invariant.

### Conversations

- `(conversation_id, user_id)` is unique.
- Direct conversation canonical pairs are unique.
- Direct conversations require exactly two participants.
- Group conversations require at least three participants after creation.
- Group conversations have exactly one owner.

### Messages

- Every message references one conversation.
- Every message references one sender.
- Sender authorization must be validated against conversation membership.

## 6. Implementation Notes

The ERD describes logical relationships and does not imply that every invariant can be implemented using a simple foreign key.

The following require transactional application logic or advanced database enforcement:

- Exact participant count for direct conversations.
- Minimum participant count for completed groups.
- Exactly one owner for every group.
- Maximum ten interests per user.
- Sender membership validation.

A partial unique index can enforce at most one owner per conversation. The backend transaction must guarantee at least one owner and must preserve ownership during all membership operations.

Where stronger database enforcement is required, use reviewed PostgreSQL triggers or deferred constraint mechanisms.

## 7. Draw.io Maintenance

The visual diagram must:

- Match the table and column names in `database-schema.md`.
- Show primary and foreign keys.
- Show relationship cardinalities.
- Distinguish Direct and Group Conversation rules.
- Show the user-to-conversation many-to-many relationship.
- Show media metadata separately from Object Storage binary content.
- Reflect the latest approved database schema.

The Draw.io source is the editable source of truth for the visual ERD.

## 8. Related Documents

- `database-architecture.md`
- `database-schema.md`
- `data-dictionary.md`
- `indexing-and-query-strategy.md`
- `migrations-and-versioning.md`