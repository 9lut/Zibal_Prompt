import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import type { QueryDocumentSnapshot, DocumentData } from 'firebase-admin/firestore';

export async function GET() {
  try {
    const snapshot = await adminDb
      .collection('categories')
      .where('active', '==', true)
      .get();

    // Sort in memory instead of using Firestore orderBy to avoid index requirement
    const categories = snapshot.docs
      .map((doc: QueryDocumentSnapshot<DocumentData>) => ({
        slug: doc.id,
        ...doc.data(),
      }))
      .sort((a: Record<string, unknown>, b: Record<string, unknown>) => 
        ((a.order as number) || 0) - ((b.order as number) || 0)
      );

    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}
