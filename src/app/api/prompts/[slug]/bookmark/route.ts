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
    const bookmarkId = `${decodedClaims.uid}_${slug}`;

    // Check if already bookmarked
    const bookmarkDoc = await adminDb.collection('bookmarks').doc(bookmarkId).get();

    if (bookmarkDoc.exists) {
      // Remove bookmark and decrement counters
      await Promise.all([
        adminDb.collection('bookmarks').doc(bookmarkId).delete(),
        adminDb.collection('prompts').doc(slug).update({
          'stats.bookmarks': FieldValue.increment(-1),
        }),
        // Decrement user's bookmarked prompts count
        adminDb.collection('users').doc(decodedClaims.uid).update({
          bookmarkedPromptsCount: FieldValue.increment(-1),
          updatedAt: new Date(),
        }),
      ]);

      await createAuditLog({
        actorUid: decodedClaims.uid,
        action: 'UNBOOKMARK',
        targetType: 'prompt',
        targetId: slug,
        req: request,
      });

      return NextResponse.json({ bookmarked: false });
    } else {
      // Add bookmark and increment counters
      await Promise.all([
        adminDb.collection('bookmarks').doc(bookmarkId).set({
          uid: decodedClaims.uid,
          promptId: slug,
          createdAt: new Date(),
        }),
        adminDb.collection('prompts').doc(slug).update({
          'stats.bookmarks': FieldValue.increment(1),
        }),
        // Increment user's bookmarked prompts count
        adminDb.collection('users').doc(decodedClaims.uid).update({
          bookmarkedPromptsCount: FieldValue.increment(1),
          updatedAt: new Date(),
        }),
      ]);

      await createAuditLog({
        actorUid: decodedClaims.uid,
        action: 'BOOKMARK',
        targetType: 'prompt',
        targetId: slug,
        req: request,
      });

      return NextResponse.json({ bookmarked: true });
    }
  } catch (error) {
    console.error('Error toggling bookmark:', error);
    return NextResponse.json({ error: 'Failed to toggle bookmark' }, { status: 500 });
  }
}

// GET endpoint to check if user has bookmarked
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const sessionCookie = request.cookies.get('session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ bookmarked: false });
    }

    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie);
    const bookmarkId = `${decodedClaims.uid}_${slug}`;
    const bookmarkDoc = await adminDb.collection('bookmarks').doc(bookmarkId).get();

    return NextResponse.json({ bookmarked: bookmarkDoc.exists });
  } catch (error) {
    console.error('Error checking bookmark:', error);
    return NextResponse.json({ bookmarked: false });
  }
}
