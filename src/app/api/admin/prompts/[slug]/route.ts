import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';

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

// GET - Get single prompt by slug
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const promptsRef = adminDb.collection('prompts');
    
    // Try to find by slug field first
    const snapshot = await promptsRef.where('slug', '==', slug).limit(1).get();
    
    // If not found, try by document ID
    if (snapshot.empty) {
      const docRef = promptsRef.doc(slug);
      const docSnap = await docRef.get();
      
      if (!docSnap.exists) {
        return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
      }
      
      const data = docSnap.data()!;
      const prompt = {
        id: docSnap.id,
        slug: data.slug || docSnap.id,
        title: data.title,
        content: data.content,
        excerpt: data.excerpt,
        status: data.status || 'draft',
        category: data.category,
        profession: data.profession,
        tags: data.tags,
        owner: data.owner,
        stats: data.stats || { views: 0, copies: 0, bookmarks: 0 },
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
        rejectReason: data.rejectReason,
        approvedBy: data.approvedBy,
        approvedAt: data.approvedAt,
        rejectedBy: data.rejectedBy,
        rejectedAt: data.rejectedAt,
      };
      
      return NextResponse.json(prompt);
    }

    const doc = snapshot.docs[0];
    const data = doc.data();

    const prompt = {
      id: doc.id,
      slug: data.slug,
      title: data.title,
      content: data.content,
      excerpt: data.excerpt,
      status: data.status || 'draft',
      category: data.category,
      profession: data.profession,
      tags: data.tags,
      owner: data.owner,
      stats: data.stats || { views: 0, copies: 0, bookmarks: 0 },
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
      rejectReason: data.rejectReason,
      approvedBy: data.approvedBy,
      approvedAt: data.approvedAt,
      rejectedBy: data.rejectedBy,
      rejectedAt: data.rejectedAt,
    };

    return NextResponse.json(prompt);
  } catch (error) {
    console.error('Error fetching prompt:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// PATCH - Update prompt status or content
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const admin = await verifyAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { status, rejectReason, title, content, excerpt, profession, tags } = body;

    const promptsRef = adminDb.collection('prompts');
    
    // Try to find by slug field first
    const snapshot = await promptsRef.where('slug', '==', slug).limit(1).get();
    let docRef;
    
    // If not found, try by document ID
    if (snapshot.empty) {
      docRef = promptsRef.doc(slug);
      const docSnap = await docRef.get();
      
      if (!docSnap.exists) {
        return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
      }
    } else {
      docRef = snapshot.docs[0].ref;
    }

    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    const adminInfo = {
      uid: admin.uid,
      name: admin.data?.name || 'Admin',
      email: admin.data?.email || 'admin@zibal.com',
    };

    // Update status if provided
    if (status) {
      updateData.status = status;

      if (status === 'published') {
        updateData.approvedBy = adminInfo;
        updateData.approvedAt = new Date();
        // Clear reject info if re-approving
        updateData.rejectReason = null;
        updateData.rejectedBy = null;
        updateData.rejectedAt = null;
      } else if (status === 'rejected' && rejectReason) {
        updateData.rejectReason = rejectReason;
        updateData.rejectedBy = adminInfo;
        updateData.rejectedAt = new Date();
        // Clear approve info if re-rejecting
        updateData.approvedBy = null;
        updateData.approvedAt = null;
      }
    }

    // Update content if provided
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.body = content; // ใช้ body ตามโครงสร้างเดิม
    if (excerpt !== undefined) updateData.excerpt = excerpt;
    if (profession !== undefined) {
      // Convert single value to array
      updateData.professionSlugs = [profession];
    }
    if (tags !== undefined) {
      // Ensure tags is array
      updateData.tagSlugs = Array.isArray(tags) ? tags : [];
    }

    await docRef.update(updateData);

    return NextResponse.json({ success: true, message: 'Prompt updated successfully' });
  } catch (error) {
    console.error('Error updating prompt:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// PUT - Full update (alias for PATCH for frontend compatibility)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  // Pass the Promise directly, PATCH will await it
  return PATCH(request, { params });
}

// DELETE - Delete prompt
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const admin = await verifyAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const promptsRef = adminDb.collection('prompts');
    
    // Try to find by slug field first
    const snapshot = await promptsRef.where('slug', '==', slug).limit(1).get();
    
    // If not found, try to find by document ID
    if (snapshot.empty) {
      const docRef = promptsRef.doc(slug);
      const docSnap = await docRef.get();
      
      if (docSnap.exists) {
        await docRef.delete();
        return NextResponse.json({ success: true, message: 'Prompt deleted successfully' });
      }
      
      return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
    }

    const doc = snapshot.docs[0];
    await doc.ref.delete();

    return NextResponse.json({ success: true, message: 'Prompt deleted successfully' });
  } catch (error) {
    console.error('Error deleting prompt:', error);
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}
