import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';
import { createAuditLog } from '@/lib/auditLog';

// PATCH - Update user role or status (admin only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ uid: string }> }
) {
  try {
    const { uid } = await params;
    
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

    const data = await request.json();
    const { role, status, displayName } = data;

    const userDoc = await adminDb.collection('users').doc(uid).get();
    if (!userDoc.exists) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    const oldData = userDoc.data();
    const metadata: Record<string, unknown> = {};

    if (displayName && displayName.trim()) {
      updateData.displayName = displayName.trim();
      metadata.oldDisplayName = oldData?.displayName;
      metadata.newDisplayName = displayName.trim();
    }

    if (role && ['admin', 'staff', 'user'].includes(role)) {
      updateData.role = role;
      metadata.oldRole = oldData?.role;
      metadata.newRole = role;
    }

    if (status && ['active', 'suspended'].includes(status)) {
      updateData.status = status;
      metadata.oldStatus = oldData?.status;
      metadata.newStatus = status;
    }

    await adminDb.collection('users').doc(uid).update(updateData);

    await createAuditLog({
      actorUid: decodedClaims.uid,
      action: 'USER_UPDATE',
      targetType: 'user',
      targetId: uid,
      metadata,
      req: request,
    });

    // Fetch user statistics (count from collections for accuracy)
    const [promptsSnapshot, likesSnapshot, bookmarksSnapshot] = await Promise.all([
      adminDb.collection('prompts').where('ownerUid', '==', uid).count().get(),
      adminDb.collection('likes').where('uid', '==', uid).count().get(),
      adminDb.collection('bookmarks').where('uid', '==', uid).count().get(),
    ]);

    const stats = {
      promptsCount: promptsSnapshot.data().count,
      likesCount: likesSnapshot.data().count,
      bookmarksCount: bookmarksSnapshot.data().count,
    };

    // Also update the stored stats in user document
    await adminDb.collection('users').doc(uid).update({
      promptsCount: stats.promptsCount,
      likedPromptsCount: stats.likesCount,
      bookmarkedPromptsCount: stats.bookmarksCount,
    });

    // Get updated user data
    const updatedUserDoc = await adminDb.collection('users').doc(uid).get();
    const updatedUserData = updatedUserDoc.data();

    return NextResponse.json({ 
      success: true, 
      user: {
        uid,
        displayName: updatedUserData?.displayName,
        email: updatedUserData?.email,
        role: updatedUserData?.role,
        status: updatedUserData?.status,
        photoURL: updatedUserData?.photoURL,
        createdAt: updatedUserData?.createdAt,
        updatedAt: updatedUserData?.updatedAt,
      },
      stats,
      ...updateData 
    });
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}
