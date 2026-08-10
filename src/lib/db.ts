import { 
  Tenant, User, Client, Project, Task, Milestone, Invoice, Payment, DocumentRecord, AuditLog, ProjectComment, ERPNotification, ClientStatus, TaskStatus, MilestoneStatus, InvoiceStatus, UserRole 
} from '../types';
import { 
  INITIAL_TENANTS, INITIAL_USERS, INITIAL_CLIENTS, INITIAL_PROJECTS, INITIAL_TASKS, INITIAL_MILESTONES, INITIAL_INVOICES, INITIAL_PAYMENTS, INITIAL_DOCUMENTS, INITIAL_AUDIT_LOGS, INITIAL_COMMENTS, INITIAL_NOTIFICATIONS 
} from './seed-data';
import { createAuditRecord } from './audit';

// In-Memory Enterprise ERP Data Store
class ERPDataStore {
  private tenants: Tenant[] = [...INITIAL_TENANTS];
  private users: User[] = [...INITIAL_USERS];
  private clients: Client[] = [...INITIAL_CLIENTS];
  private projects: Project[] = [...INITIAL_PROJECTS];
  private tasks: Task[] = [...INITIAL_TASKS];
  private milestones: Milestone[] = [...INITIAL_MILESTONES];
  private invoices: Invoice[] = [...INITIAL_INVOICES];
  private payments: Payment[] = [...INITIAL_PAYMENTS];
  private documents: DocumentRecord[] = [...INITIAL_DOCUMENTS];
  private auditLogs: AuditLog[] = [...INITIAL_AUDIT_LOGS];
  private comments: ProjectComment[] = [...INITIAL_COMMENTS];
  private notifications: ERPNotification[] = [...INITIAL_NOTIFICATIONS];

  // Helper: Enforce tenant boundary check
  private validateTenantAccess(tenantId: string | undefined, targetTenantId: string, role: UserRole): boolean {
    if (role === 'super_admin') return true; // Super admin has global view
    if (!tenantId) return false;
    return tenantId === targetTenantId;
  }

  // --- TENANTS ---
  public getTenants(): Tenant[] {
    return [...this.tenants];
  }

  public getTenantById(id: string): Tenant | undefined {
    return this.tenants.find(t => t.id === id);
  }

  public createTenant(tenantData: Omit<Tenant, 'id' | 'createdAt'>): Tenant {
    const newTenant: Tenant = {
      ...tenantData,
      id: `tenant-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    this.tenants.push(newTenant);
    return newTenant;
  }

  // --- USERS ---
  public getUsers(tenantId?: string): User[] {
    if (!tenantId) return [...this.users];
    return this.users.filter(u => !u.tenantId || u.tenantId === tenantId);
  }

  public getUserById(id: string): User | undefined {
    return this.users.find(u => u.id === id);
  }

  // --- CLIENTS & ONBOARDING ---
  public getClients(tenantId: string, userRole: UserRole, userClientId?: string): Client[] {
    if (userRole === 'client') {
      return this.clients.filter(c => c.tenantId === tenantId && c.id === userClientId);
    }
    return this.clients.filter(c => c.tenantId === tenantId);
  }

  public getClientById(id: string, tenantId: string, userRole: UserRole, userClientId?: string): Client | null {
    const client = this.clients.find(c => c.id === id);
    if (!client) return null;
    if (!this.validateTenantAccess(tenantId, client.tenantId, userRole)) {
      throw new Error('403 Forbidden: Cross-Tenant Data Access Violation');
    }
    if (userRole === 'client' && client.id !== userClientId) {
      throw new Error('403 Forbidden: Client cannot access another client details');
    }
    return client;
  }

  public createClient(tenantId: string, clientData: Partial<Client>, actor: User): Client {
    const newClient: Client = {
      id: `client-${Date.now()}`,
      tenantId,
      companyName: clientData.companyName || 'New Client Company',
      legalName: clientData.legalName || clientData.companyName,
      industry: clientData.industry || 'Technology',
      website: clientData.website || '',
      email: clientData.email || '',
      phone: clientData.phone || '',
      address: clientData.address || '',
      country: clientData.country || 'India',
      state: clientData.state || '',
      city: clientData.city || '',
      postalCode: clientData.postalCode || '',
      taxId: clientData.taxId || '',
      gstin: clientData.gstin || '',
      status: clientData.status || 'onboarding',
      primaryContactName: clientData.primaryContactName || '',
      primaryContactEmail: clientData.primaryContactEmail || '',
      onboarding: clientData.onboarding || {
        step1CompanyInfo: true,
        step2Contacts: true,
        step3BillingInfo: false,
        step4DocumentsUploaded: 0,
        step5VerificationStatus: 'pending'
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.clients.unshift(newClient);
    this.auditLogs.unshift(
      createAuditRecord(tenantId, actor, 'CLIENT_CREATED', 'Client', newClient.id, undefined, newClient.companyName)
    );
    return newClient;
  }

  public updateClientStatus(id: string, tenantId: string, status: ClientStatus, actor: User): Client {
    const client = this.getClientById(id, tenantId, actor.role, actor.clientId);
    if (!client) throw new Error('Client not found');
    
    const prevStatus = client.status;
    client.status = status;
    client.updatedAt = new Date().toISOString();

    if (status === 'active') {
      client.onboarding.step5VerificationStatus = 'approved';
      client.onboarding.reviewedBy = actor.fullName;
      client.onboarding.reviewedAt = new Date().toISOString();
    }

    this.auditLogs.unshift(
      createAuditRecord(tenantId, actor, 'CLIENT_STATUS_UPDATED', 'Client', id, prevStatus, status)
    );
    return client;
  }

  public updateClientOnboarding(id: string, tenantId: string, onboardingData: Partial<Client['onboarding']>, actor: User): Client {
    const client = this.getClientById(id, tenantId, actor.role, actor.clientId);
    if (!client) throw new Error('Client not found');

    client.onboarding = { ...client.onboarding, ...onboardingData };
    client.updatedAt = new Date().toISOString();

    this.auditLogs.unshift(
      createAuditRecord(tenantId, actor, 'CLIENT_ONBOARDING_UPDATED', 'Client', id, undefined, JSON.stringify(onboardingData))
    );
    return client;
  }

  // --- PROJECTS ---
  public getProjects(tenantId: string, userRole: UserRole, userId?: string, userClientId?: string): Project[] {
    let filtered = this.projects.filter(p => p.tenantId === tenantId);
    
    if (userRole === 'client') {
      return filtered.filter(p => p.clientId === userClientId);
    }
    if (userRole === 'project_manager') {
      return filtered.filter(p => p.projectManagerId === userId);
    }
    if (userRole === 'employee') {
      return filtered.filter(p => p.teamMemberIds.includes(userId || '') || p.projectManagerId === userId);
    }
    return filtered;
  }

  public getProjectById(id: string, tenantId: string, userRole: UserRole, userClientId?: string): Project | null {
    const project = this.projects.find(p => p.id === id);
    if (!project) return null;
    if (!this.validateTenantAccess(tenantId, project.tenantId, userRole)) {
      throw new Error('403 Forbidden: Cross-Tenant Data Access Violation');
    }
    if (userRole === 'client' && project.clientId !== userClientId) {
      throw new Error('403 Forbidden: Client cannot access another client project');
    }
    return project;
  }

  public createProject(tenantId: string, projectData: Partial<Project>, actor: User): Project {
    const client = this.clients.find(c => c.id === projectData.clientId);
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      tenantId,
      clientId: projectData.clientId || '',
      clientName: client?.companyName || 'Unknown Client',
      name: projectData.name || 'New Project',
      description: projectData.description || '',
      billingModel: projectData.billingModel || 'fixed_price',
      budget: projectData.budget || 0,
      spent: 0,
      currency: projectData.currency || 'INR',
      priority: projectData.priority || 'medium',
      status: projectData.status || 'planning',
      startDate: projectData.startDate || new Date().toISOString().split('T')[0],
      expectedEndDate: projectData.expectedEndDate || new Date().toISOString().split('T')[0],
      projectManagerId: projectData.projectManagerId || actor.id,
      projectManagerName: projectData.projectManagerName || actor.fullName,
      teamMemberIds: projectData.teamMemberIds || [],
      createdAt: new Date().toISOString()
    };

    this.projects.unshift(newProject);
    this.auditLogs.unshift(
      createAuditRecord(tenantId, actor, 'PROJECT_CREATED', 'Project', newProject.id, undefined, newProject.name)
    );
    return newProject;
  }

  // --- TASKS ---
  public getTasks(tenantId: string, projectId?: string): Task[] {
    let list = this.tasks.filter(t => t.tenantId === tenantId);
    if (projectId) {
      list = list.filter(t => t.projectId === projectId);
    }
    return list;
  }

  public updateTaskStatus(id: string, tenantId: string, status: TaskStatus, actor: User): Task {
    const task = this.tasks.find(t => t.id === id && t.tenantId === tenantId);
    if (!task) throw new Error('Task not found or access denied');
    
    const prev = task.status;
    task.status = status;

    this.auditLogs.unshift(
      createAuditRecord(tenantId, actor, 'TASK_STATUS_UPDATED', 'Task', id, prev, status)
    );
    return task;
  }

  public createTask(tenantId: string, taskData: Partial<Task>, actor: User): Task {
    const project = this.projects.find(p => p.id === taskData.projectId);
    const newTask: Task = {
      id: `task-${Date.now()}`,
      tenantId,
      projectId: taskData.projectId || '',
      projectName: project?.name || 'Project',
      milestoneId: taskData.milestoneId,
      title: taskData.title || 'New Task',
      description: taskData.description || '',
      assigneeId: taskData.assigneeId || actor.id,
      assigneeName: taskData.assigneeName || actor.fullName,
      priority: taskData.priority || 'medium',
      status: taskData.status || 'todo',
      dueDate: taskData.dueDate || new Date().toISOString().split('T')[0],
      estimatedHours: taskData.estimatedHours || 10,
      actualHours: 0,
      createdBy: actor.id,
      createdAt: new Date().toISOString()
    };

    this.tasks.unshift(newTask);
    this.auditLogs.unshift(
      createAuditRecord(tenantId, actor, 'TASK_CREATED', 'Task', newTask.id, undefined, newTask.title)
    );
    return newTask;
  }

  // --- MILESTONES ---
  public getMilestones(tenantId: string, projectId?: string, userRole?: UserRole): Milestone[] {
    let list = this.milestones.filter(m => m.tenantId === tenantId);
    if (projectId) list = list.filter(m => m.projectId === projectId);
    if (userRole === 'client') list = list.filter(m => m.isClientVisible);
    return list;
  }

  // --- INVOICES ---
  public getInvoices(tenantId: string, userRole: UserRole, userClientId?: string): Invoice[] {
    let list = this.invoices.filter(i => i.tenantId === tenantId);
    if (userRole === 'client') list = list.filter(i => i.clientId === userClientId);
    return list;
  }

  public createInvoice(tenantId: string, invoiceData: Partial<Invoice>, actor: User): Invoice {
    const client = this.clients.find(c => c.id === invoiceData.clientId);
    const project = this.projects.find(p => p.id === invoiceData.projectId);
    
    const count = this.invoices.filter(i => i.tenantId === tenantId).length + 1;
    const invNumber = `INV-2026-${String(count).padStart(3, '0')}`;

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      tenantId,
      clientId: invoiceData.clientId || '',
      clientName: client?.companyName || 'Client',
      clientGstin: client?.gstin,
      projectId: invoiceData.projectId || '',
      projectName: project?.name || 'Project',
      invoiceNumber: invNumber,
      invoiceDate: invoiceData.invoiceDate || new Date().toISOString().split('T')[0],
      dueDate: invoiceData.dueDate || new Date().toISOString().split('T')[0],
      currency: invoiceData.currency || 'INR',
      subtotal: invoiceData.subtotal || 0,
      discount: invoiceData.discount || 0,
      cgstAmount: invoiceData.cgstAmount || 0,
      sgstAmount: invoiceData.sgstAmount || 0,
      igstAmount: invoiceData.igstAmount || 0,
      tdsAmount: invoiceData.tdsAmount || 0,
      totalAmount: invoiceData.totalAmount || 0,
      status: invoiceData.status || 'draft',
      notes: invoiceData.notes || '',
      terms: invoiceData.terms || 'Payment due within 15 days.',
      items: invoiceData.items || [],
      createdAt: new Date().toISOString()
    };

    this.invoices.unshift(newInvoice);
    this.auditLogs.unshift(
      createAuditRecord(tenantId, actor, 'INVOICE_CREATED', 'Invoice', newInvoice.id, undefined, invNumber)
    );
    return newInvoice;
  }

  public updateInvoiceStatus(id: string, tenantId: string, status: InvoiceStatus, actor: User): Invoice {
    const inv = this.invoices.find(i => i.id === id && i.tenantId === tenantId);
    if (!inv) throw new Error('Invoice not found');

    const prev = inv.status;
    inv.status = status;

    this.auditLogs.unshift(
      createAuditRecord(tenantId, actor, 'INVOICE_STATUS_UPDATED', 'Invoice', id, prev, status)
    );
    return inv;
  }

  // --- PAYMENTS ---
  public getPayments(tenantId: string, userRole: UserRole, userClientId?: string): Payment[] {
    let list = this.payments.filter(p => p.tenantId === tenantId);
    if (userRole === 'client') list = list.filter(p => p.clientId === userClientId);
    return list;
  }

  public recordPayment(tenantId: string, paymentData: Partial<Payment>, actor: User): Payment {
    const invoice = this.invoices.find(i => i.id === paymentData.invoiceId);
    
    const newPayment: Payment = {
      id: `pay-${Date.now()}`,
      tenantId,
      invoiceId: paymentData.invoiceId || '',
      invoiceNumber: invoice?.invoiceNumber || '',
      clientId: invoice?.clientId || paymentData.clientId || '',
      clientName: invoice?.clientName || paymentData.clientName || 'Client',
      amount: paymentData.amount || 0,
      paymentDate: paymentData.paymentDate || new Date().toISOString().split('T')[0],
      paymentMethod: paymentData.paymentMethod || 'bank_transfer',
      transactionRef: paymentData.transactionRef || `REF-${Date.now()}`,
      status: 'successful',
      notes: paymentData.notes || 'Recorded payment'
    };

    this.payments.unshift(newPayment);
    if (invoice) {
      invoice.status = 'paid';
    }

    this.auditLogs.unshift(
      createAuditRecord(tenantId, actor, 'PAYMENT_RECORDED', 'Payment', newPayment.id, undefined, `₹${newPayment.amount}`)
    );
    return newPayment;
  }

  // --- DOCUMENTS ---
  public getDocuments(tenantId: string, userRole: UserRole): DocumentRecord[] {
    let list = this.documents.filter(d => d.tenantId === tenantId);
    if (userRole === 'client') {
      list = list.filter(d => d.accessLevel === 'client_visible');
    }
    return list;
  }

  public uploadDocument(tenantId: string, docData: Partial<DocumentRecord>, actor: User): DocumentRecord {
    const newDoc: DocumentRecord = {
      id: `doc-${Date.now()}`,
      tenantId,
      clientId: docData.clientId,
      projectId: docData.projectId,
      name: docData.name || 'New Document.pdf',
      category: docData.category || 'Project Documents',
      accessLevel: docData.accessLevel || 'client_visible',
      currentVersion: 'v1.0',
      status: 'active',
      versions: [
        {
          versionNumber: 'v1.0',
          fileName: docData.name || 'New Document.pdf',
          fileSize: '1.5 MB',
          fileType: 'application/pdf',
          storagePath: `tenants/${tenantId}/docs/${docData.name}`,
          uploadedBy: actor.fullName,
          uploadedAt: new Date().toISOString()
        }
      ],
      createdAt: new Date().toISOString()
    };

    this.documents.unshift(newDoc);
    this.auditLogs.unshift(
      createAuditRecord(tenantId, actor, 'DOCUMENT_UPLOADED', 'Document', newDoc.id, undefined, newDoc.name)
    );
    return newDoc;
  }

  // --- AUDIT LOGS ---
  public getAuditLogs(tenantId: string, userRole: UserRole): AuditLog[] {
    if (userRole === 'super_admin') return [...this.auditLogs];
    return this.auditLogs.filter(a => a.tenantId === tenantId);
  }

  // --- COMMENTS ---
  public getComments(tenantId: string, projectId: string, userRole: UserRole): ProjectComment[] {
    let list = this.comments.filter(c => c.tenantId === tenantId && c.projectId === projectId);
    if (userRole === 'client') list = list.filter(c => c.isClientVisible);
    return list;
  }

  public addComment(tenantId: string, projectId: string, content: string, isClientVisible: boolean, actor: User): ProjectComment {
    const newComment: ProjectComment = {
      id: `cmt-${Date.now()}`,
      tenantId,
      projectId,
      userId: actor.id,
      userName: actor.fullName,
      userRole: actor.role,
      content,
      isClientVisible,
      createdAt: new Date().toISOString()
    };

    this.comments.push(newComment);
    return newComment;
  }

  // --- NOTIFICATIONS ---
  public getNotifications(tenantId: string, userId: string): ERPNotification[] {
    return this.notifications.filter(n => n.tenantId === tenantId && (n.userId === userId || !n.userId));
  }

  public markNotificationAsRead(id: string) {
    const notif = this.notifications.find(n => n.id === id);
    if (notif) notif.isRead = true;
  }
}

export const erpStore = new ERPDataStore();
