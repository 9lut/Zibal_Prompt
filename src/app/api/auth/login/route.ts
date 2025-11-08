import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebaseAdmin';
import { createAuditLog } from '@/lib/auditLog';

export async function POST(request: NextRequest) {
  try {
    console.log('Login API called');
    const { idToken } = await request.json();
    console.log('ID Token received, verifying...');

    const decodedToken = await adminAuth.verifyIdToken(idToken);
    const uid = decodedToken.uid;
    console.log('Token verified for user:', uid);

    // Create session cookie (5 days)
    const expiresIn = 60 * 60 * 24 * 5 * 1000;
    const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });
    console.log('Session cookie created');

    // Check if user exists in Firestore
    const userDoc = await adminDb.collection('users').doc(uid).get();
    
    if (!userDoc.exists) {
      console.log('Creating new user in Firestore...');
      // Create new user
      await adminDb.collection('users').doc(uid).set({
        uid,
        email: decodedToken.email,
        displayName: decodedToken.name || '',
        photoURL: decodedToken.picture || '',
        role: 'user',
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log('User created successfully');
    } else {
      console.log('User already exists');
    }

    // Audit log
    try {
      await createAuditLog({
        actorUid: uid,
        action: 'LOGIN',
        targetType: 'user',
        targetId: uid,
        req: request,
      });
      console.log('Audit log created');
    } catch (auditError) {
      console.error('Failed to create audit log:', auditError);
      // Don't fail login if audit log fails
    }

    const response = NextResponse.json({ success: true });
    response.cookies.set('session', sessionCookie, {
      maxAge: expiresIn,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      sameSite: 'lax',
    });

    console.log('Login successful');
    return response;
  } catch (error) {
    console.error('Login error details:', error);
    return NextResponse.json({ 
      error: 'Login failed', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 401 });
  }
}
