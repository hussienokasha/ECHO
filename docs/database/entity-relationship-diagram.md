# ECHO — Entity Relationship Diagram

- **Document Status:** Draft
- **Version:** 0.1
- **Database:** PostgreSQL
- **Diagram Tool:** draw.io (diagrams.net)
- **Diagram Source:** `docs/architecture/diagrams/database-erd.drawio`

---

## 1. Purpose

This document describes the conceptual and logical entity relationships for the ECHO database.

It establishes the main entities, their relationships, and the expected cardinalities.

The accompanying draw.io diagram will provide a visual representation of the database model.

The diagram source file will be maintained separately in the architecture diagrams directory.

## 2. Modeling Principles

The entity relationship model follows these principles:

- Use relational modeling for core business data.
- Define explicit relationships between entities.
- Use primary keys to identify records.
- Use foreign keys to maintain referential integrity.
- Use junction tables for many-to-many relationships.
- Avoid unnecessary duplication.
- Separate authentication data from public profile data.
- Design conversation participation explicitly.
- Ensure message ownership and conversation membership can be validated.

## 3. Core Entities

The initial conceptual model includes:

| Entity | Responsibility |
|---|---|
| User | Core user identity and account state |
| Profile | User-facing profile information |
| Credential | Authentication credential information |
| RefreshSession | Revocable authentication sessions |
| Interest | Available interest definitions |
| UserInterest | User-to-interest relationship |
| Conversation | Conversation metadata |
| ConversationParticipant | Users participating in conversations |
| Message | Persistent conversation messages |
| PrivacySetting | User privacy preferences |
| AuditEvent | Security and administrative audit records |

Additional entities may be introduced when detailed requirements justify them.

## 4. Entity Relationships

### 4.1 User and Profile

- One User has one Profile.
- Each Profile belongs to exactly one User.
- Profile records must not exist without an owning User.

Expected cardinality:

`User (1) —— (1) Profile`

### 4.2 User and Credential

- A User has authentication credential information.
- Credential storage must be separated from public profile information.
- The model must support secure password verification without storing plaintext passwords.

Expected cardinality:

`User (1) —— (1) Credential`

The final credential model may change if authentication supports multiple credential types.

### 4.3 User and RefreshSession

- A User can have multiple authentication sessions.
- Each session belongs to one User.
- Sessions must support expiration and revocation.

Expected cardinality:

`User (1) —— (N) RefreshSession`

### 4.4 User and Interest

Users can select multiple interests, and each interest can be associated with multiple users.

This is a many-to-many relationship implemented through UserInterest.

Expected relationships:

`User (1) —— (N) UserInterest`

`Interest (1) —— (N) UserInterest`

A unique constraint should prevent duplicate user-interest associations.

The maximum of ten interests per user must be enforced by the application and, where practical, by an appropriate database strategy.

### 4.5 User and Conversation

Users can participate in multiple conversations.

A conversation can contain multiple participants.

The relationship is implemented through ConversationParticipant.

Expected relationships:

`User (1) —— (N) ConversationParticipant`

`Conversation (1) —— (N) ConversationParticipant`

The model must support checking conversation membership before allowing access to conversation data.

### 4.6 Conversation and Message

- A Conversation can contain multiple Messages.
- Each Message belongs to one Conversation.
- Each Message has one sender.
- The sender must be a valid User.
- Authorization must verify that the sender is an eligible participant.

Expected relationships:

`Conversation (1) —— (N) Message`

`User (1) —— (N) Message`

### 4.7 User and PrivacySetting

- Each user owns privacy settings.
- A user must not access another user's private settings without authorization.
- Privacy settings must be applied by backend authorization and visibility logic.

Expected cardinality:

`User (1) —— (1) PrivacySetting`

### 4.8 User and AuditEvent

Audit records may reference a user when an event is associated with a specific account.

Expected relationship:

`User (1) —— (N) AuditEvent`

Audit records may also represent system-generated events without a user reference.

## 5. Conceptual Relationship Summary

| Parent Entity | Child Entity | Relationship |
|---|---|---|
| User | Profile | One-to-One |
| User | Credential | One-to-One |
| User | RefreshSession | One-to-Many |
| User | UserInterest | One-to-Many |
| Interest | UserInterest | One-to-Many |
| User | ConversationParticipant | One-to-Many |
| Conversation | ConversationParticipant | One-to-Many |
| Conversation | Message | One-to-Many |
| User | Message | One-to-Many |
| User | PrivacySetting | One-to-One |
| User | AuditEvent | One-to-Many |

## 6. Important Integrity Rules

The logical model must support the following integrity requirements:

1. A profile must reference an existing user.
2. A credential must reference an existing user.
3. A user-interest association must reference an existing user and interest.
4. A user must not have duplicate associations with the same interest.
5. A conversation participant must reference an existing user and conversation.
6. A conversation must not contain duplicate participant records for the same user.
7. A message must reference an existing conversation and sender.
8. A message sender must be authorized to participate in the conversation.
9. Privacy settings must belong to an existing user.
10. Authentication sessions must belong to valid account records.

Database constraints should enforce structural integrity. Authorization rules must remain enforced by the backend.

## 7. Diagram Requirements

The draw.io diagram should:

- Show all core entities.
- Show primary keys and foreign keys.
- Show relationship cardinalities.
- Distinguish junction tables.
- Group entities by logical domain.
- Use consistent naming conventions.
- Clearly identify optional relationships.
- Avoid showing implementation details that have not been decided.

The diagram must be stored as:

`docs/architecture/diagrams/database-erd.drawio`

An SVG or PNG export may be generated for documentation and review.

## 8. Deferred Decisions

The following details remain subject to detailed schema design:

- Identifier types.
- Exact column definitions.
- Nullability.
- Unique constraints.
- Delete and update behaviors.
- Message editing and deletion representation.
- Account deletion and anonymization strategy.
- Audit event retention.
- Authentication credential variants.
- Conversation type and participant rules.

## 9. Related Documents

- `database-architecture.md`
- `data-dictionary.md`
- `database-schema.md`
- `indexing-and-query-strategy.md`
- `docs/requirements/business-rules.md`
- `docs/requirements/data-lifecycle-requirements.md`

## 10. Document Governance

This document is a conceptual and logical database design draft.

The ERD must be reconciled with the final requirements and physical database schema before implementation approval.