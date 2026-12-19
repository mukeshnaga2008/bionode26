import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

const ADMIN_PASSWORD = process.env.BIONODE26_ADMIN_PASS;

function safeCompare(input: string, expected: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  try {
    if (!ADMIN_PASSWORD) {
      return NextResponse.json(
        { error: 'Admin password is not configured on the server (set BIONODE26_ADMIN_PASS).' },
        { status: 500 }
      );
    }

    const { password } = await req.json();

    if (typeof password === 'string' && safeCompare(password, ADMIN_PASSWORD)) {
      const response = NextResponse.json({ success: true, message: 'Authenticated successfully' });
      
      // Set secure HTTP-only cookie
      response.cookies.set('bionode26_admin_token', 'authenticated_admin_session_bionode26', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 24, // 24 hours
        path: '/',
      });

      return response;
    }

    return NextResponse.json({ error: 'Invalid admin authorization password.' }, { status: 401 });
  } catch (err: any) {
    return NextResponse.json({ error: 'Server authentication failure' }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: 'Logged out successfully' });
  response.cookies.delete('bionode26_admin_token');
  return response;
}
