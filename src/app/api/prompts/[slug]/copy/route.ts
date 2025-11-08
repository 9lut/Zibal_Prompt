import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import type { QueryDocumentSnapshot, DocumentData, QuerySnapshot } from 'firebase-admin/firestore';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  try {
    if (!slug) {
      return NextResponse.json(
        { error: 'Slug is required' },
        { status: 400 }
      );
    }

    const promptsRef = adminDb.collection('prompts');
    let querySnapshot = await promptsRef.where('slug', '==', slug).limit(1).get();

    if (querySnapshot.empty) {
      const docRef = promptsRef.doc(slug);
      const doc = await docRef.get();
      
      if (doc.exists) {
        querySnapshot = {
          empty: false,
          docs: [doc as QueryDocumentSnapshot<DocumentData>],
        } as QuerySnapshot<DocumentData>;
      } else {
        return NextResponse.json(
          { error: 'Prompt not found' },
          { status: 404 }
        );
      }
    }

    const promptDoc = querySnapshot.docs[0];
    const promptData = promptDoc.data();
    const newCopyCount = (promptData.stats?.copies || 0) + 1;
    
    await promptDoc.ref.update({
      'stats.copies': newCopyCount,
      'stats.lastCopiedAt': new Date().toISOString()
    });

    try {
      await adminDb.collection('copyEvents').add({
        promptSlug: slug,
        promptId: promptDoc.id,
        timestamp: new Date().toISOString(),
      });
    } catch (logError) {
      console.error('Failed to log copy event:', logError);
    }

    return NextResponse.json({
      success: true,
      copies: newCopyCount,
      message: 'Copy count incremented successfully'
    });

  } catch (error) {
    console.error('Error incrementing copy count:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
