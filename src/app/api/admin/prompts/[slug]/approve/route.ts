import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';
import { createAuditLog } from '@/lib/auditLog';

// PUT - Approve a prompt
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    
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

    const promptDoc = await adminDb.collection('prompts').doc(slug).get();
    if (!promptDoc.exists) {
      return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
    }

    await adminDb.collection('prompts').doc(slug).update({
      status: 'published',
      publishedAt: new Date(),
      rejectReason: null,
      updatedAt: new Date(),
    });

    await createAuditLog({
      actorUid: decodedClaims.uid,
      action: 'PROMPT_APPROVE',
      targetType: 'prompt',
      targetId: slug,
      metadata: { previousStatus: promptDoc.data()?.status },
      req: request,
    });

    return NextResponse.json({ success: true, status: 'published' });
  } catch (error) {
    console.error('Error approving prompt:', error);
    return NextResponse.json({ error: 'Failed to approve prompt' }, { status: 500 });
  }
}
