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

type FirestoreQuery = ReturnType<typeof adminDb.collection>;

export async function GET(request: NextRequest) {
  try {
    const admin = await verifyAdmin(request);
    if (!admin) {
      console.log('🚫 Unauthorized access attempt to audit logs');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('✅ Admin verified:', admin.uid);

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const targetType = searchParams.get('targetType');
    const days = searchParams.get('days');
    const user = searchParams.get('user');
    
    console.log('📊 Query params:', { action, targetType, days, user });

    // Start with base query (no orderBy to avoid composite index issues)
    let query: FirestoreQuery = adminDb.collection('auditLogs');

    // Filter by action
    if (action && action !== 'all') {
      query = query.where('action', '==', action) as FirestoreQuery;
    }

    // Filter by target type
    if (targetType && targetType !== 'all') {
      query = query.where('targetType', '==', targetType) as FirestoreQuery;
    }

    // Filter by user
    if (user) {
      query = query.where('actorUid', '==', user) as FirestoreQuery;
    }

    // Filter by date range
    if (days && days !== 'all') {
      const daysAgo = new Date();
      daysAgo.setDate(daysAgo.getDate() - parseInt(days));
      // Support both 'timestamp' and 'createdAt' fields
      query = query.where('createdAt', '>=', daysAgo) as FirestoreQuery;
    }

    const snapshot = await query.get();
    console.log('📦 Fetched logs count:', snapshot.docs.length);
    
    // Get unique user IDs to fetch user info
    const userIds = new Set<string>();
    snapshot.docs.forEach(doc => {
      const actorUid = doc.data().actorUid || doc.data().userId;
      if (actorUid && actorUid !== 'system') {
        userIds.add(actorUid);
      }
    });

    // Fetch user names in parallel
    const userDataMap: Record<string, { name: string; email: string }> = {};
    if (userIds.size > 0) {
      const userPromises = Array.from(userIds).map(async (uid) => {
        try {
          const userDoc = await adminDb.collection('users').doc(uid).get();
          if (userDoc.exists) {
            const data = userDoc.data();
            userDataMap[uid] = {
              name: data?.name || data?.displayName || data?.email?.split('@')[0] || `User-${uid.substring(0, 6)}`,
              email: data?.email || ''
            };
          } else {
            // User doesn't exist, use UID
            userDataMap[uid] = {
              name: `User-${uid.substring(0, 6)}`,
              email: ''
            };
          }
        } catch (error) {
          console.error(`Error fetching user ${uid}:`, error);
        }
      });
      await Promise.all(userPromises);
    }
    
    // Sort in memory by timestamp/createdAt desc and limit to 100
    const logs = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        // Support both timestamp and createdAt fields
        const timestamp = data.timestamp?.toDate?.() || data.createdAt?.toDate?.() || new Date();
        const actorUid = data.actorUid || data.userId || 'system';
        
        return {
          id: doc.id,
          ...data,
          timestamp,
          // Map actorUid to userId for frontend compatibility
          userId: actorUid,
          userName: actorUid === 'system' 
            ? 'System' 
            : userDataMap[actorUid]?.name || `User-${actorUid.substring(0, 6)}`,
          userEmail: actorUid === 'system' ? '' : userDataMap[actorUid]?.email || '',
        };
      })
      .sort((a, b) => {
        const timeA = new Date(a.timestamp).getTime();
        const timeB = new Date(b.timestamp).getTime();
        return timeB - timeA; // desc order
      })
      .slice(0, 100);

    console.log('✅ Returning logs:', logs.length);
    return NextResponse.json(logs);
  } catch (error) {
    console.error('❌ Error fetching audit logs:', error);
    // Return detailed error for debugging
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
