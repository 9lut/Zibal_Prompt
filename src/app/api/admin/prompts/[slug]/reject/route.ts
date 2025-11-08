import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';
import { createAuditLog } from '@/lib/auditLog';

// PUT - Reject a prompt
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  try {
    const sessionCookie = request.cookies.get('session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie);
    const userDoc = await adminDb.collection('users').doc(decodedClaims.uid).get();
    const userData = userDoc.data();

    if (!userData || userData.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const data = await request.json();
    const { reason } = data;

    if (!reason) {
      return NextResponse.json({ error: 'Reject reason is required' }, { status: 400 });
    }

    const promptDoc = await adminDb.collection('prompts').doc(slug).get();
    if (!promptDoc.exists) {
      return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
    }

    await adminDb.collection('prompts').doc(slug).update({
      status: 'rejected',
      rejectReason: reason,
      updatedAt: new Date(),
    });

    await createAuditLog({
      actorUid: decodedClaims.uid,
      action: 'PROMPT_REJECT',
      targetType: 'prompt',
      targetId: slug,
      metadata: { previousStatus: promptDoc.data()?.status, reason },
      req: request,
    });

    return NextResponse.json({ success: true, status: 'rejected' });
  } catch (error) {
    console.error('Error rejecting prompt:', error);
    return NextResponse.json({ error: 'Failed to reject prompt' }, { status: 500 });
  }
}
