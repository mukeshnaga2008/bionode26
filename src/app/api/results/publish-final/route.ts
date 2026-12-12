import { NextRequest, NextResponse } from 'next/server';
import { publishFinalResults } from '@/lib/db';
import { eventBus } from '@/lib/events';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const adminUser = body.admin_user || 'SUPER_ADMIN';

    const updatedState = publishFinalResults(adminUser);

    // Broadcast official event immediately across all SSE connected displays
    eventBus.broadcast('FINAL_RESULTS_PUBLISHED', {
      state: updatedState,
      timestamp: updatedState.final_results_published_at,
    });

    // Trigger display scene change to FINAL_REVEAL
    eventBus.broadcast('DISPLAY_SCENE_CHANGE', {
      scene: 'FINAL_REVEAL',
    });

    return NextResponse.json({
      success: true,
      message: 'Final results announced successfully. Grand Champion live reveal activated.',
      state: updatedState,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
