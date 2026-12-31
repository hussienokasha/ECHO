# ECHO — Deployment Diagram

**Document Status:** Draft — Pending Architecture Review  
**Version:** 0.2  
**Architecture Level:** Deployment  
**Diagram Source:** `docs/architecture/diagrams/deployment-diagram.drawio`  
**Diagram Tool:** draw.io (diagrams.net)

---

## 1. Purpose

This document describes the deployment structure of the ECHO application. It identifies the main runtime environments, deployment nodes, application artifacts, trust boundaries, and communication paths.

The diagram represents a production-like topology. It is a logical deployment view, not a selection of a hosting provider, cloud platform, or final production infrastructure.

## 2. Deployment Scope

The deployment architecture covers:

- Angular Web Client and its static build artifacts.
- Node.js Backend Application Runtime.
- REST API and Socket.IO real-time communication.
- PostgreSQL database accessed through Prisma ORM.
- Object Storage for binary files and media.
- Potential external services such as email delivery and monitoring.
- Development, testing, staging, and production environments.

## 3. Deployment Environments

The following environments are required at the logical level. Their exact hosting and provisioning model remains open.

### 3.1 Development

Purpose:
- Local development, feature implementation, and debugging.
- Developer testing and integration during implementation.

Expected characteristics:
- Local Angular development server.
- Local Node.js API server.
- Development PostgreSQL database or isolated development database.
- Development Object Storage configuration where required.
- Environment-specific, non-production configuration and test data.

### 3.2 Testing

Purpose:
- Automated testing, integration testing, API verification, and regression testing.

Expected characteristics:
- Isolated test configuration.
- Dedicated or disposable PostgreSQL test database.
- Isolated Object Storage test bucket or equivalent test configuration when required.
- Automated test execution.
- No dependency on production user data.

### 3.3 Staging

Purpose:
- Validate release candidates and deployment procedures.
- Perform end-to-end verification using production-like configuration.

Expected characteristics:
- Production-like logical architecture.
- Separate credentials, database, storage configuration, and data.
- Controlled access and deployment verification before production release.

### 3.4 Production

Purpose:
- Serve real ECHO users and store production application data and media.

Expected characteristics:
- Secure environment-specific configuration.
- PostgreSQL database and Object Storage resources.
- Monitoring, structured logging, and health checks.
- Backup and recovery mechanisms.
- Restricted administrative and infrastructure access.

Production availability targets, backup schedules, RPO, and RTO have not yet been approved.

## 4. Runtime Components

### 4.1 User Device and Browser

The user accesses ECHO through a supported web browser.

Responsibilities:
- Render the Angular application.
- Manage client-side application state.
- Send HTTPS requests to the Backend API.
- Establish an authenticated Socket.IO connection over secure WebSocket (WSS) when required.

The browser must not connect directly to PostgreSQL or private infrastructure services.

### 4.2 Web Client Hosting

The Angular application is built into static artifacts, including HTML, JavaScript bundles, CSS, and static assets.

These artifacts may be served by a web server, hosting platform, or CDN. The hosting provider and delivery strategy remain undecided.

### 4.3 Backend Application Runtime

The backend is a Node.js 24 application implemented with TypeScript and Express 5. It follows the approved Modular Monolith architecture and is initially deployed as a single backend application process.

Responsibilities:
- Expose REST API endpoints under `/api/v1`.
- Execute application workflows and enforce business rules.
- Enforce authentication and authorization.
- Coordinate PostgreSQL operations through Prisma ORM.
- Coordinate Object Storage operations through the storage adapter.
- Host and coordinate real-time communication.

The hosting platform, process manager, and containerization strategy remain undecided.

### 4.4 Real-Time Communication Runtime

Socket.IO provides real-time capabilities such as message delivery, presence updates, typing indicators, and connection lifecycle events.

Socket.IO initially runs inside the Backend Application Runtime; it is not a separate deployment service in the initial architecture. A separate runtime or additional backend instances may be considered later if justified by operational or scalability requirements.

### 4.5 PostgreSQL Database Runtime

PostgreSQL is the approved relational database technology (ADR-003). Prisma is the approved ORM/data-access technology (ADR-008). The Backend Application Runtime accesses PostgreSQL through Prisma ORM using a protected database connection.

Persistent data includes, as applicable:
- User accounts and profiles.
- Interests and discovery-related data.
- Conversations and messages.
- Privacy settings and other application records.
- Persistent presence-related information where required by the data model.

The database hosting model, provider, network topology, and final schema remain undecided. PostgreSQL must not be directly exposed to end-user browsers.

### 4.6 Object Storage

Object Storage is the approved approach for binary files and media (ADR-009). The backend accesses it through an Object Storage adapter and the provider's storage API, normally over HTTPS.

PostgreSQL stores the associated application metadata; binary file contents are stored in Object Storage. The specific provider, bucket/container organization, and access configuration remain undecided. Object Storage credentials and access must be protected, and browser access must follow the approved application authorization and file-access design.

### 4.7 Other External Services

Potential external dependencies include:
- Email delivery provider.
- Monitoring and error-tracking provider.
- CDN or static asset delivery service.

These integrations are optional or provider-dependent and must be introduced only when supported by product requirements and approved design decisions. Their providers remain undecided.

## 5. Communication Paths

| Source | Destination | Communication |
|---|---|---|
| Browser | Web Client Hosting | HTTPS |
| Angular Client | Backend REST API | HTTPS / REST (`/api/v1`) |
| Angular Client | Backend Socket.IO endpoint | Socket.IO over secure WebSocket (WSS); transport negotiation may begin with HTTPS as configured |
| Backend Application Runtime | PostgreSQL Database | PostgreSQL protocol through Prisma ORM; protected credentials and network controls |
| Backend Application Runtime | Object Storage | HTTPS / Object Storage API through the storage adapter |
| Backend Application Runtime | Email Provider (if enabled) | HTTPS or provider-specific secure protocol |
| Monitoring Provider (if enabled) | Backend / infrastructure telemetry endpoint | Provider-specific secure telemetry path |

All production network communication must use appropriate secure transport. Exact ports, network topology, firewall rules, and access policies will be defined during infrastructure design.

## 6. Security Boundaries

The deployment architecture must enforce these principles:

- Public access is limited to required application entry points.
- PostgreSQL and private infrastructure services are not exposed directly to end users.
- Backend-to-PostgreSQL communication uses protected credentials and network controls.
- Backend-to-Object-Storage access uses protected credentials and provider-supported access controls.
- Secrets are managed outside source control and are not committed to Git.
- Production and non-production environments use separate configuration and credentials; data and infrastructure resources must be isolated appropriately.
- HTTPS is used for public application traffic, and WSS is used for secure real-time communication.
- Real-time connections enforce authentication and authorization.
- Logs must not expose passwords, access tokens, refresh tokens, or sensitive personal information.
- Administrative and operational access is restricted.

## 7. Deployment and Release Flow

The proposed release flow is:

1. Developer changes are committed to the repository.
2. Automated checks are executed.
3. The application is built.
4. Automated tests are executed.
5. Build artifacts are prepared.
6. The release candidate is deployed to staging.
7. Staging verification is performed.
8. An approved release is deployed to production.
9. Application health and operational metrics are monitored.

The CI/CD platform and deployment automation strategy remain undecided.

## 8. Configuration and Secrets

Each environment must have its own configuration. Configuration may include:
- Runtime environment and application port.
- PostgreSQL connection settings.
- Authentication and cookie configuration.
- Object Storage endpoint/bucket settings and credentials.
- External service credentials, where applicable.
- Logging, monitoring, and CORS settings.

Sensitive values must not be committed to Git. The production secrets-management mechanism remains an open infrastructure decision.

## 9. Reliability and Operations

The production deployment should support:
- Health checks.
- Structured logging and error monitoring.
- PostgreSQL backups and documented recovery procedures.
- Object Storage durability and recovery considerations.
- Deployment rollback and controlled application restarts.
- Resource and operational monitoring.

Availability targets, backup schedules, RPO, and RTO have not yet been approved.

## 10. Scalability Considerations

The initial deployment should avoid unnecessary infrastructure complexity. Potential future improvements include:
- Multiple Backend API instances and load balancing.
- Dedicated real-time infrastructure if operationally justified.
- PostgreSQL optimization and scaling.
- Caching infrastructure, including Redis if later justified under ADR-010.
- CDN-based static asset delivery.
- Background job processing.

These are future options, not requirements for the initial deployment. Any multi-instance Socket.IO deployment will require an explicitly designed coordination and scaling approach.

## 11. Diagram Reference

The deployment diagram is maintained at:

`docs/architecture/diagrams/deployment-diagram.drawio`

The diagram illustrates the user device and browser, Angular static hosting, Backend Application Runtime, REST and Socket.IO responsibilities, PostgreSQL, Object Storage, external integrations, trust boundaries, and logical environment separation.

The native `.drawio` file is the editable source of truth. SVG or PNG exports may be generated for documentation purposes.

## 12. Open Deployment Decisions

The following decisions remain pending:
- Hosting provider, cloud platform, and deployment platform.
- Containerization strategy.
- Web Client hosting and static asset delivery approach.
- Backend runtime hosting approach and process management.
- PostgreSQL hosting model and provider.
- Object Storage provider and deployment/access configuration.
- Reverse proxy, ingress, and load-balancing strategy.
- CI/CD platform and release automation.
- Secrets-management mechanism.
- Monitoring, logging, and error-tracking providers.
- Backup and disaster-recovery strategy, including RPO and RTO.
- Production availability targets.
- Domain, DNS, and TLS certificate management.

PostgreSQL and Prisma are approved technology choices; they are not open technology-selection decisions. Object Storage is also approved; only its provider and deployment details remain open.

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
**Approval:** Pending final diagram/document consistency review
