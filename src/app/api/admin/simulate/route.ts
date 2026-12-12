import { NextRequest, NextResponse } from 'next/server';
import { simulateRound1Scores, simulateRound2Scores, resetToSeedData } from '@/lib/db';
import { eventBus } from '@/lib/events';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, admin_user = 'ADMIN' } = body;

    if (action === 'SIMULATE_ROUND1') {
      simulateRound1Scores(admin_user);
      eventBus.broadcast('ROUND1_SCORE_FINALIZED', { simulated: true });
      return NextResponse.json({ success: true, message: 'All 45 Round 1 scores successfully simulated and finalized.' });
    }

    if (action === 'SIMULATE_ROUND2') {
      simulateRound2Scores(admin_user);
      eventBus.broadcast('ROUND2_SCORE_FINALIZED', { simulated: true });
      return NextResponse.json({ success: true, message: 'All 45 Round 2 scores successfully simulated, finalized, and cumulative rankings calculated.' });
    }

    if (action === 'RESET_DATABASE') {
      resetToSeedData(admin_user);
      eventBus.broadcast('DATABASE_RESET', {});
      return NextResponse.json({ success: true, message: 'Database reset to initial 45 competition teams seed.' });
    }

    return NextResponse.json({ success: false, error: 'Unknown simulation action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
