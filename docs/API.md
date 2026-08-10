# API Specification — Multi-Tenant Client & Project Management ERP SaaS

## 1. REST API Conventions & Global Standards

### Base URL Path
`/api/v1`

### Global Response Contract
Every API endpoint returns a standardized JSON structure.

#### Success Response (HTTP 200 / 201)
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully",
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 142
  }
}
```

#### Error Response (HTTP 400 / 401 / 403 / 404 / 422 / 500)
```json
{
  "success": false,
  "message": "Access forbidden: Cross-tenant data access violation",
  "errors": [
    {
      "field": "tenant_id",
      "message": "Authenticated user tenant [Tenant-A] does not match target resource tenant [Tenant-B]"
    }
  ]
}
```

---

## 2. Core Endpoint Catalogue

### 2.1 Authentication & Multi-Tenant Session Management
- `POST /api/v1/auth/login`: Authenticate user, return JWT access token, refresh token cookie, and user profile with role permissions.
- `POST /api/v1/auth/register`: Register new organization and initial Company Admin user.
- `POST /api/v1/auth/refresh`: Refresh JWT access token.
- `POST /api/v1/auth/logout`: Revoke session refresh tokens.
- `POST /api/v1/auth/demo-switch`: Switch active role/tenant in Demo Mode.

### 2.2 Client Management & Onboarding
- `GET /api/v1/clients`: List tenant clients with pagination, search, industry, and status filters.
- `POST /api/v1/clients`: Create new client lead/record.
- `GET /api/v1/clients/{id}`: Get client profile details with embedded project/invoice summaries.
- `PUT /api/v1/clients/{id}`: Update client information.
- `POST /api/v1/clients/{id}/onboarding`: Submit onboarding wizard details & documents.
- `POST /api/v1/clients/{id}/approve`: Admin review & approval to set client status to `ACTIVE`.

### 2.3 Project Management & Dashboard
- `GET /api/v1/projects`: List projects with status, client, and PM filter.
- `POST /api/v1/projects`: Create a project with billing model and budget allocation.
- `GET /api/v1/projects/{id}`: Get project details, budget consumption, milestone progress %, and health indicators.
- `PUT /api/v1/projects/{id}`: Update project parameters or status.

### 2.4 Tasks & Milestones
- `GET /api/v1/projects/{id}/tasks`: List project tasks.
- `POST /api/v1/projects/{id}/tasks`: Create task assigned to team member.
- `PATCH /api/v1/tasks/{id}/status`: Update task status (e.g. Kanban drop action).
- `GET /api/v1/projects/{id}/milestones`: List project milestones.
- `POST /api/v1/projects/{id}/milestones`: Create milestone with deliverables.

### 2.5 Invoices, GST Tax & Payments
- `GET /api/v1/invoices`: List invoices with status, date range, and client filter.
- `POST /api/v1/invoices`: Create invoice with line items, HSN/SAC codes, CGST/SGST/IGST/TDS logic.
- `GET /api/v1/invoices/{id}/pdf`: Download professional invoice PDF.
- `POST /api/v1/invoices/{id}/send`: Dispatch invoice to client via email/portal.
- `POST /api/v1/payments`: Record payment against invoice.

### 2.6 Document Management
- `GET /api/v1/documents`: List documents with category and access level filters.
- `POST /api/v1/documents/upload`: Upload file version to blob storage provider.
- `GET /api/v1/documents/{id}/download`: Generate short-lived signed download URL.

### 2.7 Reports & Summaries
- `GET /api/v1/reports/summary`: Aggregate ERP financial and operational metrics.
- `POST /api/v1/reports/projects/{id}/generate-monthly`: Auto-generate monthly project summary PDF.

### 2.8 Audit Logging
- `GET /api/v1/audit-logs`: Search and filter immutable tenant audit logs.
