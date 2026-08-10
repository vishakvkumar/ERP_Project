export type UserRole = 
  | 'super_admin' 
  | 'company_admin' 
  | 'project_manager' 
  | 'employee' 
  | 'client';

export type ClientStatus = 
  | 'lead' 
  | 'onboarding' 
  | 'pending_approval' 
  | 'active' 
  | 'suspended' 
  | 'inactive' 
  | 'archived';

export type BillingModel = 
  | 'fixed_price' 
  | 'time_and_material' 
  | 'milestone' 
  | 'retainer';

export type ProjectStatus = 
  | 'draft' 
  | 'planning' 
  | 'onboarding' 
  | 'in_progress' 
  | 'on_hold' 
  | 'at_risk' 
  | 'completed' 
  | 'closed' 
  | 'cancelled';

export type Priority = 'low' | 'medium' | 'high' | 'critical';

export type TaskStatus = 
  | 'todo' 
  | 'in_progress' 
  | 'blocked' 
  | 'review' 
  | 'completed' 
  | 'cancelled';

export type MilestoneStatus = 
  | 'upcoming' 
  | 'in_progress' 
  | 'completed' 
  | 'delayed';

export type InvoiceStatus = 
  | 'draft' 
  | 'pending_approval' 
  | 'sent' 
  | 'viewed' 
  | 'partially_paid' 
  | 'paid' 
  | 'overdue' 
  | 'cancelled';

export type PaymentStatus = 
  | 'pending' 
  | 'processing' 
  | 'successful' 
  | 'failed' 
  | 'refunded';

export type PaymentMethod = 
  | 'bank_transfer' 
  | 'razorpay' 
  | 'stripe' 
  | 'check' 
  | 'cash';

export type DocumentAccessLevel = 'internal' | 'client_visible' | 'admin_only';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  status: 'active' | 'suspended' | 'trial';
  subscriptionPlan: 'starter' | 'professional' | 'enterprise';
  maxUsers: number;
  gstin?: string;
  stateCode?: string;
  createdAt: string;
}

export interface User {
  id: string;
  tenantId?: string; // null for Super Admin
  email: string;
  fullName: string;
  avatarUrl?: string;
  role: UserRole;
  clientId?: string; // set if role === 'client'
  isActive: boolean;
  phone?: string;
  designation?: string;
}

export interface ClientContact {
  id: string;
  name: string;
  email: string;
  phone: string;
  designation: string;
  isPrimary: boolean;
  isFinance: boolean;
  isTechnical: boolean;
}

export interface ClientOnboarding {
  step1CompanyInfo: boolean;
  step2Contacts: boolean;
  step3BillingInfo: boolean;
  step4DocumentsUploaded: number; // percentage e.g. 80
  step5VerificationStatus: 'pending' | 'under_review' | 'approved' | 'rejected';
  rejectionReason?: string;
  submittedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface Client {
  id: string;
  tenantId: string;
  companyName: string;
  legalName?: string;
  industry?: string;
  website?: string;
  email: string;
  phone?: string;
  address?: string;
  country: string;
  state?: string;
  city?: string;
  postalCode?: string;
  taxId?: string;
  gstin?: string;
  status: ClientStatus;
  primaryContactName?: string;
  primaryContactEmail?: string;
  onboarding: ClientOnboarding;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  tenantId: string;
  clientId: string;
  clientName?: string;
  name: string;
  description: string;
  billingModel: BillingModel;
  budget: number;
  spent: number;
  currency: string;
  priority: Priority;
  status: ProjectStatus;
  startDate: string;
  expectedEndDate: string;
  actualEndDate?: string;
  projectManagerId: string;
  projectManagerName?: string;
  teamMemberIds: string[];
  createdAt: string;
}

export interface Task {
  id: string;
  tenantId: string;
  projectId: string;
  projectName?: string;
  milestoneId?: string;
  title: string;
  description: string;
  assigneeId?: string;
  assigneeName?: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string;
  estimatedHours: number;
  actualHours: number;
  attachmentsCount?: number;
  commentsCount?: number;
  createdBy: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  tenantId: string;
  projectId: string;
  title: string;
  description: string;
  dueDate: string;
  status: MilestoneStatus;
  completionPercentage: number;
  isClientVisible: boolean;
  deliverablesSummary?: string;
  approvalStatus: 'pending' | 'approved' | 'revision_requested';
}

export interface InvoiceItem {
  id: string;
  description: string;
  hsnSac?: string;
  quantity: number;
  unitPrice: number;
  taxRate: number; // e.g. 18 for 18% GST
  amount: number;
}

export interface Invoice {
  id: string;
  tenantId: string;
  clientId: string;
  clientName: string;
  clientGstin?: string;
  projectId: string;
  projectName: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  subtotal: number;
  discount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  tdsAmount: number;
  totalAmount: number;
  status: InvoiceStatus;
  notes?: string;
  terms?: string;
  items: InvoiceItem[];
  createdAt: string;
}

export interface Payment {
  id: string;
  tenantId: string;
  invoiceId: string;
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  transactionRef: string;
  status: PaymentStatus;
  notes?: string;
}

export interface DocumentVersion {
  versionNumber: string;
  fileName: string;
  fileSize: string;
  fileType: string;
  storagePath: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface DocumentRecord {
  id: string;
  tenantId: string;
  clientId?: string;
  projectId?: string;
  name: string;
  category: 'Client Documents' | 'Project Documents' | 'Contracts' | 'Agreements' | 'Invoices' | 'Reports' | 'Deliverables';
  accessLevel: DocumentAccessLevel;
  currentVersion: string;
  status: 'active' | 'archived';
  versions: DocumentVersion[];
  createdAt: string;
}

export interface AuditLog {
  id: string;
  tenantId: string;
  actorId: string;
  actorEmail: string;
  actorName: string;
  action: string;
  entity: string;
  entityId: string;
  previousValue?: string;
  newValue?: string;
  ipAddress: string;
  timestamp: string;
}

export interface ProjectComment {
  id: string;
  tenantId: string;
  projectId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  content: string;
  isClientVisible: boolean;
  createdAt: string;
}

export interface ERPNotification {
  id: string;
  tenantId: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  link?: string;
  createdAt: string;
}
