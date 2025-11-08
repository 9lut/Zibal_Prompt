import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';
import { createAuditLog } from '@/lib/auditLog';
import type { Query } from 'firebase-admin/firestore';

// POST - Create a new report
export async function POST(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')?.value;
    
    const data = await request.json();
    const { type, targetId, reason, detail } = data;

    if (!type || !targetId || !reason) {
      return NextResponse.json(
        { error: 'Missing required fields: type, targetId, reason' },
        { status: 400 }
      );
    }

    let reporterUid: string | null = null;

    if (sessionCookie) {
      try {
        const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie);
        reporterUid = decodedClaims.uid;
      } catch {
        // Anonymous report is OK
        console.log('Anonymous report');
      }
    }

    const reportData = {
      type,
      targetId,
      reason,
      detail: detail || '',
      reporterUid,
      createdAt: new Date(),
      status: 'open',
      handledBy: null,
      handledAt: null,
    };

    const reportRef = await adminDb.collection('reports').add(reportData);

    await createAuditLog({
      actorUid: reporterUid || 'anonymous',
      action: 'REPORT_CREATE',
      targetType: type,
      targetId,
      metadata: { reason, reportId: reportRef.id },
      req: request,
    });

    return NextResponse.json({ success: true, reportId: reportRef.id });
  } catch (error) {
    console.error('Error creating report:', error);
    return NextResponse.json({ error: 'Failed to create report' }, { status: 500 });
  }
}

// GET - List all reports (admin only)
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
    const status = searchParams.get('status');

    let query: Query = adminDb.collection('reports').orderBy('createdAt', 'desc');

    if (status) {
      query = query.where('status', '==', status);
    }

    const snapshot = await query.limit(100).get();
    const reports = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate().toISOString(),
      handledAt: doc.data().handledAt?.toDate().toISOString() || null,
    }));

    return NextResponse.json(reports);
  } catch (error) {
    console.error('Error fetching reports:', error);
    return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 });
  }
}
