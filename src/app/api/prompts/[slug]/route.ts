import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';
import { createAuditLog } from '@/lib/auditLog';

// GET /api/prompts/[slug] - Get prompt detail
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const promptDoc = await adminDb.collection('prompts').doc(slug).get();

    if (!promptDoc.exists) {
      return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
    }

    const promptData = promptDoc.data();

    // Only return published prompts or check ownership
    const sessionCookie = request.cookies.get('session')?.value;
    let userUid = null;

    if (sessionCookie) {
      try {
        const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie);
        userUid = decodedClaims.uid;
      } catch {
        // Session invalid, continue as anonymous
      }
    }

    // Check if user can access this prompt
    if (promptData?.status !== 'published') {
      // Only owner or admin can see non-published prompts
      if (!userUid) {
        return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
      }

      const userDoc = await adminDb.collection('users').doc(userUid).get();
      const userRole = userDoc.data()?.role;

      if (userRole !== 'admin' && promptData?.ownerUid !== userUid) {
        return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
      }
    }

    // Increment view count
    const currentViews = promptData?.stats?.views || 0;
    await adminDb.collection('prompts').doc(slug).update({
      'stats.views': currentViews + 1,
    });

    // Record view event
    await adminDb.collection('views').add({
      uid: userUid,
      promptId: slug,
      viewedAt: new Date(),
    });

    return NextResponse.json({
      slug,
      ...promptData,
    });
  } catch (error) {
    console.error('Error fetching prompt:', error);
    return NextResponse.json({ error: 'Failed to fetch prompt' }, { status: 500 });
  }
}

// POST /api/prompts/[slug] - Record copy event
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const sessionCookie = request.cookies.get('session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Must login to copy' }, { status: 401 });
    }

    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie);

    // Record copy event
    await adminDb.collection('copyEvents').add({
      uid: decodedClaims.uid,
      promptId: slug,
      copiedAt: new Date(),
      client: {
        ua: request.headers.get('user-agent') || '',
        ipHash: '',
      },
    });

    // Increment copy count
    const promptRef = adminDb.collection('prompts').doc(slug);
    const promptDoc = await promptRef.get();
    const currentCopies = promptDoc.data()?.stats?.copies || 0;
    
    await promptRef.update({
      'stats.copies': currentCopies + 1,
    });

    await createAuditLog({
      actorUid: decodedClaims.uid,
      action: 'PROMPT_COPY',
      targetType: 'prompt',
      targetId: slug,
      req: request,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error recording copy:', error);
    return NextResponse.json({ error: 'Failed to record copy' }, { status: 500 });
  }
}