# Database Schema Specification — Multi-Tenant Client & Project Management ERP SaaS

## 1. Relational Schema & Entity Relationship Overview

The database design strictly adheres to Third Normal Form (3NF) and enforces multi-tenancy logical isolation via mandatory `tenant_id` foreign keys and composite indexes on `(tenant_id, id)`.

```
                    ┌────────────────────────┐
                    │        tenants         │
                    └───────────┬────────────┘
                                │ 1:N
        ┌───────────────────────┼───────────────────────┐
        ▼                       ▼                       ▼
┌───────────────┐       ┌───────────────┐       ┌───────────────┐
│     users     │       │    clients    │       │ tax_configs   │
└───────┬───────┘       └───────┬───────┘       └───────────────┘
        │ 1:N                   │ 1:N
        ▼                       ▼
┌───────────────┐       ┌───────────────┐       ┌───────────────┐
│ project_members       │   projects    ├──────►│   invoices    │
└───────────────┘       └───────┬───────┘ 1:N   └───────┬───────┘
                                │ 1:N                   │ 1:N
                        ┌───────┴───────┐       ┌───────┴───────┐
                        ▼               ▼       ▼               ▼
                ┌───────────────┐ ┌───────────┐ ┌───────────────┐
                │  milestones   │ │   tasks   │ │ invoice_items │
                └───────────────┘ └───────────┘ └───────────────┘
```

---

## 2. Table Schemas & Constraints

### 2.1 `tenants`
- `id`: UUID (Primary Key)
- `name`: VARCHAR(255) NOT NULL
- `slug`: VARCHAR(100) UNIQUE NOT NULL
- `logo_url`: TEXT NULL
- `status`: VARCHAR(50) DEFAULT 'active' (active, suspended, trial, cancelled)
- `subscription_plan`: VARCHAR(50) DEFAULT 'enterprise'
- `max_users`: INT DEFAULT 50
- `created_at`: TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
- `updated_at`: TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP

### 2.2 `users`
- `id`: UUID (Primary Key)
- `tenant_id`: UUID NULL (NULL for global Super Admins; mandatory for tenant users)
- `email`: VARCHAR(255) NOT NULL
- `password_hash`: VARCHAR(255) NOT NULL
- `full_name`: VARCHAR(255) NOT NULL
- `avatar_url`: TEXT NULL
- `role`: VARCHAR(50) NOT NULL (super_admin, company_admin, project_manager, employee, client)
- `client_id`: UUID NULL (Foreign key to `clients` if role == 'client')
- `is_active`: BOOLEAN DEFAULT true
- `created_at`: TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP

### 2.3 `clients`
- `id`: UUID (Primary Key)
- `tenant_id`: UUID NOT NULL (Foreign key to `tenants`)
- `company_name`: VARCHAR(255) NOT NULL
- `legal_name`: VARCHAR(255) NULL
- `industry`: VARCHAR(100) NULL
- `website`: VARCHAR(255) NULL
- `email`: VARCHAR(255) NOT NULL
- `phone`: VARCHAR(50) NULL
- `address`: TEXT NULL
- `country`: VARCHAR(100) DEFAULT 'India'
- `state`: VARCHAR(100) NULL
- `city`: VARCHAR(100) NULL
- `postal_code`: VARCHAR(20) NULL
- `tax_id`: VARCHAR(100) NULL
- `gstin`: VARCHAR(20) NULL
- `status`: VARCHAR(50) DEFAULT 'onboarding' (lead, onboarding, pending_approval, active, suspended, inactive, archived)
- `created_at`: TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
- `updated_at`: TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP

### 2.4 `projects`
- `id`: UUID (Primary Key)
- `tenant_id`: UUID NOT NULL
- `client_id`: UUID NOT NULL (Foreign key to `clients`)
- `name`: VARCHAR(255) NOT NULL
- `description`: TEXT NULL
- `billing_model`: VARCHAR(50) NOT NULL (fixed_price, time_and_material, milestone, retainer)
- `budget`: DECIMAL(15,2) DEFAULT 0.00
- `spent`: DECIMAL(15,2) DEFAULT 0.00
- `currency`: VARCHAR(10) DEFAULT 'INR'
- `priority`: VARCHAR(20) DEFAULT 'medium' (low, medium, high, critical)
- `status`: VARCHAR(50) DEFAULT 'planning' (draft, planning, onboarding, in_progress, on_hold, at_risk, completed, closed, cancelled)
- `start_date`: DATE NULL
- `expected_end_date`: DATE NULL
- `actual_end_date`: DATE NULL
- `project_manager_id`: UUID NULL (Foreign key to `users`)
- `created_at`: TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP

### 2.5 `tasks`
- `id`: UUID (Primary Key)
- `tenant_id`: UUID NOT NULL
- `project_id`: UUID NOT NULL (Foreign key to `projects`)
- `milestone_id`: UUID NULL (Foreign key to `milestones`)
- `title`: VARCHAR(255) NOT NULL
- `description`: TEXT NULL
- `assignee_id`: UUID NULL (Foreign key to `users`)
- `priority`: VARCHAR(20) DEFAULT 'medium'
- `status`: VARCHAR(50) DEFAULT 'todo' (todo, in_progress, blocked, review, completed, cancelled)
- `due_date`: DATE NULL
- `estimated_hours`: DECIMAL(8,2) DEFAULT 0.00
- `actual_hours`: DECIMAL(8,2) DEFAULT 0.00
- `created_at`: TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP

### 2.6 `milestones`
- `id`: UUID (Primary Key)
- `tenant_id`: UUID NOT NULL
- `project_id`: UUID NOT NULL
- `title`: VARCHAR(255) NOT NULL
- `description`: TEXT NULL
- `due_date`: DATE NULL
- `status`: VARCHAR(50) DEFAULT 'upcoming' (upcoming, in_progress, completed, delayed)
- `completion_percentage`: INT DEFAULT 0
- `is_client_visible`: BOOLEAN DEFAULT true
- `deliverables`: TEXT NULL

### 2.7 `invoices` & `invoice_items`
- `invoices`: `id`, `tenant_id`, `client_id`, `project_id`, `invoice_number`, `invoice_date`, `due_date`, `subtotal`, `discount`, `cgst_amount`, `sgst_amount`, `igst_amount`, `tds_amount`, `total_amount`, `status` (draft, pending_approval, sent, viewed, partially_paid, paid, overdue, cancelled), `notes`, `terms`.
- `invoice_items`: `id`, `invoice_id`, `description`, `hsn_sac`, `quantity`, `unit_price`, `tax_rate`, `amount`.

### 2.8 `payments`
- `id`, `tenant_id`, `invoice_id`, `client_id`, `amount`, `payment_date`, `payment_method` (bank_transfer, razorpay, stripe, check, cash), `transaction_ref`, `status` (pending, processing, successful, failed, refunded), `notes`.

### 2.9 `documents` & `document_versions`
- `documents`: `id`, `tenant_id`, `client_id`, `project_id`, `name`, `category`, `access_level` (internal, client_visible, admin_only), `current_version`, `status`.
- `document_versions`: `id`, `document_id`, `version_number`, `file_name`, `file_size`, `file_type`, `storage_path`, `uploaded_by`, `uploaded_at`.

### 2.10 `audit_logs`
- `id`: UUID (Primary Key)
- `tenant_id`: UUID NOT NULL
- `actor_id`: UUID NOT NULL
- `actor_email`: VARCHAR(255) NOT NULL
- `action`: VARCHAR(100) NOT NULL
- `entity`: VARCHAR(100) NOT NULL
- `entity_id`: VARCHAR(255) NOT NULL
- `previous_value`: JSONB NULL
- `new_value`: JSONB NULL
- `ip_address`: VARCHAR(45) NULL
- `timestamp`: TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP

---

## 3. Database Indexes Strategy
- `CREATE INDEX idx_clients_tenant ON clients(tenant_id, status);`
- `CREATE INDEX idx_projects_tenant ON projects(tenant_id, client_id, status);`
- `CREATE INDEX idx_tasks_tenant_project ON tasks(tenant_id, project_id, status);`
- `CREATE INDEX idx_invoices_tenant_client ON invoices(tenant_id, client_id, status);`
- `CREATE INDEX idx_audit_logs_tenant_timestamp ON audit_logs(tenant_id, timestamp DESC);`
