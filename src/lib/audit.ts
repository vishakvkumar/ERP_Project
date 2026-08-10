import { AuditLog } from '../types';

export function createAuditRecord(
  tenantId: string,
  actor: { id: string; email: string; fullName: string },
  action: string,
  entity: string,
  entityId: string,
  previousValue?: string,
  newValue?: string,
  ipAddress: string = '127.0.0.1'
): AuditLog {
  return {
    id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    tenantId,
    actorId: actor.id,
    actorEmail: actor.email,
    actorName: actor.fullName,
    action,
    entity,
    entityId,
    previousValue,
    newValue,
    ipAddress,
    timestamp: new Date().toISOString()
  };
}
