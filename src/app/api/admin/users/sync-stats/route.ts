import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';
import { createAuditLog } from '@/lib/auditLog';

// POST - Sync user statistics (admin only)
export async function POST(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie);
    const adminDoc = await adminDb.collection('users').doc(decodedClaims.uid).get();
    const adminData = adminDoc.data();

    if (!adminData || adminData.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get all users
    const usersSnapshot = await adminDb.collection('users').get();
    let syncedCount = 0;
    let errorCount = 0;

    // Process each user
    for (const userDoc of usersSnapshot.docs) {
      try {
        const uid = userDoc.id;

        // Count prompts, likes, and bookmarks
        const [promptsSnapshot, likesSnapshot, bookmarksSnapshot] = await Promise.all([
          adminDb.collection('prompts').where('ownerUid', '==', uid).count().get(),
          adminDb.collection('likes').where('uid', '==', uid).count().get(),
          adminDb.collection('bookmarks').where('uid', '==', uid).count().get(),
        ]);

        const stats = {
          promptsCount: promptsSnapshot.data().count,
          likedPromptsCount: likesSnapshot.data().count,
          bookmarkedPromptsCount: bookmarksSnapshot.data().count,
          updatedAt: new Date(),
        };

        // Update user document with stats
        await adminDb.collection('users').doc(uid).update(stats);
        syncedCount++;
      } catch (error) {
        console.error(`Error syncing stats for user ${userDoc.id}:`, error);
        errorCount++;
      }
    }

    // Create audit log
    await createAuditLog({
      actorUid: decodedClaims.uid,
      action: 'USER_STATS_SYNC',
      targetType: 'system',
      targetId: null,
      metadata: {
        totalUsers: usersSnapshot.size,
        syncedCount,
        errorCount,
      },
      req: request,
    });

    return NextResponse.json({
      success: true,
      totalUsers: usersSnapshot.size,
      syncedCount,
      errorCount,
      message: `Synced stats for ${syncedCount} users${errorCount > 0 ? ` (${errorCount} errors)` : ''}`,
    });
  } catch (error) {
    console.error('Error syncing user stats:', error);
    return NextResponse.json({ error: 'Failed to sync user stats' }, { status: 500 });
  }
}
