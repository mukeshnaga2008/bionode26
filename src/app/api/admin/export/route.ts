import { NextRequest, NextResponse } from 'next/server';
import { generateEventBackupWorkbook, generateSingleExport, generateTemplate } from '@/lib/excel';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');
    const template = searchParams.get('template');

    if (template) {
      if (['teams', 'problems', 'evaluation'].includes(template)) {
        const buffer = generateTemplate(template as any);
        const filename = `${template}_import_template.xlsx`;
        return new Response(new Uint8Array(buffer), {
          status: 200,
          headers: {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': `attachment; filename="${filename}"`,
          },
        });
      }
      return NextResponse.json({ success: false, error: 'Invalid template requested' }, { status: 400 });
    }

    if (type === 'backup' || !type) {
      const buffer = generateEventBackupWorkbook();
      const filename = `BIONODE_26_EVENT_BACKUP_${new Date().toISOString().slice(0, 10)}.xlsx`;
      return new Response(new Uint8Array(buffer), {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="${filename}"`,
        },
      });
    }

    if (['teams', 'problems', 'assignments', 'round1', 'round2', 'final', 'audit'].includes(type)) {
      const buffer = generateSingleExport(type as any);
      const filename = `BIONODE_26_${type.toUpperCase()}_${new Date().toISOString().slice(0, 10)}.xlsx`;
      return new Response(new Uint8Array(buffer), {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="${filename}"`,
        },
      });
    }

    return NextResponse.json({ success: false, error: 'Unknown export type' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
