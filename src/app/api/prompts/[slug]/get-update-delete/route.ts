import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const doc = await adminDb.collection('prompts').doc(slug).get();
    
    if (!doc.exists) {
      return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
    }

    const data = doc.data();
    const sessionCookie = request.cookies.get('session')?.value;
    
    // Hide body if not logged in and visibility requires login
    const promptData: Record<string, unknown> = {
      ...data,
      slug: doc.id,
      createdAt: data?.createdAt?.toDate().toISOString(),
      updatedAt: data?.updatedAt?.toDate().toISOString(),
      publishedAt: data?.publishedAt?.toDate().toISOString(),
    };

    if (!sessionCookie && data?.visibility === 'login_required') {
      promptData.body = null; // Hide body for non-authenticated users
    }

    // Increment view count
    await adminDb.collection('prompts').doc(slug).update({
      'stats.views': (data?.stats?.views || 0) + 1,
    });

    return NextResponse.json(promptData);
  } catch (error) {
    console.error('Error fetching prompt:', error);
    return NextResponse.json({ error: 'Failed to fetch prompt' }, { status: 500 });
  }
}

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

    const promptDoc = await adminDb.collection('prompts').doc(slug).get();
    const promptData = promptDoc.data();

    if (!promptData) {
      return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
    }

    // Check permissions
    const isOwner = promptData.ownerUid === decodedClaims.uid;
    const isAdmin = userData?.role === 'admin';

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const data = await request.json();
    await adminDb.collection('prompts').doc(slug).update({
      ...data,
      updatedAt: new Date(),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating prompt:', error);
    return NextResponse.json({ error: 'Failed to update prompt' }, { status: 500 });
  }
}

export async function DELETE(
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

    if (userData?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await adminDb.collection('prompts').doc(slug).delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting prompt:', error);
    return NextResponse.json({ error: 'Failed to delete prompt' }, { status: 500 });
  }
}
