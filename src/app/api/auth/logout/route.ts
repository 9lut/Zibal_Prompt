import { NextRequest, NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebaseAdmin';
import { createAuditLog } from '@/lib/auditLog';

export async function POST(request: NextRequest) {
  const sessionCookie = request.cookies.get('session')?.value;

  if (sessionCookie) {
    try {
      const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie);
      await adminAuth.revokeRefreshTokens(decodedClaims.uid);
      
      await createAuditLog({
        actorUid: decodedClaims.uid,
        action: 'LOGOUT',
        targetType: 'user',
        targetId: decodedClaims.uid,
        req: request,
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  const response = NextResponse.json({ success: true });
  response.cookies.delete('session');
  return response;
}
