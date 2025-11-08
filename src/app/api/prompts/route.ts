import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';
import { createAuditLog } from '@/lib/auditLog';
import type { QueryDocumentSnapshot, DocumentData } from 'firebase-admin/firestore';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const tag = searchParams.get('tag');

    let query = adminDb.collection('prompts').where('status', '==', 'published');

    if (category) {
      query = query.where('professionSlugs', 'array-contains', category);
    }
    if (tag) {
      query = query.where('tagSlugs', 'array-contains', tag);
    }

    const snapshot = await query.limit(50).get();
    const prompts = snapshot.docs
      .map((doc: QueryDocumentSnapshot<DocumentData>) => ({
        ...doc.data(),
        slug: doc.id,
        createdAt: doc.data().createdAt?.toDate().toISOString(),
        updatedAt: doc.data().updatedAt?.toDate().toISOString(),
        publishedAt: doc.data().publishedAt?.toDate().toISOString(),
      }))
      // Sort in memory to avoid composite index requirement
      .sort((a: Record<string, unknown>, b: Record<string, unknown>) => {
        const aTime = a.publishedAt ? new Date(a.publishedAt as string).getTime() : 0;
        const bTime = b.publishedAt ? new Date(b.publishedAt as string).getTime() : 0;
        return bTime - aTime; // desc order
      });

    return NextResponse.json(prompts);
  } catch (error) {
    console.error('Error fetching prompts:', error);
    return NextResponse.json({ error: 'Failed to fetch prompts' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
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

    const data = await request.json();
    const slug = data.slug || `prompt-${Date.now()}`;

    const promptData = {
      title: data.title,
      excerpt: data.excerpt,
      body: data.body,
      language: data.language || 'th',
      professionSlugs: data.professionSlugs || [],
      tagSlugs: data.tagSlugs || [],
      visibility: data.visibility || 'login_required',
      ownerUid: decodedClaims.uid,
      status: userData.role === 'admin' ? 'published' : 'review',
      rejectReason: null,
      versions: 1,
      stats: { views: 0, copies: 0, likes: 0, bookmarks: 0 },
      monetize: { creditShare: 0, paywall: 'login' },
      createdAt: new Date(),
      updatedAt: new Date(),
      publishedAt: userData.role === 'admin' ? new Date() : null,
      coverImagePath: data.coverImagePath || null,
    };

    await adminDb.collection('prompts').doc(slug).set(promptData);

    await createAuditLog({
      actorUid: decodedClaims.uid,
      action: 'PROMPT_CREATE',
      targetType: 'prompt',
      targetId: slug,
      metadata: { title: data.title },
      req: request,
    });

    return NextResponse.json({ success: true, slug });
  } catch (error) {
    console.error('Error creating prompt:', error);
    return NextResponse.json({ error: 'Failed to create prompt' }, { status: 500 });
  }
}
