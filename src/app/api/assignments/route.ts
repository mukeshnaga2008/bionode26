import { NextRequest, NextResponse } from 'next/server';
import { getAssignments, assignProblem, lockAssignment, unlockAssignment } from '@/lib/db';
import { eventBus } from '@/lib/events';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const assignments = getAssignments();
    return NextResponse.json({ success: true, assignments });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { team_id, problem_id, assigned_by = 'ADMIN', reason } = body;

    if (!team_id || !problem_id) {
      return NextResponse.json({ success: false, error: 'team_id and problem_id are required' }, { status: 400 });
    }

    const assignment = assignProblem(team_id, problem_id, assigned_by, reason);
    eventBus.broadcast('PROBLEM_MAPPED', { team_id, problem_id });

    return NextResponse.json({ success: true, assignment });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { team_id, action, assigned_by = 'ADMIN', reason } = body;

    if (!team_id || !action || !reason) {
      return NextResponse.json({ success: false, error: 'team_id, action (LOCK/UNLOCK), and administrative reason are required' }, { status: 400 });
    }

    if (action === 'LOCK') {
      lockAssignment(team_id, assigned_by, reason);
      eventBus.broadcast('PROBLEM_LOCKED', { team_id, locked: true });
    } else if (action === 'UNLOCK') {
      unlockAssignment(team_id, assigned_by, reason);
      eventBus.broadcast('PROBLEM_LOCKED', { team_id, locked: false });
    } else {
      return NextResponse.json({ success: false, error: 'Invalid action. Must be LOCK or UNLOCK' }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: `Assignment ${action}ed successfully` });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
