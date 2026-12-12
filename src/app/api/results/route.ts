import { NextRequest, NextResponse } from 'next/server';
import { getEventState, getFinalResults, getRound1Scores, getAllTeams } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get('scope'); // 'admin' or 'public'
    const state = getEventState();

    const isAdmin = scope === 'admin';

    // Round 1 Scores — Always include all teams that have been evaluated
    const allR1 = getRound1Scores();
    const round1Results = allR1
      .filter((s) => s.total_score > 0 || s.status === 'FINALIZED')
      .map((s) => ({
        team_id: s.team_id,
        team_name: s.team_name,
        problem_id: s.problem_id,
        problem_title: s.problem_title,
        track: s.track,
        department: (s as any).department,
        total_score: s.total_score,
        status: s.status,
        finalized_at: s.finalized_at,
      }))
      .sort((a, b) => b.total_score - a.total_score);

    // Final Cumulative Results — Always compute latest ranking
    const finalResults = getFinalResults(true);

    const isR1LiveOrPublished = Boolean(state.round1_published || round1Results.length > 0);
    const isFinalLiveOrPublished = Boolean(state.final_results_published || finalResults.some((f) => f.final_score > 0));

    return NextResponse.json({
      success: true,
      eventState: {
        publication_state: state.publication_state,
        round1_published: isR1LiveOrPublished,
        round1_published_at: state.round1_published_at,
        final_results_published: isFinalLiveOrPublished,
        final_results_published_at: state.final_results_published_at,
      },
      round1: {
        published: isR1LiveOrPublished,
        results: round1Results,
        top3: round1Results.slice(0, 3),
        totalEvaluated: round1Results.length,
      },
      final: {
        published: isFinalLiveOrPublished,
        results: finalResults,
        top3: finalResults.slice(0, 3),
        totalEvaluated: finalResults.filter((f) => f.final_score > 0).length,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
