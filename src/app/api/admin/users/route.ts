import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';
import type { QueryDocumentSnapshot, DocumentData } from 'firebase-admin/firestore';

// GET - List all users (admin only)
export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const status = searchParams.get('status');

    let query = adminDb.collection('users').orderBy('createdAt', 'desc');

    if (role) {
      query = query.where('role', '==', role) as ReturnType<typeof query.where>;
    }
    if (status) {
      query = query.where('status', '==', status) as ReturnType<typeof query.where>;
    }

    const snapshot = await query.limit(200).get();
    
    // Map users with stats (try to use stored stats first, fallback to counting)
    const usersWithStats = await Promise.all(
      snapshot.docs.map(async (doc: QueryDocumentSnapshot<DocumentData>) => {
        const uid = doc.id;
        const userData = doc.data();
        
        // Check if user has stored stats
        const hasStoredStats = 
          typeof userData.promptsCount === 'number' &&
          typeof userData.likedPromptsCount === 'number' &&
          typeof userData.bookmarkedPromptsCount === 'number';

        let stats;
        
        if (hasStoredStats) {
          // Use stored stats (faster)
          stats = {
            promptsCount: userData.promptsCount,
            likesCount: userData.likedPromptsCount,
            bookmarksCount: userData.bookmarkedPromptsCount,
          };
        } else {
          // Fallback: count from collections (slower, for old data)
          const [promptsSnapshot, likesSnapshot, bookmarksSnapshot] = await Promise.all([
            adminDb.collection('prompts').where('ownerUid', '==', uid).count().get(),
            adminDb.collection('likes').where('uid', '==', uid).count().get(),
            adminDb.collection('bookmarks').where('uid', '==', uid).count().get(),
          ]);
          
          stats = {
            promptsCount: promptsSnapshot.data().count,
            likesCount: likesSnapshot.data().count,
            bookmarksCount: bookmarksSnapshot.data().count,
          };
        }
        
        return {
          ...userData,
          uid: doc.id,
          createdAt: userData.createdAt?.toDate().toISOString(),
          updatedAt: userData.updatedAt?.toDate().toISOString(),
          stats,
        };
      })
    );

    return NextResponse.json(usersWithStats);
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}
