# Product Requirements Document (PRD) — Multi-Tenant Client & Project Management ERP SaaS

## 1. Executive Summary
The platform is an enterprise-grade ERP SaaS designed to streamline end-to-end client lifecycle operations, project management, financial invoicing (with Indian GST support), document management, audit logging, and reporting for IT agencies, consulting firms, and enterprise service providers.

---

## 2. Target Persona & User Journeys

### 2.1 Super Admin (Platform Owner)
- Monitors global tenant statistics, manages company subscriptions, configures global taxation & system defaults, views audit trails across all organizations.

### 2.2 Company Admin (Organization Executive)
- Configures organization profile, invites and manages employees/PMs, manages client portfolios, approves onboarding applications, views financial KPIs, configures custom onboarding document rules, issues invoices, records payments, and exports reports.

### 2.3 Project Manager (Execution Lead)
- Manages assigned projects, breaks down deliverables into milestones and tasks, runs Kanban boards, monitors team allocation, logs progress, communicates with client contacts, uploads project specs.

### 2.4 Employee / Team Member (Contributor)
- Views daily tasks, updates status (To Do → In Progress → Blocked → Review → Completed), records actual hours worked, uploads deliverable files, posts comments.

### 2.5 Client User (External Portal Contact)
- Completes self-onboarding process, tracks project milestone progress percentage, approves milestone deliverables, reviews and downloads invoices, tracks payment history, accesses shared project documents.

---

## 3. Core Functional Requirements

### FR-1: Multi-Tenancy & Tenant Switching
- Every request must be strictly isolated per tenant.
- Support instant role & tenant preview switching in Development & Demo Mode.

### FR-2: Client Lifecycle & Onboarding Stepper
- Client status workflow: Lead → Onboarding → Pending Approval → Active → Suspended → Archived.
- 5-step onboarding wizard:
  1. Company Info (Legal Name, GSTIN, Tax ID, Website)
  2. Contact Details (Primary, Financial, Technical)
  3. Billing Address & Currency Preference
  4. Document Upload (Registration Cert, Tax Certificate, Non-Disclosure Agreement)
  5. Verification & Final Admin Approval

### FR-3: Project Management & Billing Models
- Support 4 billing models: Fixed Price, Time & Material, Milestone-based, Retainer.
- Project status tracking: Planning, Active, At Risk, Delayed, Completed, On Hold.
- Real-time budget consumption calculations (Budget spent vs remaining).

### FR-4: Task Management & Kanban Board
- Interactive drag-and-drop or column-based Kanban board.
- Dual view: Kanban & Data Table List view with multi-column filtering.
- Priority levels: Low, Medium, High, Critical.

### FR-5: Milestone Management & Deliverables
- Milestone deliverables checklist.
- Client-visibility toggles per milestone.

### FR-6: Finance Engine & PDF Invoice Generation
- Tax support: CGST (9%), SGST (9%), IGST (18%), TDS (10%), HSN/SAC codes.
- Professional Invoice PDF generation with print/download functionality.
- Payment recording (Manual entry & payment gateway hooks for Razorpay/Stripe).

### FR-7: Centralized Document Management
- Support version control (`v1.0`, `v2.0`, `v3.0`).
- Access control tags: `Internal`, `Client Visible`, `Admin Only`.
- Document previews and secure download URLs.

### FR-8: Executive Reporting & Monthly Automated Project Summaries
- Financial summary, Project health summary, Task completion velocity, Client onboarding metrics.
- One-click PDF generation for monthly project health reports sent to clients.

### FR-9: Immutable Audit Logging & Activity Stream
- Detailed audit logs capturing every mutation (Create, Update, Delete, Status change, Permission change).

---

## 4. Non-Functional Requirements (NFRs)

- **Performance**: Page load < 1.2s; API response time < 200ms.
- **Security**: OWASP Top 10 mitigation, mandatory CSRF token verification, strict SQL injection prevention.
- **Availability**: High availability multi-tenant design ready for deployment on Vercel / Azure / AWS.
