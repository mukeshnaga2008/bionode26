import { NextRequest, NextResponse } from 'next/server';
import { getAllRegistrations, updateRegistrationStatus, deleteRegistration } from '@/lib/db';

function isAuthenticated(req: NextRequest): boolean {
  const token = req.cookies.get('bionode26_admin_token')?.value;
  return token === 'authenticated_admin_session_bionode26';
}

export async function GET(req: NextRequest) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized. Admin authentication required.' }, { status: 401 });
  }

  try {
    const data = getAllRegistrations();
    return NextResponse.json({ success: true, ...data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch registrations.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    const { id, status } = await req.json();
    if (!id || !['REGISTERED', 'VERIFIED', 'CANCELLED'].includes(status)) {
      return NextResponse.json({ error: 'Invalid ID or status value.' }, { status: 400 });
    }

    const updated = updateRegistrationStatus(id, status);
    return NextResponse.json({ success: true, registration: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update registration.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));
    if (!id) {
      return NextResponse.json({ error: 'ID parameter required.' }, { status: 400 });
    }

    deleteRegistration(id);
    return NextResponse.json({ success: true, message: 'Registration deleted successfully.' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete registration.' }, { status: 500 });
  }
}
