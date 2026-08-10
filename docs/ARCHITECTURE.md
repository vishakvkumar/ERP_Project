# Multi-Tenant Client & Project Management ERP SaaS — Architecture Specification

## 1. Executive Architecture Overview

The Multi-Tenant Client & Project Management ERP SaaS platform is engineered to support B2B organizations managing complex client lifecycles:
`CLIENT ONBOARDING → CONTRACT → PROJECT PLANNING → TASK & MILESTONE EXECUTION → INVOICING (WITH GST/TAX) → PAYMENTS → AUDIT & REPORTING`.

### High-Level System Topology

```
                  ┌────────────────────────────────────────────────────────┐
                  │                 Client Applications                    │
                  │   Desktop / Web / Mobile Responsive (Next.js 14+)       │
                  └───────────────────────────┬────────────────────────────┘
                                              │ HTTPS / WSS
                                              ▼
                  ┌────────────────────────────────────────────────────────┐
                  │          API Gateway & Multi-Tenant Middleware         │
                  │  (Tenant Extraction, JWT Verification, Rate Limit)     │
                  └───────────────────────────┬────────────────────────────┘
                                              │ Context Aware Request
                                              ▼
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│                                   Core ERP Service Layer                                 │
├─────────────────┬───────────────────┬───────────────────┬───────────────┬────────────────┤
│ Auth & RBAC     │ Client & Onboard  │ Project & Tasks   │ Finance/Tax   │ Documents      │
│ Tenant Engine   │ Management        │ Milestones        │ Invoices/Pay  │ Storage Driver │
└────────┬────────┴─────────┬─────────┴─────────┬─────────┴───────┬───────┴────────┬───────┘
         │                  │                   │                 │                │
         ▼                  ▼                   ▼                 ▼                ▼
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│                                Data & Infrastructure Layer                               │
├───────────────────────────────────────────────────────┬──────────────────────────────────┤
│ PostgreSQL DB (Prisma ORM with Tenant Isolation)       │ Storage Abstraction (Azure/S3)   │
│ Redis Cache & Task Queue                              │ Immutable Audit Log Store        │
└───────────────────────────────────────────────────────┴──────────────────────────────────┘
```

---

## 2. Multi-Tenancy Architecture

### Strategy: Pooled Database with Discriminator (`tenant_id`) & Logical Isolation

1. **Discriminator Column**: Every tenant-owned database table includes an indexed `tenant_id` UUID column.
2. **Context Resolution**:
   - `tenant_id` is extracted exclusively from validated JWT claims or authenticated user sessions.
   - Client requests CANNOT override `tenant_id` via request body or URL parameters.
3. **Repository Enforcer**:
   - All database queries pass through a tenant-scoped query handler or middleware.
   - Any query attempting to query data without specifying the user's `tenant_id` throws a `TenantIsolationViolationException`.
4. **Super Admin Exemption**:
   - Platform Super Admins can bypass tenant scoping for platform monitoring, tenant management, and system-wide analytics.

---

## 3. Role-Based Access Control (RBAC) Matrix

| Role | Tenant Scope | Platform Admin | Client Mgt | Projects & Tasks | Finance & Invoices | Documents | Audit Logs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | Platform-wide | Full Access | View Only | View Only | View Only | View Only | Full Access |
| **Company Admin** | Single Tenant | None | Full Access | Full Access | Full Access | Full Access | View Tenant Logs |
| **Project Manager**| Single Tenant | None | Assigned Clients | Assigned Projects | View Financials | Project Documents | View Project Logs |
| **Employee** | Single Tenant | None | View Assigned | Assigned Tasks | None | View/Upload | None |
| **Client** | Single Tenant | None | Own Profile | Own Projects | Own Invoices | Client Visible | None |

---

## 4. Module Decomposition

### 4.1 Client & Onboarding Module
- **Client Lifecycle**: Lead → Onboarding → Pending Approval → Active → Suspended → Archived.
- **Onboarding Workflow**: Self-service portal invitation link, multi-step business verification, contact collection, document upload requirements, and Company Admin review/approval.

### 4.2 Project & Task Execution Module
- **Billing Models**: Fixed Price, Time & Material, Milestone-based, Monthly Retainer.
- **Task Hierarchy**: Project → Milestones → Tasks (Kanban / List views) → Work Logs & Comments.
- **Milestone Approvals**: Deliverables submission with explicit client-visibility flags.

### 4.3 Finance & Tax Engine (Indian GST & Global Tax Config)
- **Tax Layer**: Decoupled rules engine supporting:
  - CGST, SGST, IGST calculation based on place of supply (Intra-state vs Inter-state).
  - TDS deduction tracking.
  - GSTIN validation and HSN/SAC code mapping per line item.
- **Invoice Pipeline**: Draft → Pending Approval → Sent → Viewed → Partially Paid → Paid → Overdue.
- **PDF Generation**: Direct server-side or client-side PDF document generation.

### 4.4 Storage Abstraction Layer
- `IStorageProvider` interface defining `UploadFile()`, `GetSignedUrl()`, `DeleteFile()`, `ListVersions()`.
- Adaptable drivers: Local File Storage (dev), Azure Blob Storage (prod), AWS S3 (future).

---

## 5. Security & Compliance Architecture

- **Password Security**: Argon2id / bcrypt hashing with per-user salt.
- **Token Security**: Dual token architecture (Short-lived JWT Access Token 15 mins + HTTP-Only Refresh Token 7 days with rotation).
- **Cross-Tenant Guard**: Mandatory automated verification tests for every endpoint.
- **Audit Log Integrity**: Append-only log recording `actor_id`, `tenant_id`, `action`, `entity_type`, `entity_id`, `before_state`, `after_state`, `ip_address`, `timestamp`.
