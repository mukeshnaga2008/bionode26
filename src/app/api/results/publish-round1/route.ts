import { NextRequest, NextResponse } from 'next/server';
import { publishRound1Results } from '@/lib/db';
import { eventBus } from '@/lib/events';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const adminUser = body.admin_user || 'SUPER_ADMIN';

    const updatedState = publishRound1Results(adminUser);

    // Broadcast official event immediately across all SSE connected displays
    eventBus.broadcast('ROUND1_RESULTS_PUBLISHED', {
      state: updatedState,
      timestamp: updatedState.round1_published_at,
    });

    // Also trigger display scene change to ROUND1_REVEAL
    eventBus.broadcast('DISPLAY_SCENE_CHANGE', {
      scene: 'ROUND1_REVEAL',
    });

    return NextResponse.json({
      success: true,
      message: 'Round 1 results published successfully. Live display reveal activated.',
      state: updatedState,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
