import { NextRequest, NextResponse } from 'next/server';
import { updateEventState, getEventState } from '@/lib/db';
import { eventBus } from '@/lib/events';
import { DisplayScene } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, scene, emergency, emergency_message, sound_enabled, admin_user = 'DISPLAY_CONTROLLER' } = body;

    const current = getEventState();
    const updates: any = {};

    if (scene) {
      updates.active_display_scene = scene as DisplayScene;
    }

    if (typeof emergency === 'boolean') {
      updates.emergency_active = emergency ? 1 : 0;
      if (emergency_message) {
        updates.emergency_message = emergency_message;
      }
    }

    if (typeof sound_enabled === 'boolean') {
      updates.sound_enabled = sound_enabled ? 1 : 0;
    }

    const updated = updateEventState(updates, admin_user, `Display Control: ${action || 'Scene Update'}`);

    if (scene) {
      eventBus.broadcast('DISPLAY_SCENE_CHANGE', {
        scene: updated.active_display_scene,
        action,
      });
    }

    if (typeof emergency === 'boolean') {
      eventBus.broadcast('EMERGENCY_STATE_CHANGE', {
        active: Boolean(updated.emergency_active),
        message: updated.emergency_message,
      });
    }

    return NextResponse.json({
      success: true,
      state: updated,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
