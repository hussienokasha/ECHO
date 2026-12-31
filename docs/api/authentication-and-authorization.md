# ECHO — Authentication and Authorization

- **Document Status:** Draft
- **Version:** 0.1
- **Related ADR:** ADR-006
- **Authentication Model:** Pending Final Selection

---

## 1. Purpose

This document defines the proposed authentication and authorization requirements for the ECHO API.

It describes how users establish identity, how authenticated requests are validated, and how access to protected resources is controlled.

## 2. Authentication and Authorization

Authentication answers:

Who is making this request?

Authorization answers:

Is this identity allowed to perform this operation on this resource?

Both must be enforced by the backend.

## 3. Authentication Architecture

The API must support secure user authentication.

The current architectural direction considers:

- Short-lived access credentials.
- Refreshable authentication sessions.
- Session expiration.
- Session revocation.
- Secure logout.
- Protection against token theft and replay.

The final choice between cookie-based sessions and a token-based implementation remains pending under ADR-006.

## 4. Registration

The registration workflow should:

1. Receive registration information.
2. Validate the submitted data.
3. Enforce the minimum age requirement of 18 years.
4. Check identity uniqueness.
5. Securely hash passwords if password authentication is used.
6. Create the account and required related records.
7. Apply the email verification policy, if required.
8. Return an appropriate response.

Registration must not expose whether an existing account belongs to another person beyond what the identity policy permits.

## 5. Login

The login workflow should:

1. Validate the submitted credentials.
2. Verify the account status.
3. Verify the password securely, when applicable.
4. Establish an authenticated session.
5. Issue the selected authentication credentials.
6. Apply rate limiting and abuse protection.
7. Record relevant security events without logging credentials.

Authentication failure responses must avoid unnecessary account enumeration.

## 6. Access Credential Validation

Protected endpoints must validate the authentication credential.

Validation should consider:

- Credential authenticity.
- Expiration.
- Revocation.
- Account status.
- Required claims or session context.
- Supported authentication mechanism.

The API must reject invalid or expired credentials.

## 7. Refresh Sessions

Refresh sessions must:

- Be associated with a specific user.
- Have an expiration policy.
- Support revocation.
- Be invalidated when required by account security events.
- Be stored securely.
- Support detection and handling of suspicious reuse where applicable.

If refresh tokens are used, raw token values must not be stored in plaintext in PostgreSQL.

Refresh token rotation and reuse detection remain subject to ADR-006.

## 8. Logout

Logout must invalidate the applicable authentication session.

The system should support:

- Current-session revocation.
- Revocation of all sessions.
- Password-change-related session invalidation.
- Account-deactivation-related session invalidation.

The exact behavior depends on the selected session model.

## 9. Authorization Model

The backend must apply authorization based on:

- Authenticated identity.
- Resource ownership.
- Conversation membership.
- Resource visibility.
- Account status.
- Applicable privacy settings.
- Operation-specific permissions.

A role-based or permission-based approach may be introduced where justified.

No authorization decision may rely solely on frontend state.

## 10. Resource Ownership

Users may modify only resources they own unless an explicit permission allows otherwise.

Examples:

- Users can update their own profiles.
- Users can manage their own interests.
- Users can modify their own privacy settings.
- Users can access only authorized conversations.
- Message editing and deletion must follow the applicable ownership policy.

Ownership must be checked against trusted server-side data.

Client-supplied user IDs must not be treated as proof of ownership.

## 11. Conversation Authorization

Conversation access must verify membership.

Before retrieving or modifying conversation resources, the backend must confirm that the authenticated user is authorized.

Message creation must verify that:

- The conversation exists.
- The sender is an eligible participant.
- The conversation permits the requested operation.

Conversation IDs must not act as authorization credentials.

## 12. Privacy Enforcement

Privacy rules must be enforced consistently across:

- Profile retrieval.
- Discovery.
- Matching.
- Presence visibility.
- Conversation-related operations.
- Other user-facing resources.

A resource being publicly identifiable does not mean all its attributes are publicly accessible.

## 13. Authentication Security

The implementation must consider:

- Secure password hashing using an approved password-hashing algorithm.
- Protection against brute-force attempts.
- Rate limiting.
- Secure credential storage.
- Token expiration.
- Session revocation.
- CSRF protection where cookie-based authentication is used.
- XSS risk mitigation.
- Secure cookie attributes where applicable.
- HTTPS in production.
- Secret rotation.
- Safe authentication error responses.

Password hashing algorithm and parameters must be selected during authentication implementation.

## 14. Real-Time Authentication

WebSocket connections must establish authenticated identity using the approved authentication mechanism.

The real-time layer must:

- Authenticate connection establishment.
- Authorize subscription to conversation channels.
- Prevent unauthorized event delivery.
- Handle session expiration and revocation.
- Revalidate authorization where required.
- Disconnect or invalidate sessions when security policy requires it.

## 15. Security Event Logging

Security-relevant events may include:

- Successful login.
- Failed login.
- Session creation.
- Session revocation.
- Password change.
- Password recovery.
- Email verification.
- Suspicious authentication activity.

Logs must not contain plaintext passwords, raw access tokens, refresh tokens, or other secrets.

## 16. Deferred Decisions

- Cookie sessions versus access/refresh token implementation.
- Token format.
- Access credential expiration.
- Refresh session expiration.
- Refresh token rotation.
- CSRF strategy.
- Password hashing algorithm and parameters.
- Email verification requirements.
- Password recovery workflow.
- Multi-factor authentication.
- Account lockout and abuse controls.
- Authorization role model.
- Real-time authentication handshake.

## 17. Related Documents

- `api-overview.md`
- `api-endpoints.md`
- `error-handling.md`
- `realtime-api.md`
- `docs/architecture/decisions/ADR-006-authentication-and-session-management.md`
- `docs/requirements/privacy-requirements.md`
- `docs/requirements/business-rules.md`

## 18. Document Governance

This document is a proposed authentication and authorization design.

Final implementation must follow the accepted authentication ADR and approved security requirements.