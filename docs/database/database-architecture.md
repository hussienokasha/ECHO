# Database Architecture

**Project:** ECHO  
**Version:** 1.0  
**Status:** Final Candidate  
**Database:** PostgreSQL  
**ORM:** Prisma

## 1. Purpose

This document defines the database architecture for ECHO, including the database technology, architectural principles, persistence boundaries, data ownership, and major design decisions.

## 2. Database Technology

ECHO uses:

- PostgreSQL as the primary relational database.
- Prisma ORM for schema management and database access.
- Prisma Migrate for database schema versioning.
- Object Storage for binary media files.
- PostgreSQL for media metadata and references.

PostgreSQL is selected because ECHO requires relational integrity, transactional consistency, structured relationships, and reliable enforcement of business constraints.

## 3. Architectural Approach

The database follows a relational data model organized around the application's business domains.

The database is accessed exclusively through the backend application.

Angular clients must never connect directly to PostgreSQL.

### Persistence Flow

Angular Client → Backend API → Application Services → Repository/Data Access → Prisma → PostgreSQL

Real-time operations use the backend application and Socket.IO. Persistent messages and conversation data remain stored in PostgreSQL.

## 4. Database Design Principles

### 4.1 Data Integrity

- Use primary keys for entity identification.
- Use foreign keys for relational integrity.
- Use unique constraints to prevent duplicate records.
- Use NOT NULL constraints for mandatory attributes.
- Use CHECK constraints where appropriate.
- Use transactions for multi-step operations.
- Enforce business invariants at the backend and, where possible, at the database level.

### 4.2 Identifier Strategy

UUIDs are used as primary keys for major entities.

This provides globally unique identifiers and avoids exposing sequential database identifiers through public APIs.

### 4.3 Timestamp Strategy

Persist timestamps using PostgreSQL `TIMESTAMPTZ`.

Store timestamps in UTC and convert them to the user's local timezone at presentation time.

Common timestamp fields:

- `created_at`
- `updated_at`
- `deleted_at`
- `expires_at`
- `revoked_at`

### 4.4 Naming Conventions

Database tables and columns use `snake_case`.

Prisma models and application properties use the project's consistent TypeScript naming conventions, with explicit Prisma mappings where necessary.

## 5. Core Data Domains

### 5.1 Identity and Authentication

Responsible for:

- User accounts.
- Password hashes.
- User sessions.
- Refresh tokens.

Password hashes use Argon2id.

Refresh tokens are opaque tokens. Only their hashes are stored in PostgreSQL.

### 5.2 User Profile and Preferences

Responsible for:

- Public profile information.
- Date of birth.
- Display name.
- Bio.
- Gender.
- Country.
- Preferred language.
- Avatar reference.
- Discovery preferences.

### 5.3 Interests and Discovery

Responsible for:

- Available interests.
- User-interest associations.
- Matching-related data.

A user may select a maximum of ten interests.

At least one shared interest is required for interest-based matching.

### 5.4 Conversations and Messaging

ECHO supports two conversation types:

- `DIRECT`: exactly two participants.
- `GROUP`: three or more participants after creation is completed.

Both types use a shared conversation model and participant association table.

Group participants have one of the following roles:

- `OWNER`
- `ADMIN`
- `MEMBER`

A group must have exactly one owner.

Direct conversations do not use group-management roles.

### 5.5 Media Management

Binary files are stored in Object Storage.

PostgreSQL stores metadata, ownership, storage references, media type, size, and lifecycle information.

The storage provider is not fixed by this document.

## 6. Core Database Entities

| Entity | Responsibility |
|---|---|
| `users` | User accounts |
| `user_sessions` | Authenticated sessions |
| `refresh_tokens` | Refresh token lifecycle |
| `user_profiles` | Profile information |
| `user_preferences` | Discovery preferences |
| `interests` | Available interests |
| `user_interests` | User-interest associations |
| `conversations` | Direct and group conversations |
| `conversation_participants` | Conversation membership and roles |
| `messages` | Persistent messages |
| `message_attachments` | Message-media associations |
| `media_assets` | Media metadata |

## 7. Transactional Consistency

Transactions are required for operations that modify multiple related records.

Examples:

- User registration and initial profile creation.
- Refresh token rotation.
- Direct conversation creation.
- Group creation and initial participant assignment.
- Message persistence and related attachment metadata.
- Account deletion workflows.

### Direct Conversation Creation

The backend must:

1. Normalize the two participant IDs into a canonical ordered pair.
2. Start a transaction.
3. Check whether the direct conversation already exists.
4. Create it if it does not exist.
5. Add exactly two participants.
6. Commit the transaction.

A database unique constraint on the canonical participant pair prevents duplicate direct conversations under concurrent requests.

### Group Creation

The backend must:

1. Start a transaction.
2. Create the group conversation.
3. Add the creator as `OWNER`.
4. Add initial participants as `MEMBER`.
5. Ensure the completed group has at least three participants.
6. Commit the transaction.

Group management operations must preserve the single-owner invariant.

## 8. Business Invariants

The following invariants must be enforced:

- A user cannot select more than ten interests.
- A user cannot be added to the same conversation twice.
- A direct conversation has exactly two participants.
- A group has at least three participants after creation.
- A group has exactly one owner.
- Only authorized participants can manage group membership.
- Only conversation participants can send messages.
- A refresh token can have at most one replacement token.
- A deleted or revoked session cannot be used for authentication.
- Media references must correspond to valid media metadata records.

## 9. Data Lifecycle

The database must support:

- Account creation.
- Account activation.
- Account suspension.
- Account deletion requests.
- Soft deletion where required.
- Permanent deletion according to the approved retention policy.
- Session revocation.
- Refresh token rotation and revocation.
- Message and media lifecycle management.

Specific retention periods and legal deletion requirements remain subject to the Data Lifecycle Requirements and applicable legal decisions.

## 10. Security

- Database credentials must be stored in environment variables or a secrets manager.
- Database access must use least-privilege credentials.
- Production database connections must use TLS where supported.
- Passwords must never be stored in plaintext.
- Refresh tokens must never be stored in plaintext.
- Sensitive data must not be exposed through unnecessary database queries.
- Production database access must be restricted.
- Database backups must be protected.

## 11. Performance and Scalability

The initial architecture uses PostgreSQL without a distributed cache.

Performance measures include:

- Appropriate indexes.
- Cursor-based pagination for large message collections.
- Efficient conversation membership queries.
- Avoiding unnecessary joins and N+1 query patterns.
- Monitoring slow queries.
- Reviewing query execution plans.

Redis may be introduced later when justified by measured requirements.

## 12. Database Migrations

Prisma Migrate is the standard migration mechanism.

- Development: `prisma migrate dev`
- Staging/Production: `prisma migrate deploy`

Production schema changes must be reviewed and tested before deployment.

Destructive changes should follow an expand-and-contract strategy.

## 13. Related Documents

- `database-schema.md`
- `data-dictionary.md`
- `entity-relationship-diagram.md`
- `indexing-and-query-strategy.md`
- `migrations-and-versioning.md`
- `../architecture/decisions/ADR-003-database-strategy.md`
- `../architecture/decisions/ADR-008-orm-selection.md`

## 14. Open Decisions

The following are not finalized by this document:

- PostgreSQL hosting provider.
- Object Storage provider.
- Backup schedule and retention.
- Recovery Point Objective (RPO).
- Recovery Time Objective (RTO).
- Data retention periods.
- Exact authentication token lifetimes.
- Production database sizing and capacity.