import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';
import { createAuditLog } from '@/lib/auditLog';
import { FieldValue } from 'firebase-admin/firestore';

export async function POST(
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
    const likeId = `${decodedClaims.uid}_${slug}`;

    // Check if already liked
    const likeDoc = await adminDb.collection('likes').doc(likeId).get();

    if (likeDoc.exists) {
      // Unlike: delete like document and decrement counters
      await Promise.all([
        adminDb.collection('likes').doc(likeId).delete(),
        adminDb.collection('prompts').doc(slug).update({
          'stats.likes': FieldValue.increment(-1),
        }),
        // Decrement user's liked prompts count
        adminDb.collection('users').doc(decodedClaims.uid).update({
          likedPromptsCount: FieldValue.increment(-1),
          updatedAt: new Date(),
        }),
      ]);

      await createAuditLog({
        actorUid: decodedClaims.uid,
        action: 'UNLIKE',
        targetType: 'prompt',
        targetId: slug,
        req: request,
      });

      return NextResponse.json({ liked: false });
    } else {
      // Like: create like document and increment counters
      await Promise.all([
        adminDb.collection('likes').doc(likeId).set({
          uid: decodedClaims.uid,
          promptId: slug,
          createdAt: new Date(),
        }),
        adminDb.collection('prompts').doc(slug).update({
          'stats.likes': FieldValue.increment(1),
        }),
        // Increment user's liked prompts count
        adminDb.collection('users').doc(decodedClaims.uid).update({
          likedPromptsCount: FieldValue.increment(1),
          updatedAt: new Date(),
        }),
      ]);

      await createAuditLog({
        actorUid: decodedClaims.uid,
        action: 'LIKE',
        targetType: 'prompt',
        targetId: slug,
        req: request,
      });

      return NextResponse.json({ liked: true });
    }
  } catch (error) {
    console.error('Error toggling like:', error);
    return NextResponse.json({ error: 'Failed to toggle like' }, { status: 500 });
  }
}

// GET endpoint to check if user has liked
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const sessionCookie = request.cookies.get('session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ liked: false });
    }

    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie);
    const likeId = `${decodedClaims.uid}_${slug}`;
    const likeDoc = await adminDb.collection('likes').doc(likeId).get();

    return NextResponse.json({ liked: likeDoc.exists });
  } catch (error) {
    console.error('Error checking like:', error);
    return NextResponse.json({ liked: false });
  }
}
