# ECHO — API Endpoint Catalog

- **Document Status:** Draft
- **Version:** 0.1
- **Base Path:** `/api/v1`
- **Transport:** HTTPS
- **Format:** JSON

---

## 1. Purpose

This document defines the proposed REST API endpoint catalog for ECHO.

It identifies the expected resources, HTTP methods, endpoint paths, authentication requirements, and high-level responsibilities.

Detailed schemas and validation rules will be finalized in the OpenAPI specification.

## 2. Authentication and Identity

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a new account |
| POST | `/auth/login` | Public | Authenticate a user |
| POST | `/auth/refresh` | Refresh session | Renew authentication |
| POST | `/auth/logout` | Authenticated | Revoke current session |
| POST | `/auth/logout-all` | Authenticated | Revoke all user sessions |
| POST | `/auth/forgot-password` | Public | Request password recovery |
| POST | `/auth/reset-password` | Recovery token | Reset password |
| GET | `/auth/me` | Authenticated | Retrieve current identity |
| POST | `/auth/verify-email` | Verification token | Verify email ownership |
| POST | `/auth/resend-verification` | Authenticated or policy-controlled | Request another verification email |

Password recovery and email verification are subject to the final authentication and account requirements.

## 3. User Accounts

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/users/me` | Authenticated | Retrieve current account |
| PATCH | `/users/me` | Authenticated | Update permitted account fields |
| DELETE | `/users/me` | Authenticated | Request account deletion |
| GET | `/users/{userId}` | Authenticated | Retrieve an accessible user resource |

The public user endpoint must return only fields permitted by privacy and visibility rules.

Sensitive account fields must never be exposed.

## 4. Profiles

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/profiles/me` | Authenticated | Retrieve own profile |
| PATCH | `/profiles/me` | Authenticated | Update own profile |
| GET | `/profiles/{userId}` | Authenticated | Retrieve an accessible profile |

Profile visibility must be checked by the backend.

The API must not expose private profile attributes to unauthorized users.

## 5. Interests

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/interests` | Public or authenticated according to final policy | Retrieve available interests |
| GET | `/users/me/interests` | Authenticated | Retrieve own interests |
| PUT | `/users/me/interests` | Authenticated | Replace selected interests |

The selected interest count must not exceed ten.

A replacement operation must validate the complete submitted selection and persist it consistently.

## 6. Discovery and Matching

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/discovery` | Authenticated | Discover eligible users |
| GET | `/discovery/{userId}` | Authenticated | Retrieve an eligible discovery profile |

Discovery must follow the approved product rules:

- At least one shared interest is sufficient.
- Users may select a maximum of ten interests.
- Language filtering is optional.
- No age matching filter is applied.
- The current user must not be returned as a discovery result.
- Privacy and visibility restrictions must be respected.

The endpoint must not allow the client to bypass eligibility or access-control rules.

## 7. Conversations

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| POST | `/conversations` | Authenticated | Create a conversation |
| GET | `/conversations` | Authenticated | List accessible conversations |
| GET | `/conversations/{conversationId}` | Authenticated | Retrieve conversation details |
| GET | `/conversations/{conversationId}/participants` | Authenticated | List accessible participants |
| POST | `/conversations/{conversationId}/participants` | Authenticated and authorized | Add a participant, if supported |
| DELETE | `/conversations/{conversationId}/participants/me` | Authenticated | Leave a conversation, if supported |

Conversation creation rules, participant limits, and supported conversation types require final domain confirmation.

Every conversation operation must verify membership and authorization.

## 8. Messages

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/conversations/{conversationId}/messages` | Authenticated participant | Retrieve message history |
| POST | `/conversations/{conversationId}/messages` | Authenticated participant | Create a message |
| GET | `/conversations/{conversationId}/messages/{messageId}` | Authenticated participant | Retrieve a specific message |
| PATCH | `/conversations/{conversationId}/messages/{messageId}` | Authorized sender | Edit a message, if supported |
| DELETE | `/conversations/{conversationId}/messages/{messageId}` | Authorized sender or policy-defined role | Delete a message, if supported |

Message operations must enforce:

- Conversation membership.
- Sender authorization.
- Message ownership.
- Content validation.
- Message retention and deletion policies.
- Consistent chronological retrieval.

Message history must use pagination.

Message editing and deletion behavior remain subject to final product requirements.

## 9. Privacy Settings

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/privacy-settings/me` | Authenticated | Retrieve own privacy settings |
| PATCH | `/privacy-settings/me` | Authenticated | Update own privacy settings |

Privacy updates must be validated against supported settings.

Privacy rules must also be applied to profile, discovery, presence, and conversation-related operations.

## 10. Presence

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/users/{userId}/presence` | Authenticated and authorized | Retrieve permitted presence information |
| PATCH | `/users/me/presence` | Authenticated | Update permitted manual presence preference, if supported |

Actual connection presence is expected to be managed through the real-time communication layer.

The REST endpoint must not allow users to impersonate another user's connection state.

## 11. Health and Operational Endpoints

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/health` | Public or infrastructure-restricted | Basic application health |
| GET | `/ready` | Infrastructure-restricted | Readiness check |
| GET | `/live` | Infrastructure-restricted | Liveness check |

The existing implementation has a `/health` endpoint at the root path.

Its eventual placement and the additional readiness/liveness endpoints must be aligned with deployment and infrastructure requirements.

Health responses must not expose secrets, internal configuration, or sensitive infrastructure details.

## 12. Common Query Parameters

Endpoints may support documented parameters such as:

| Parameter | Purpose |
|---|---|
| `limit` | Maximum number of returned items |
| `cursor` | Pagination cursor |
| `sort` | Allowed sorting field |
| `order` | Sorting direction |
| `language` | Optional language filter where applicable |

Each endpoint must define its own supported parameters and validation rules.

## 13. Authentication Requirements

Public endpoints must be explicitly identified.

All other endpoints require valid authentication.

Authentication does not automatically grant access to every resource.

Authorization must be evaluated for each requested operation and resource.

## 14. Endpoint Contract Requirements

Each endpoint must document:

- HTTP method.
- Path.
- Authentication requirement.
- Authorization requirement.
- Path parameters.
- Query parameters.
- Request body.
- Successful response.
- Possible error responses.
- Validation rules.
- Rate-limit considerations.
- Side effects.
- Related business rules.

## 15. Deferred Decisions

- Final endpoint naming.
- Public versus authenticated interest catalog access.
- Password recovery workflow.
- Email verification workflow.
- Conversation creation semantics.
- Group conversation support.
- Participant management.
- Message edit and deletion rules.
- Presence API responsibilities.
- Rate limits.
- Idempotency.
- Exact pagination contract.
- Health endpoint deployment policy.

## 16. Related Documents

- `api-overview.md`
- `api-design-guidelines.md`
- `authentication-and-authorization.md`
- `error-handling.md`
- `realtime-api.md`
- `docs/requirements/functional-requirements.md`
- `docs/requirements/business-rules.md`
- `docs/requirements/acceptance-criteria.md`

## 17. Document Governance

This endpoint catalog is a proposed API inventory.

It must be reconciled with the final requirements and domain model before endpoint implementation.

No endpoint listed here should be considered implemented or formally approved solely because it appears in this document.