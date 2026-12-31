# ECHO — Deployment Diagram

**Document Status:** Draft  
**Version:** 0.1  
**Architecture Level:** Deployment  
**Diagram Source:** `docs/architecture/diagrams/deployment-diagram.drawio`  
**Diagram Tool:** draw.io (diagrams.net)

---

## 1. Purpose

This document describes the proposed deployment structure of the ECHO application.

It identifies the main runtime environments, deployment nodes, application artifacts, and communication paths.

The deployment design is preliminary. No hosting provider, cloud platform, or production infrastructure has been formally selected.

## 2. Deployment Scope

The deployment architecture covers:

- Angular Web Client.
- Node.js Backend API.
- Real-Time Communication.
- Database.
- External infrastructure services.
- Development, testing, staging, and production environments.

The deployment model should support secure communication, operational reliability, maintainability, and future growth.

## 3. Deployment Environments

The following environments are proposed:

### 3.1 Development

Purpose:

- Local development.
- Feature implementation.
- Debugging.
- Developer testing.

Expected characteristics:

- Local Angular development server.
- Local Node.js API server.
- Development database or isolated development database.
- Development environment variables.
- Non-production test accounts and data.

### 3.2 Testing

Purpose:

- Automated testing.
- Integration testing.
- API verification.
- Regression testing.

Expected characteristics:

- Isolated test configuration.
- Dedicated test database or disposable database instances.
- Automated test execution.
- No dependency on production user data.

### 3.3 Staging

Purpose:

- Validate release candidates.
- Test deployment procedures.
- Perform end-to-end verification.
- Verify production-like configuration.

Expected characteristics:

- Production-like architecture.
- Separate credentials and data.
- Controlled access.
- Deployment verification before production release.

### 3.4 Production

Purpose:

- Serve real ECHO users.
- Store production application data.
- Provide reliable communication services.

Expected characteristics:

- Secure configuration.
- Production database.
- Monitoring and logging.
- Backup and recovery mechanisms.
- Restricted administrative access.
- Operational health checks.

The exact environment strategy remains subject to infrastructure decisions.

## 4. Runtime Components

### 4.1 User Device

The user accesses ECHO through a supported web browser.

Responsibilities:

- Render the Angular application.
- Manage client-side application state.
- Send HTTPS requests to the Backend API.
- Establish real-time connections when required.

### 4.2 Web Client Hosting

The Angular application is built into static assets.

Expected artifacts:

- HTML.
- JavaScript bundles.
- CSS.
- Static assets.

These artifacts may be served through a web server, hosting platform, or CDN.

The hosting provider and delivery strategy remain undecided.

### 4.3 Backend Application Runtime

The Node.js Backend API hosts the application backend.

Responsibilities:

- Expose REST API endpoints.
- Execute application workflows.
- Enforce authentication and authorization.
- Apply business rules.
- Coordinate database operations.
- Coordinate real-time communication.

The initial deployment may use a single backend application process.

### 4.4 Real-Time Communication Runtime

Real-time communication is required for features such as:

- Message delivery.
- Presence updates.
- Typing indicators.
- Connection lifecycle events.

The real-time functionality may initially run inside the Backend API process.

A separate runtime or service should only be introduced if justified by scalability or operational requirements.

### 4.5 Database Runtime

The database stores persistent application data.

Potential data areas include:

- User accounts.
- User profiles.
- Interests.
- Conversations.
- Messages.
- Privacy settings.
- Presence-related persistent information where required.

The database technology, hosting model, and final schema remain undecided.

### 4.6 External Services

Potential external dependencies include:

- Email delivery provider.
- Media or file storage.
- Monitoring and error tracking.
- CDN.
- Other approved third-party services.

Their inclusion depends on product requirements and approved architecture decisions.

## 5. Communication Paths

The expected communication paths are:

| Source | Destination | Communication |
|---|---|---|
| Browser | Web Client Hosting | HTTPS |
| Angular Client | Backend API | HTTPS / REST |
| Angular Client | Real-Time Component | Secure WebSocket |
| Backend API | Database | Database-specific protocol |
| Backend API | External Services | HTTPS or provider-specific protocol |
| Monitoring | Application Runtime | Provider-specific telemetry |

All production network communication must use appropriate secure transport.

The exact ports, protocols, network topology, and access policies will be defined in the infrastructure design.

## 6. Security Boundaries

The deployment architecture should enforce the following principles:

- Public access should be limited to required application entry points.
- Database access must not be exposed directly to end users.
- Backend-to-database communication must use protected credentials and network controls.
- Secrets must be managed outside source control.
- Production and non-production environments must be isolated.
- Administrative access must be restricted.
- HTTPS must be used for public application traffic.
- Real-time connections must enforce authentication and authorization.
- Logs must not expose passwords, tokens, or sensitive personal information.

## 7. Deployment and Release Flow

The proposed release flow is:

1. Developer changes are committed to the repository.
2. Automated checks are executed.
3. The application is built.
4. Automated tests are executed.
5. Build artifacts are prepared.
6. The application is deployed to staging.
7. Staging verification is performed.
8. An approved release is deployed to production.
9. Application health and operational metrics are monitored.

The CI/CD platform and deployment automation strategy remain undecided.

## 8. Configuration and Secrets

Each environment must have its own configuration.

Configuration may include:

- Runtime environment.
- Application port.
- Database connection settings.
- Authentication configuration.
- External service credentials.
- Logging settings.
- CORS configuration.

Sensitive values must not be committed to Git.

The production secrets management mechanism remains an open infrastructure decision.

## 9. Reliability and Operations

The production deployment should eventually support:

- Health checks.
- Structured logging.
- Error monitoring.
- Database backups.
- Recovery procedures.
- Deployment rollback.
- Resource monitoring.
- Controlled application restarts.

Availability targets, backup schedules, RPO, and RTO have not yet been approved.

## 10. Scalability Considerations

The initial deployment should avoid unnecessary infrastructure complexity.

Potential future improvements include:

- Multiple Backend API instances.
- Load balancing.
- Dedicated real-time infrastructure.
- Database optimization and scaling.
- Caching infrastructure.
- CDN-based static asset delivery.
- Background job processing.

These are future options, not requirements for the initial deployment.

## 11. Diagram Reference

The deployment diagram will be maintained separately:

`docs/architecture/diagrams/deployment-diagram.drawio`

The diagram should illustrate:

- User device and browser.
- Web Client hosting node.
- Backend API runtime.
- Real-time communication responsibility.
- Database node.
- External services.
- Network boundaries and communication paths.

The native `.drawio` file is the source of truth. SVG or PNG exports may be generated for documentation purposes.

## 12. Open Deployment Decisions

The following decisions remain pending:

- Hosting provider and deployment platform.
- Containerization strategy.
- Web Client hosting approach.
- Backend runtime hosting approach.
- Database hosting and technology.
- Reverse proxy and load balancing.
- CI/CD platform.
- Secrets management.
- Monitoring and logging providers.
- Backup and disaster recovery strategy.
- Production availability targets.
- Domain, DNS, and TLS management.

These decisions should be evaluated before production deployment.

## 13. Related Documents

- `docs/architecture/architecture-overview.md`
- `docs/architecture/system-context.md`
- `docs/architecture/container-diagram.md`
- `docs/architecture/component-diagram.md`
- `docs/architecture/decisions/`
- `docs/requirements/non-functional-requirements.md`
- `docs/requirements/privacy-requirements.md`
- `docs/requirements/data-lifecycle-requirements.md`

---

**Document Status:** Draft — Pending Architecture Review  
**Approval:** Not yet approved