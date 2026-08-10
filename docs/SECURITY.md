# Security & Compliance Specification — Multi-Tenant Client & Project Management ERP SaaS

## 1. Threat Matrix & Defense Strategy

| Threat Vector | Severity | Prevention & Architectural Guard |
| :--- | :--- | :--- |
| **Cross-Tenant Data Leakage** | CRITICAL | Enforcement of `tenant_id` at database middleware layer; automated integration test suite verifying 403/404 on cross-tenant ID access. |
| **Privilege Escalation** | HIGH | RBAC permissions matrix validated on every controller/API route; token scope validation. |
| **Unauthenticated File Access** | HIGH | Files stored in private storage containers; access granted via short-lived signed URLs (15 min expiry). |
| **SQL Injection** | HIGH | Parameterized database access exclusively via ORM (Prisma/EF Core). |
| **Cross-Site Scripting (XSS)** | MEDIUM | React automatic output encoding; strict Content Security Policy (CSP) headers. |
| **Credential Theft & Tampering** | HIGH | Hashing via Argon2id / bcrypt; JWT signature validation; Refresh token rotation. |

---

## 2. Mandatory Tenant Isolation Test Protocol

Every API endpoint must satisfy automated test cases verifying that:
1. `User A (Tenant A)` accessing `/api/v1/projects/TENANT_B_PROJECT_ID` returns HTTP 403 Forbidden or 404 Not Found.
2. `User A (Tenant A)` creating a resource with a forged `tenant_id` payload has the forged field discarded and replaced with `Tenant A`.
3. Database queries without `tenant_id` context fail safely by default.

---

## 3. Storage Security Abstraction

- Files uploaded by clients or employees are scanned for malicious MIME extensions.
- Storage containers are non-public.
- Presigned access URLs are dynamically generated with signed HMAC keys and expire after 900 seconds.
