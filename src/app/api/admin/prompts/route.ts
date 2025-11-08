import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';
import type { QueryDocumentSnapshot, DocumentData } from 'firebase-admin/firestore';

// Helper to verify admin
async function verifyAdmin(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')?.value;
    if (!sessionCookie) {
      return null;
    }

    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie);
    const userDoc = await adminDb.collection('users').doc(decodedClaims.uid).get();
    const userData = userDoc.data();
    
    if (userData?.role !== 'admin') {
      return null;
    }

    return { uid: decodedClaims.uid, data: userData };
  } catch (error) {
    console.error('Admin verification error:', error);
    return null;
  }
}

// Generate slug from title
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

// GET - List all prompts (admin only)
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
    const status = searchParams.get('status'); // draft, review, published, rejected

    type FirestoreQuery = ReturnType<typeof adminDb.collection>;
    let query: FirestoreQuery = adminDb.collection('prompts');

    if (status) {
      // Query with status filter only (no orderBy to avoid index requirement)
      query = query.where('status', '==', status) as FirestoreQuery;
    } else {
      // Query all with orderBy
      query = query.orderBy('createdAt', 'desc') as FirestoreQuery;
    }

    const snapshot = await query.limit(100).get();
    
    // Fetch owner information for each prompt
    const promptsWithOwner = await Promise.all(
      snapshot.docs.map(async (doc: QueryDocumentSnapshot<DocumentData>) => {
        const promptData = doc.data();
        
        // Get owner user data
        let ownerData = null;
        if (promptData.ownerUid) {
          try {
            const ownerDoc = await adminDb.collection('users').doc(promptData.ownerUid).get();
            if (ownerDoc.exists) {
              const owner = ownerDoc.data();
              ownerData = {
                name: owner?.displayName || owner?.email || 'Unknown',
                email: owner?.email,
                photoURL: owner?.photoURL,
              };
            }
          } catch (error) {
            console.error('Error fetching owner:', error);
          }
        }
        
        return {
          ...promptData,
          slug: doc.id,
          createdAt: promptData.createdAt?.toDate().toISOString(),
          updatedAt: promptData.updatedAt?.toDate().toISOString(),
          publishedAt: promptData.publishedAt?.toDate().toISOString() || null,
          owner: ownerData,
        };
      })
    );

    // Sort in memory if status filter is applied
    if (status) {
      promptsWithOwner.sort((a: Record<string, unknown>, b: Record<string, unknown>) => {
        const dateA = new Date(a.createdAt as string).getTime();
        const dateB = new Date(b.createdAt as string).getTime();
        return dateB - dateA; // Descending order
      });
    }

    return NextResponse.json(promptsWithOwner);
  } catch (error) {
    console.error('Error fetching admin prompts:', error);
    return NextResponse.json({ error: 'Failed to fetch prompts' }, { status: 500 });
  }
}

// POST - Create new prompt (admin only)
export async function POST(request: NextRequest) {
  try {
    const admin = await verifyAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, content, excerpt, profession, tags } = body;

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
    }

    // Generate slug
    const baseSlug = generateSlug(title);
    let slug = baseSlug;
    let counter = 1;

    // Check if slug exists
    const promptsRef = adminDb.collection('prompts');
    let exists = true;
    while (exists) {
      const docRef = promptsRef.doc(slug);
      const docSnap = await docRef.get();
      if (!docSnap.exists) {
        exists = false;
      } else {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }
    }

    // Convert to arrays for consistency with existing structure
    const professionSlugs = profession ? [profession] : [];
    const tagSlugs = tags && Array.isArray(tags) ? tags : [];

    const newPrompt = {
      slug,
      title,
      body: content, // API เดิมใช้ body ไม่ใช่ content
      excerpt: excerpt || '',
      language: 'th',
      professionSlugs, // ใช้ array ตามโครงสร้างเดิม
      tagSlugs, // ใช้ array ตามโครงสร้างเดิม
      visibility: 'login_required',
      ownerUid: admin.uid,
      status: 'published', // Admin creates prompt as published
      rejectReason: null,
      versions: 1,
      stats: {
        views: 0,
        copies: 0,
        likes: 0,
        bookmarks: 0,
      },
      monetize: { creditShare: 0, paywall: 'login' },
      createdAt: new Date(),
      updatedAt: new Date(),
      publishedAt: new Date(),
      coverImagePath: null,
    };

    const docRef = promptsRef.doc(slug);
    await docRef.set(newPrompt);

    return NextResponse.json({ 
      success: true, 
      message: 'Prompt created successfully',
      slug,
      id: slug 
    });
  } catch (error) {
    console.error('Error creating prompt:', error);
    return NextResponse.json({ error: 'Failed to create prompt' }, { status: 500 });
  }
}

