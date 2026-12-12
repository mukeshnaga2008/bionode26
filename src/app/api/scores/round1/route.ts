import { NextRequest, NextResponse } from 'next/server';
import { getRound1Scores, saveRound1Score, checkAndUpdateRound1Progress, unlockRound1Score } from '@/lib/db';
import { eventBus } from '@/lib/events';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const scores = getRound1Scores();
    const progress = checkAndUpdateRound1Progress();
    return NextResponse.json({ success: true, scores, progress });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (body.action === 'UNLOCK') {
      const unlocked = unlockRound1Score(body.team_id, body.judge_id || 'Jury', body.reason || 'Jury requested edit access');
      eventBus.broadcast('ROUND1_SCORE_UNLOCKED', { team_id: body.team_id });
      const progress = checkAndUpdateRound1Progress();
      return NextResponse.json({ success: true, score: unlocked, progress });
    }

    const score = saveRound1Score({
      ...body,
      allow_edit: body.allow_edit ?? true, // Always allow jury edit access
    });

    if (body.finalize) {
      eventBus.broadcast('ROUND1_SCORE_FINALIZED', { team_id: score.team_id, total: score.total_score });
    }

    const progress = checkAndUpdateRound1Progress();
    return NextResponse.json({ success: true, score, progress });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
