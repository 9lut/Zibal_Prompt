import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';

// Helper to verify admin
async function verifyAdmin(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')?.value;
    if (!sessionCookie) return null;

    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie);
    const userDoc = await adminDb.collection('users').doc(decodedClaims.uid).get();
    const userData = userDoc.data();

    if (userData?.role !== 'admin') return null;
    return { uid: decodedClaims.uid, data: userData };
  } catch (error) {
    console.error('Admin verification error:', error);
    return null;
  }
}

// GET - Get all categories
export async function GET(request: NextRequest) {
  try {
    const admin = await verifyAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const categoriesRef = adminDb.collection('categories');
    const snapshot = await categoriesRef.orderBy('order', 'asc').get();

    const categories = snapshot.docs.map((doc) => ({
      slug: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST - Create new category
export async function POST(request: NextRequest) {
  try {
    const admin = await verifyAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, slug, icon, order, active } = body;

    // Validate required fields
    if (!name || !slug) {
      return NextResponse.json(
        { error: 'Name and slug are required' },
        { status: 400 }
      );
    }

    // Check if slug already exists
    const existingDoc = await adminDb.collection('categories').doc(slug).get();
    if (existingDoc.exists) {
      return NextResponse.json(
        { error: 'Category with this slug already exists' },
        { status: 409 }
      );
    }

    const newCategory = {
      name,
      icon: icon || '',
      order: order !== undefined ? order : 0,
      active: active !== undefined ? active : true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const docRef = adminDb.collection('categories').doc(slug);
    await docRef.set(newCategory);

    return NextResponse.json({
      success: true,
      message: 'Category created successfully',
      category: { slug, ...newCategory },
    });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
