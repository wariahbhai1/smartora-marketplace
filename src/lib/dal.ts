import { getDb } from '@/db';
import { auditLogs } from '@/db/schema';
import { getCurrentUser, SessionUser } from '@/lib/auth';

export class AuthError extends Error {
  status: number;

  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function requireSession(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError('Authentication required.', 401);
  }
  return user;
}

export async function requireRole(
  allowedRoles: Array<'BUYER' | 'SELLER' | 'ADMIN'>
): Promise<SessionUser> {
  const user = await requireSession();
  if (!allowedRoles.includes(user.role)) {
    throw new AuthError('Insufficient role permissions.', 403);
  }
  return user;
}

export async function recordAuditLog(params: {
  actorUserId: string | null;
  action: string;
  targetType: string;
  targetId: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  try {
    const db = getDb();
    await db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      actorUserId: params.actorUserId,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId,
      metadataJson: params.metadata ? JSON.stringify(params.metadata) : null,
      ipAddress: params.ipAddress ?? null,
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Failed to record audit log:', err);
  }
}
