import { NextRequest, NextResponse } from 'next/server';
import { validateTeamsImport, commitTeamsImport } from '@/lib/excel';
import { eventBus } from '@/lib/events';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const action = formData.get('action') as string || 'validate'; // 'validate' or 'commit'
    const adminUser = (formData.get('admin_user') as string) || 'ADMIN';

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (action === 'validate') {
      const validation = validateTeamsImport(buffer);
      return NextResponse.json({
        success: true,
        validation,
      });
    }

    if (action === 'commit') {
      const result = commitTeamsImport(buffer, adminUser);
      eventBus.broadcast('PROBLEM_MAPPED', { imported: result.importedCount });
      return NextResponse.json({
        success: true,
        message: `Successfully imported ${result.importedCount} teams into BIONODE '26 database.`,
        importedCount: result.importedCount,
      });
    }

    return NextResponse.json({ success: false, error: 'Invalid action. Must be "validate" or "commit"' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
