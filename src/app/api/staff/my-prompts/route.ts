import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';
import type { QueryDocumentSnapshot, DocumentData } from 'firebase-admin/firestore';

// GET - List my prompts (staff only)
export async function GET(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie);
    const userDoc = await adminDb.collection('users').doc(decodedClaims.uid).get();
    const userData = userDoc.data();

    if (!userData || !['admin', 'staff'].includes(userData.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    console.log('Fetching prompts for user:', decodedClaims.uid);

    // Query without orderBy to avoid composite index requirement
    const snapshot = await adminDb
      .collection('prompts')
      .where('ownerUid', '==', decodedClaims.uid)
      .get();

    console.log('Found prompts count:', snapshot.docs.length);

    const prompts = snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      ...doc.data(),
      slug: doc.id,
      createdAt: doc.data().createdAt?.toDate().toISOString(),
      updatedAt: doc.data().updatedAt?.toDate().toISOString(),
      publishedAt: doc.data().publishedAt?.toDate().toISOString() || null,
    }));

    // Sort in memory by createdAt descending
    prompts.sort((a: Record<string, unknown>, b: Record<string, unknown>) => {
      const dateA = a.createdAt ? new Date(a.createdAt as string).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt as string).getTime() : 0;
      return dateB - dateA; // desc order
    });

    return NextResponse.json(prompts);
  } catch (error) {
    console.error('Error fetching my prompts:', error);
    return NextResponse.json({ error: 'Failed to fetch prompts' }, { status: 500 });
  }
}
