import { NextRequest, NextResponse } from 'next/server';
import { getTeamById, getRound1ScoreByTeam, getRound2ScoreByTeam, getFinalResults, getEventState } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, context: { params: Promise<{ teamId: string }> }) {
  try {
    const { teamId } = await context.params;
    const team = getTeamById(teamId);
    if (!team) {
      return NextResponse.json({ success: false, error: 'Team not found' }, { status: 404 });
    }

    const state = getEventState();

    // Always fetch live evaluated scores for the team
    const r1Score = getRound1ScoreByTeam(team.team_id);
    const r2Score = getRound2ScoreByTeam(team.team_id);
    const allFinal = getFinalResults(true);
    const finalResult = allFinal.find((f) => f.team_id === team.team_id) || null;

    // Public criteria breakdown
    const publicR1 = r1Score ? {
      problem_understanding: r1Score.problem_understanding,
      biological_input: r1Score.biological_input,
      methodology: r1Score.methodology,
      initial_insight: r1Score.initial_insight,
      innovation: r1Score.innovation,
      communication: r1Score.communication,
      total_score: r1Score.total_score,
      status: r1Score.status,
    } : null;

    const publicR2 = r2Score ? {
      problem_understanding: r2Score.problem_understanding,
      biological_data: r2Score.biological_data,
      analysis: r2Score.analysis,
      biological_insight: r2Score.biological_insight,
      innovation: r2Score.innovation,
      prototype: r2Score.prototype,
      impact: r2Score.impact,
      presentation: r2Score.presentation,
      total_score: r2Score.total_score,
      status: r2Score.status,
    } : null;

    return NextResponse.json({
      success: true,
      team,
      round1: publicR1,
      round2: publicR2,
      finalResult,
      eventState: {
        round1_published: Boolean(state.round1_published || publicR1 !== null),
        final_results_published: Boolean(state.final_results_published || (publicR1 && publicR2)),
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
