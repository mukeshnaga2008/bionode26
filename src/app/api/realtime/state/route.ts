import { NextResponse } from 'next/server';
import { getEventState, checkAndUpdateRound1Progress, checkAndUpdateRound2Progress } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const state = getEventState();
    const r1Progress = checkAndUpdateRound1Progress();
    const r2Progress = checkAndUpdateRound2Progress();

    return NextResponse.json({
      success: true,
      state,
      progress: {
        round1: r1Progress,
        round2: r2Progress,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
