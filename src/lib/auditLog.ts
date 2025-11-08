import { adminDb } from './firebaseAdmin';
import { createHash } from 'crypto';
import { NextRequest } from 'next/server';

interface AuditLogParams {
  actorUid: string | 'system';
  action: string;
  targetType: string;
  targetId?: string | null;
  metadata?: Record<string, unknown>;
  req?: NextRequest;
}

export async function createAuditLog(params: AuditLogParams) {
  const { actorUid, action, targetType, targetId = null, metadata = {}, req } = params;

  const logData = {
    actorUid,
    action,
    targetType,
    targetId,
    metadata: {
      ...metadata,
      userAgent: req?.headers?.get('user-agent') || null,
      ipHash: req?.headers?.get('x-forwarded-for') 
        ? createHash('sha256').update(req.headers.get('x-forwarded-for') || '').digest('hex').substring(0, 16)
        : null,
    },
    createdAt: new Date(),
  };

  await adminDb.collection('auditLogs').add(logData);
}
