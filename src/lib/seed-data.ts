import { 
  Tenant, User, Client, Project, Task, Milestone, Invoice, Payment, DocumentRecord, AuditLog, ProjectComment, ERPNotification 
} from '../types';

export const INITIAL_TENANTS: Tenant[] = [
  {
    id: 'tenant-demo',
    name: 'Demo Technology Solutions',
    slug: 'demo-tech',
    logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80',
    status: 'active',
    subscriptionPlan: 'enterprise',
    maxUsers: 50,
    gstin: '27AAACD1234E1Z5',
    stateCode: '27', // Maharashtra
    createdAt: '2026-01-15T09:00:00Z',
  },
  {
    id: 'tenant-apex',
    name: 'Apex Enterprise Systems',
    slug: 'apex-systems',
    logoUrl: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=100&auto=format&fit=crop&q=80',
    status: 'active',
    subscriptionPlan: 'professional',
    maxUsers: 25,
    gstin: '29BBBCE5678F2Z1',
    stateCode: '29', // Karnataka
    createdAt: '2026-02-01T10:00:00Z',
  }
];

export const INITIAL_USERS: User[] = [
  // Platform Super Admin
  {
    id: 'user-superadmin',
    tenantId: undefined, // Platform wide
    email: 'superadmin@saasplatform.com',
    fullName: 'Alexander Vance',
    role: 'super_admin',
    isActive: true,
    designation: 'Global SaaS Administrator'
  },
  // Tenant 1 Users (Demo Technology Solutions)
  {
    id: 'user-admin-demo',
    tenantId: 'tenant-demo',
    email: 'admin@demo.com',
    fullName: 'Sophia Sterling',
    role: 'company_admin',
    isActive: true,
    designation: 'Chief Operating Officer'
  },
  {
    id: 'user-pm-demo',
    tenantId: 'tenant-demo',
    email: 'pm@demo.com',
    fullName: 'Marcus Brody',
    role: 'project_manager',
    isActive: true,
    designation: 'Senior Technical PM'
  },
  {
    id: 'user-emp-demo',
    tenantId: 'tenant-demo',
    email: 'employee@demo.com',
    fullName: 'Elena Rostova',
    role: 'employee',
    isActive: true,
    designation: 'Senior Full Stack Engineer'
  },
  {
    id: 'user-client-demo',
    tenantId: 'tenant-demo',
    email: 'client@demo.com',
    fullName: 'David Harrison',
    role: 'client',
    clientId: 'client-abc-corp',
    isActive: true,
    designation: 'VP of Technology, ABC Corp'
  },
  // Tenant 2 Users (Apex Enterprise Systems)
  {
    id: 'user-admin-apex',
    tenantId: 'tenant-apex',
    email: 'admin@apex.com',
    fullName: 'Rajesh Sharma',
    role: 'company_admin',
    isActive: true,
    designation: 'Managing Director'
  },
  {
    id: 'user-pm-apex',
    tenantId: 'tenant-apex',
    email: 'pm@apex.com',
    fullName: 'Priya Nair',
    role: 'project_manager',
    isActive: true,
    designation: 'Project Director'
  }
];

export const INITIAL_CLIENTS: Client[] = [
  // Tenant 1 Clients
  {
    id: 'client-abc-corp',
    tenantId: 'tenant-demo',
    companyName: 'ABC Corporation',
    legalName: 'ABC Corporation Private Limited',
    industry: 'Financial Services',
    website: 'https://abccorp.example.com',
    email: 'billing@abccorp.com',
    phone: '+91 98765 43210',
    address: 'Suite 402, Financial Tower, BKC',
    country: 'India',
    state: 'Maharashtra',
    city: 'Mumbai',
    postalCode: '400051',
    taxId: 'PANABC1234F',
    gstin: '27AAABC1234F1Z8',
    status: 'active',
    primaryContactName: 'David Harrison',
    primaryContactEmail: 'david.h@abccorp.com',
    onboarding: {
      step1CompanyInfo: true,
      step2Contacts: true,
      step3BillingInfo: true,
      step4DocumentsUploaded: 100,
      step5VerificationStatus: 'approved',
      submittedAt: '2026-02-10T11:00:00Z',
      reviewedBy: 'Sophia Sterling',
      reviewedAt: '2026-02-11T14:30:00Z'
    },
    createdAt: '2026-02-05T08:30:00Z',
    updatedAt: '2026-02-11T14:30:00Z'
  },
  {
    id: 'client-xyz-tech',
    tenantId: 'tenant-demo',
    companyName: 'XYZ Technologies Inc',
    legalName: 'XYZ Technologies India Pvt Ltd',
    industry: 'Healthcare SaaS',
    website: 'https://xyztech.example.com',
    email: 'accounts@xyztech.com',
    phone: '+91 91234 56789',
    address: 'Cyber Hub Phase II, Sector 24',
    country: 'India',
    state: 'Karnataka',
    city: 'Bengaluru',
    postalCode: '560103',
    taxId: 'PANXYZ9876K',
    gstin: '29XYZTECH9876K1',
    status: 'active',
    primaryContactName: 'Rachel Vance',
    primaryContactEmail: 'rachel@xyztech.com',
    onboarding: {
      step1CompanyInfo: true,
      step2Contacts: true,
      step3BillingInfo: true,
      step4DocumentsUploaded: 100,
      step5VerificationStatus: 'approved',
      submittedAt: '2026-03-01T09:00:00Z',
      reviewedBy: 'Sophia Sterling',
      reviewedAt: '2026-03-02T10:15:00Z'
    },
    createdAt: '2026-03-01T09:00:00Z',
    updatedAt: '2026-03-02T10:15:00Z'
  },
  {
    id: 'client-global-sol',
    tenantId: 'tenant-demo',
    companyName: 'Global Logistics Solutions',
    legalName: 'Global Logistics Solutions LLC',
    industry: 'Supply Chain',
    website: 'https://globallogistics.example.com',
    email: 'onboarding@globallogistics.com',
    phone: '+91 99887 76655',
    address: 'Logistics Park Zone A',
    country: 'India',
    state: 'Maharashtra',
    city: 'Pune',
    postalCode: '411057',
    taxId: 'PANGLO5544L',
    gstin: '27GLOBA5544L1Z2',
    status: 'pending_approval',
    primaryContactName: 'Vikram Mehta',
    primaryContactEmail: 'v.mehta@globallogistics.com',
    onboarding: {
      step1CompanyInfo: true,
      step2Contacts: true,
      step3BillingInfo: true,
      step4DocumentsUploaded: 80,
      step5VerificationStatus: 'under_review',
      submittedAt: '2026-08-08T16:45:00Z'
    },
    createdAt: '2026-08-05T12:00:00Z',
    updatedAt: '2026-08-08T16:45:00Z'
  },
  {
    id: 'client-horizon-health',
    tenantId: 'tenant-demo',
    companyName: 'Horizon BioPharma',
    legalName: 'Horizon BioPharma Ltd',
    industry: 'Pharmaceuticals',
    website: 'https://horizonbio.example.com',
    email: 'info@horizonbio.com',
    phone: '+91 97766 55443',
    address: 'Genome Valley, Shamirpet',
    country: 'India',
    state: 'Telangana',
    city: 'Hyderabad',
    postalCode: '500078',
    status: 'onboarding',
    primaryContactName: 'Dr. Anita Roy',
    primaryContactEmail: 'anita.roy@horizonbio.com',
    onboarding: {
      step1CompanyInfo: true,
      step2Contacts: true,
      step3BillingInfo: false,
      step4DocumentsUploaded: 40,
      step5VerificationStatus: 'pending'
    },
    createdAt: '2026-08-09T10:00:00Z',
    updatedAt: '2026-08-09T10:00:00Z'
  },

  // Tenant 2 Clients (Isolated)
  {
    id: 'client-apex-one',
    tenantId: 'tenant-apex',
    companyName: 'Karnataka Retail Hub',
    legalName: 'Karnataka Retail Enterprises Ltd',
    industry: 'Retail ERP',
    email: 'contact@karnatakaretail.com',
    country: 'India',
    state: 'Karnataka',
    city: 'Bengaluru',
    status: 'active',
    onboarding: {
      step1CompanyInfo: true,
      step2Contacts: true,
      step3BillingInfo: true,
      step4DocumentsUploaded: 100,
      step5VerificationStatus: 'approved'
    },
    createdAt: '2026-04-01T10:00:00Z',
    updatedAt: '2026-04-02T10:00:00Z'
  }
];

export const INITIAL_PROJECTS: Project[] = [
  // Tenant 1 Projects
  {
    id: 'proj-website-dev',
    tenantId: 'tenant-demo',
    clientId: 'client-abc-corp',
    clientName: 'ABC Corporation',
    name: 'Enterprise Customer Portal Revamp',
    description: 'Redesign & build Next.js front-end client portal with real-time financial tracking and AWS microservices integration.',
    billingModel: 'fixed_price',
    budget: 1500000, // INR 15 Lakhs
    spent: 1080000,
    currency: 'INR',
    priority: 'high',
    status: 'in_progress',
    startDate: '2026-03-01',
    expectedEndDate: '2026-09-30',
    projectManagerId: 'user-pm-demo',
    projectManagerName: 'Marcus Brody',
    teamMemberIds: ['user-emp-demo'],
    createdAt: '2026-02-25T10:00:00Z'
  },
  {
    id: 'proj-mobile-app',
    tenantId: 'tenant-demo',
    clientId: 'client-xyz-tech',
    clientName: 'XYZ Technologies Inc',
    name: 'iOS & Android Telehealth App',
    description: 'Cross-platform mobile application with WebRTC video consultation, prescription engine, and payment gateway integration.',
    billingModel: 'milestone',
    budget: 2500000, // INR 25 Lakhs
    spent: 1250000,
    currency: 'INR',
    priority: 'critical',
    status: 'at_risk',
    startDate: '2026-04-01',
    expectedEndDate: '2026-10-15',
    projectManagerId: 'user-pm-demo',
    projectManagerName: 'Marcus Brody',
    teamMemberIds: ['user-emp-demo'],
    createdAt: '2026-03-20T11:30:00Z'
  },
  {
    id: 'proj-cloud-migration',
    tenantId: 'tenant-demo',
    clientId: 'client-abc-corp',
    clientName: 'ABC Corporation',
    name: 'Legacy Monolith to Azure Microservices',
    description: 'Refactoring existing monolith into containerized Azure Kubernetes Service (AKS) cluster with automated CI/CD pipelines.',
    billingModel: 'time_and_material',
    budget: 800000,
    spent: 320000,
    currency: 'INR',
    priority: 'medium',
    status: 'in_progress',
    startDate: '2026-06-01',
    expectedEndDate: '2026-11-30',
    projectManagerId: 'user-pm-demo',
    projectManagerName: 'Marcus Brody',
    teamMemberIds: ['user-emp-demo'],
    createdAt: '2026-05-15T09:00:00Z'
  },

  // Tenant 2 Projects (Isolated)
  {
    id: 'proj-apex-pos',
    tenantId: 'tenant-apex',
    clientId: 'client-apex-one',
    clientName: 'Karnataka Retail Hub',
    name: 'Omnichannel POS Migration',
    description: 'Point-of-sale system migration for 45 retail store branches across South India.',
    billingModel: 'retainer',
    budget: 1200000,
    spent: 400000,
    currency: 'INR',
    priority: 'high',
    status: 'in_progress',
    startDate: '2026-05-01',
    expectedEndDate: '2026-12-31',
    projectManagerId: 'user-pm-apex',
    projectManagerName: 'Priya Nair',
    teamMemberIds: [],
    createdAt: '2026-04-20T10:00:00Z'
  }
];

export const INITIAL_TASKS: Task[] = [
  // Tenant 1 Tasks
  {
    id: 'task-1',
    tenantId: 'tenant-demo',
    projectId: 'proj-website-dev',
    projectName: 'Enterprise Customer Portal Revamp',
    milestoneId: 'ms-1',
    title: 'Implement OAuth 2.0 / OIDC Authentication Flow',
    description: 'Integrate SSO login with Azure AD and standard JWT token handling.',
    assigneeId: 'user-emp-demo',
    assigneeName: 'Elena Rostova',
    priority: 'high',
    status: 'completed',
    dueDate: '2026-04-15',
    estimatedHours: 40,
    actualHours: 38,
    createdBy: 'user-pm-demo',
    createdAt: '2026-03-05T09:00:00Z'
  },
  {
    id: 'task-2',
    tenantId: 'tenant-demo',
    projectId: 'proj-website-dev',
    projectName: 'Enterprise Customer Portal Revamp',
    milestoneId: 'ms-1',
    title: 'Design Dashboard Widget Layout & Recharts Analytics',
    description: 'Build responsive widgets for budget consumption and project progress.',
    assigneeId: 'user-emp-demo',
    assigneeName: 'Elena Rostova',
    priority: 'medium',
    status: 'in_progress',
    dueDate: '2026-08-20',
    estimatedHours: 30,
    actualHours: 18,
    createdBy: 'user-pm-demo',
    createdAt: '2026-08-01T10:00:00Z'
  },
  {
    id: 'task-3',
    tenantId: 'tenant-demo',
    projectId: 'proj-mobile-app',
    projectName: 'iOS & Android Telehealth App',
    milestoneId: 'ms-3',
    title: 'Resolve WebRTC Audio/Video Connection Drops on iOS 18',
    description: 'Investigate NAT traversal issues when streaming over 5G networks.',
    assigneeId: 'user-emp-demo',
    assigneeName: 'Elena Rostova',
    priority: 'critical',
    status: 'blocked',
    dueDate: '2026-08-12',
    estimatedHours: 24,
    actualHours: 16,
    createdBy: 'user-pm-demo',
    createdAt: '2026-08-05T14:00:00Z'
  },
  {
    id: 'task-4',
    tenantId: 'tenant-demo',
    projectId: 'proj-cloud-migration',
    projectName: 'Legacy Monolith to Azure Microservices',
    title: 'Configure Terraform Script for Azure Kubernetes Cluster',
    description: 'Setup multi-region failover and node auto-scaling policy.',
    assigneeId: 'user-emp-demo',
    assigneeName: 'Elena Rostova',
    priority: 'high',
    status: 'review',
    dueDate: '2026-08-15',
    estimatedHours: 50,
    actualHours: 48,
    createdBy: 'user-pm-demo',
    createdAt: '2026-07-20T11:00:00Z'
  },
  {
    id: 'task-5',
    tenantId: 'tenant-demo',
    projectId: 'proj-website-dev',
    projectName: 'Enterprise Customer Portal Revamp',
    milestoneId: 'ms-2',
    title: 'Automated E2E Cross-Tenant Data Leakage Test Suite',
    description: 'Write Playwright scripts verifying 403 Forbidden on tenant boundary cross calls.',
    assigneeId: 'user-emp-demo',
    assigneeName: 'Elena Rostova',
    priority: 'high',
    status: 'todo',
    dueDate: '2026-08-28',
    estimatedHours: 20,
    actualHours: 0,
    createdBy: 'user-pm-demo',
    createdAt: '2026-08-08T09:30:00Z'
  }
];

export const INITIAL_MILESTONES: Milestone[] = [
  {
    id: 'ms-1',
    tenantId: 'tenant-demo',
    projectId: 'proj-website-dev',
    title: 'Phase 1: Architecture Blueprint & Auth Engine',
    description: 'Complete UI design system, Next.js foundation, and security layer.',
    dueDate: '2026-04-30',
    status: 'completed',
    completionPercentage: 100,
    isClientVisible: true,
    deliverablesSummary: 'Architecture document, Figma prototypes, Auth endpoints.',
    approvalStatus: 'approved'
  },
  {
    id: 'ms-2',
    tenantId: 'tenant-demo',
    projectId: 'proj-website-dev',
    title: 'Phase 2: Core Portal Modules & GST Billing Integration',
    description: 'Client dashboard, project views, invoice generator, and report exports.',
    dueDate: '2026-08-31',
    status: 'in_progress',
    completionPercentage: 72,
    isClientVisible: true,
    deliverablesSummary: 'Working client portal, invoice export, project dashboard.',
    approvalStatus: 'pending'
  },
  {
    id: 'ms-3',
    tenantId: 'tenant-demo',
    projectId: 'proj-mobile-app',
    title: 'Milestone 1: WebRTC Engine & Consultation Booking',
    description: 'Real-time video consultation engine and appointment scheduler.',
    dueDate: '2026-07-31',
    status: 'delayed',
    completionPercentage: 60,
    isClientVisible: true,
    deliverablesSummary: 'iOS & Android APK builds, WebRTC backend API.',
    approvalStatus: 'revision_requested'
  }
];

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'inv-2026-001',
    tenantId: 'tenant-demo',
    clientId: 'client-abc-corp',
    clientName: 'ABC Corporation',
    clientGstin: '27AAABC1234F1Z8',
    projectId: 'proj-website-dev',
    projectName: 'Enterprise Customer Portal Revamp',
    invoiceNumber: 'INV-2026-001',
    invoiceDate: '2026-05-01',
    dueDate: '2026-05-15',
    currency: 'INR',
    subtotal: 500000,
    discount: 0,
    cgstAmount: 45000, // 9% CGST (Intra-state Maharashtra)
    sgstAmount: 45000, // 9% SGST (Intra-state Maharashtra)
    igstAmount: 0,
    tdsAmount: 50000,  // 10% TDS
    totalAmount: 590000,
    status: 'paid',
    notes: 'Phase 1 Milestone Payment as per Contract ABC-2026-SOW1.',
    terms: 'Payment due within 15 days of invoice date. 1.5% interest per month on late payments.',
    items: [
      {
        id: 'item-1',
        description: 'Phase 1 Architecture Blueprint & Auth Engine Development',
        hsnSac: '998314', // Information Technology Software Services
        quantity: 1,
        unitPrice: 500000,
        taxRate: 18,
        amount: 500000
      }
    ],
    createdAt: '2026-05-01T10:00:00Z'
  },
  {
    id: 'inv-2026-002',
    tenantId: 'tenant-demo',
    clientId: 'client-xyz-tech',
    clientName: 'XYZ Technologies Inc',
    clientGstin: '29XYZTECH9876K1',
    projectId: 'proj-mobile-app',
    projectName: 'iOS & Android Telehealth App',
    invoiceNumber: 'INV-2026-002',
    invoiceDate: '2026-08-01',
    dueDate: '2026-08-15',
    currency: 'INR',
    subtotal: 600000,
    discount: 20000,
    cgstAmount: 0,
    sgstAmount: 0,
    igstAmount: 104400, // 18% IGST (Inter-state: MH to KA)
    tdsAmount: 58000,   // 10% TDS
    totalAmount: 684400,
    status: 'sent',
    notes: 'Milestone 1 Consultation Booking Engine Release.',
    terms: 'Please quote invoice number on bank transfer remittance advice.',
    items: [
      {
        id: 'item-2',
        description: 'Telehealth Mobile App Sprint 1 & 2 Development Services',
        hsnSac: '998313',
        quantity: 1,
        unitPrice: 580000,
        taxRate: 18,
        amount: 580000
      }
    ],
    createdAt: '2026-08-01T09:30:00Z'
  }
];

export const INITIAL_PAYMENTS: Payment[] = [
  {
    id: 'pay-001',
    tenantId: 'tenant-demo',
    invoiceId: 'inv-2026-001',
    invoiceNumber: 'INV-2026-001',
    clientId: 'client-abc-corp',
    clientName: 'ABC Corporation',
    amount: 590000,
    paymentDate: '2026-05-12',
    paymentMethod: 'bank_transfer',
    transactionRef: 'NEFT-HDFC202605129981',
    status: 'successful',
    notes: 'Full payment received via NEFT HDFC Bank.'
  }
];

export const INITIAL_DOCUMENTS: DocumentRecord[] = [
  {
    id: 'doc-sow-1',
    tenantId: 'tenant-demo',
    clientId: 'client-abc-corp',
    projectId: 'proj-website-dev',
    name: 'Statement of Work — Client Portal Revamp.pdf',
    category: 'Contracts',
    accessLevel: 'client_visible',
    currentVersion: 'v2.0',
    status: 'active',
    versions: [
      {
        versionNumber: 'v2.0',
        fileName: 'SOW_Client_Portal_v2_Signed.pdf',
        fileSize: '2.4 MB',
        fileType: 'application/pdf',
        storagePath: 'tenants/demo/contracts/SOW_v2.pdf',
        uploadedBy: 'Sophia Sterling',
        uploadedAt: '2026-02-20T11:00:00Z'
      },
      {
        versionNumber: 'v1.0',
        fileName: 'SOW_Client_Portal_v1_Draft.pdf',
        fileSize: '2.1 MB',
        fileType: 'application/pdf',
        storagePath: 'tenants/demo/contracts/SOW_v1.pdf',
        uploadedBy: 'Marcus Brody',
        uploadedAt: '2026-02-15T09:00:00Z'
      }
    ],
    createdAt: '2026-02-15T09:00:00Z'
  },
  {
    id: 'doc-srs-telehealth',
    tenantId: 'tenant-demo',
    clientId: 'client-xyz-tech',
    projectId: 'proj-mobile-app',
    name: 'System Requirement Specification — Telehealth.pdf',
    category: 'Project Documents',
    accessLevel: 'client_visible',
    currentVersion: 'v1.0',
    status: 'active',
    versions: [
      {
        versionNumber: 'v1.0',
        fileName: 'SRS_Telehealth_v1.pdf',
        fileSize: '4.8 MB',
        fileType: 'application/pdf',
        storagePath: 'tenants/demo/specs/SRS_Telehealth_v1.pdf',
        uploadedBy: 'Marcus Brody',
        uploadedAt: '2026-03-25T14:20:00Z'
      }
    ],
    createdAt: '2026-03-25T14:20:00Z'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'audit-1',
    tenantId: 'tenant-demo',
    actorId: 'user-admin-demo',
    actorEmail: 'admin@demo.com',
    actorName: 'Sophia Sterling',
    action: 'CLIENT_ONBOARDING_APPROVED',
    entity: 'Client',
    entityId: 'client-abc-corp',
    previousValue: 'status: pending_approval',
    newValue: 'status: active',
    ipAddress: '103.22.45.12',
    timestamp: '2026-02-11T14:30:00Z'
  },
  {
    id: 'audit-2',
    tenantId: 'tenant-demo',
    actorId: 'user-admin-demo',
    actorEmail: 'admin@demo.com',
    actorName: 'Sophia Sterling',
    action: 'INVOICE_GENERATED',
    entity: 'Invoice',
    entityId: 'inv-2026-001',
    previousValue: 'null',
    newValue: 'Invoice INV-2026-001 total ₹5,90,000',
    ipAddress: '103.22.45.12',
    timestamp: '2026-05-01T10:00:00Z'
  },
  {
    id: 'audit-3',
    tenantId: 'tenant-demo',
    actorId: 'user-pm-demo',
    actorEmail: 'pm@demo.com',
    actorName: 'Marcus Brody',
    action: 'MILESTONE_STATUS_UPDATED',
    entity: 'Milestone',
    entityId: 'ms-2',
    previousValue: 'completionPercentage: 50%',
    newValue: 'completionPercentage: 72%',
    ipAddress: '49.36.120.8',
    timestamp: '2026-08-09T16:00:00Z'
  }
];

export const INITIAL_COMMENTS: ProjectComment[] = [
  {
    id: 'cmt-1',
    tenantId: 'tenant-demo',
    projectId: 'proj-website-dev',
    userId: 'user-pm-demo',
    userName: 'Marcus Brody',
    userRole: 'project_manager',
    content: 'We have completed the OAuth authentication refactoring. Ready for client review on staging.',
    isClientVisible: true,
    createdAt: '2026-08-08T11:30:00Z'
  },
  {
    id: 'cmt-2',
    tenantId: 'tenant-demo',
    projectId: 'proj-website-dev',
    userId: 'user-client-demo',
    userName: 'David Harrison',
    userRole: 'client',
    content: 'Thanks Marcus! Tested on staging. The SSO redirect is fast and smooth.',
    isClientVisible: true,
    createdAt: '2026-08-08T14:15:00Z'
  }
];

export const INITIAL_NOTIFICATIONS: ERPNotification[] = [
  {
    id: 'notif-1',
    tenantId: 'tenant-demo',
    userId: 'user-admin-demo',
    title: 'New Client Onboarding Application',
    message: 'Global Logistics Solutions has completed 80% of onboarding requirements and is pending review.',
    type: 'warning',
    isRead: false,
    link: '/clients/client-global-sol',
    createdAt: '2026-08-08T16:45:00Z'
  },
  {
    id: 'notif-2',
    tenantId: 'tenant-demo',
    userId: 'user-pm-demo',
    title: 'Task Overdue Warning',
    message: 'Task "Resolve WebRTC Audio/Video Connection Drops on iOS 18" is marked BLOCKED.',
    type: 'error',
    isRead: false,
    link: '/projects/proj-mobile-app',
    createdAt: '2026-08-09T09:00:00Z'
  }
];
