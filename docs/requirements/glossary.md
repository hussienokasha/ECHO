# ECHO — Project Glossary

**Document Status:** Draft  
**Version:** 0.1  
**Product:** ECHO  
**Document Type:** Project Glossary

## 1. Introduction

This document defines the terminology used throughout the ECHO project.

Its purpose is to establish consistent definitions across product requirements, system architecture, API contracts, database design, implementation, and testing documentation.

## 2. Product and Domain Terms

| Term | Definition |
|---|---|
| ECHO | The social communication platform being developed. |
| User | An individual registered on the ECHO platform. |
| Visitor | An individual accessing public functionality without an authenticated account. |
| Profile | A collection of user information and preferences. |
| Interest | A category or topic selected by a user to represent personal interests. |
| Discovery | The process of finding and presenting eligible users. |
| Matching | Evaluating users according to approved discovery and matching criteria. |
| Shared Interest | An interest selected by two or more users. |
| Language Filter | An optional user-controlled filter that influences discovery. |
| Conversation | A communication context involving authorized participants. |
| Message | A unit of content exchanged within a conversation. |
| Participant | A user authorized to access a conversation. |

## 3. Presence and Communication Terms

| Term | Definition |
|---|---|
| Presence | Information representing a user's current connection or activity state. |
| Online | A presence state indicating that a user is currently connected according to platform rules. |
| Offline | A presence state indicating that a user is not currently connected. |
| Last Seen | Information representing the last recorded activity or connection time according to approved rules. |
| Typing Indicator | A real-time signal indicating that a participant is typing in a conversation. |
| Anonymous Presence | Presence behavior that limits the disclosure of a user's identity or activity according to approved rules. |
| Availability | Information representing a user's configured or effective availability state. |
| Real-Time Communication | Communication that delivers updates with minimal delay between connected clients and the server. |

## 4. Privacy and Security Terms

| Term | Definition |
|---|---|
| Authentication | The process of verifying a user's identity. |
| Authorization | The process of determining whether an authenticated user can perform an operation. |
| Access Control | Rules and mechanisms that restrict access to protected resources. |
| Privacy Setting | A user-configurable preference controlling the visibility or handling of personal information. |
| Personal Data | Information relating to an identified or identifiable individual. |
| Sensitive Data | Information requiring additional protection because of its sensitivity or applicable obligations. |
| Data Minimization | Limiting collected and processed information to what is necessary for approved purposes. |
| Data Retention | Keeping data for a defined period or purpose. |
| Data Deletion | Removing data according to approved lifecycle and legal requirements. |
| Blocking | An approved restriction that limits interactions between users. |
| Least Privilege | Granting only the minimum permissions required to perform an operation. |

## 5. Architecture and Technical Terms

| Term | Definition |
|---|---|
| Frontend | The client-side application through which users interact with ECHO. |
| Backend | The server-side application responsible for business logic, data access, and API operations. |
| API | An interface that enables communication between software components. |
| REST API | An HTTP-based API following REST architectural principles. |
| WebSocket | A protocol providing persistent bidirectional communication between client and server. |
| Endpoint | A specific API address and operation exposed by the backend. |
| Middleware | A component that processes requests or responses within an application pipeline. |
| Modular Monolith | An application deployed as one unit but internally organized into clearly separated modules. |
| Domain | A business area with related concepts, rules, and responsibilities. |
| Module | A cohesive unit of application functionality with defined responsibilities. |
| Database | A persistent system for storing and retrieving application data. |
| Schema | The structural definition of stored data. |
| Migration | A controlled change to database structure or data. |
| Cache | A temporary storage layer used to improve data retrieval performance. |

## 6. Requirements and Quality Terms

| Term | Definition |
|---|---|
| Functional Requirement | A statement describing a capability or behavior the system must provide. |
| Non-Functional Requirement | A requirement describing a quality attribute or system constraint. |
| Business Rule | A rule governing business behavior and decisions. |
| Acceptance Criterion | A condition that must be satisfied for a requirement to be accepted. |
| Traceability | The ability to link requirements to design, implementation, and verification artifacts. |
| Baseline | An approved and controlled set of project requirements or documentation. |
| MVP | Minimum Viable Product: the smallest approved product scope that delivers the intended core value. |
| NFR | Abbreviation for Non-Functional Requirement. |
| RTM | Requirements Traceability Matrix. |
| ADR | Architecture Decision Record documenting an important architectural decision. |
| Milestone | A significant project progress point associated with defined outcomes. |
| Technical Debt | Future maintenance or improvement work resulting from implementation trade-offs. |

## 7. Data and Operations Terms

| Term | Definition |
|---|---|
| Data Lifecycle | The stages data passes through from creation to final disposal. |
| Data Integrity | The accuracy, consistency, and reliability of data. |
| Backup | A copy of data maintained for recovery purposes. |
| Recovery | Restoring data or services following a failure or loss. |
| RPO | Recovery Point Objective: the maximum acceptable amount of data loss measured in time. |
| RTO | Recovery Time Objective: the target time for restoring a service after disruption. |
| Logging | Recording application and system events for troubleshooting and monitoring. |
| Monitoring | Observing system health and behavior over time. |
| Observability | The ability to understand internal system behavior through available telemetry. |
| CI/CD | Continuous Integration and Continuous Delivery or Deployment. |
| Deployment | Making an application version available in a target environment. |
| Rollback | Returning an application or deployment to a previous working version. |

## 8. Naming and Terminology Conventions

- Technical terms shall remain consistent across all project documentation.
- Abbreviations shall be defined when first introduced.
- Requirement identifiers shall use stable and unique naming conventions.
- Domain terminology shall be preferred over implementation-specific terminology in business requirements.
- The same domain concept shall not have conflicting definitions across documents.
- New domain terms shall be added to this glossary when introduced.

## 9. Governance

This glossary is a shared reference for the entire ECHO project.

Any significant change to domain terminology shall be reflected in this document and relevant project documentation.

This document is part of the ECHO Requirements Baseline.