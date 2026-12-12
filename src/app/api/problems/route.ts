import { NextResponse } from 'next/server';
import { getAllProblems } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const problems = getAllProblems();
    return NextResponse.json({ success: true, problems });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
