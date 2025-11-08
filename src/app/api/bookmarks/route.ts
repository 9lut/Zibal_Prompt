import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';

// GET - List user's bookmarked prompts
export async function GET(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie);

    // Get all bookmarks for this user (without orderBy to avoid composite index requirement)
    const bookmarksSnapshot = await adminDb
      .collection('bookmarks')
      .where('uid', '==', decodedClaims.uid)
      .get();

    // Sort in memory by createdAt
    const bookmarkDocs = bookmarksSnapshot.docs.sort((a, b) => {
      const dateA = a.data().createdAt?.toDate().getTime() || 0;
      const dateB = b.data().createdAt?.toDate().getTime() || 0;
      return dateB - dateA; // desc order
    });

    const promptIds = bookmarkDocs.map(doc => doc.data().promptId);

    if (promptIds.length === 0) {
      return NextResponse.json([]);
    }

    // Get prompt details for each bookmarked prompt
    const promptsPromises = promptIds.map(id => adminDb.collection('prompts').doc(id).get());
    const promptDocs = await Promise.all(promptsPromises);

    const prompts = promptDocs
      .filter(doc => doc.exists)
      .map((doc) => ({
        ...doc.data(),
        slug: doc.id,
        createdAt: doc.data()?.createdAt?.toDate().toISOString(),
        updatedAt: doc.data()?.updatedAt?.toDate().toISOString(),
        publishedAt: doc.data()?.publishedAt?.toDate().toISOString() || null,
      }));

    return NextResponse.json(prompts);
  } catch (error) {
    console.error('Error fetching bookmarks:', error);
    return NextResponse.json({ error: 'Failed to fetch bookmarks' }, { status: 500 });
  }
}
