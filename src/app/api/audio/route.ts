import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { addAuditLog } from '@/lib/db';

const AUDIO_DIR = path.join(process.cwd(), 'public', 'audio');

function getTrackInfo(rank: number) {
  const filename = `winner_${rank}.mp3`;
  const filePath = path.join(AUDIO_DIR, filename);
  if (fs.existsSync(filePath)) {
    const stats = fs.statSync(filePath);
    return {
      rank,
      filename,
      exists: true,
      sizeBytes: stats.size,
      sizeFormatted: `${(stats.size / 1024 / 1024).toFixed(2)} MB`,
      url: `/audio/${filename}?t=${stats.mtimeMs}`,
      updatedAt: stats.mtime.toISOString(),
    };
  }
  return {
    rank,
    filename,
    exists: false,
    sizeBytes: 0,
    sizeFormatted: 'None (Procedural Synth Active)',
    url: null,
    updatedAt: null,
  };
}

// GET: Returns status of all 3 winner tracks
export async function GET() {
  try {
    if (!fs.existsSync(AUDIO_DIR)) {
      fs.mkdirSync(AUDIO_DIR, { recursive: true });
    }

    const tracks = {
      winner_1: getTrackInfo(1),
      winner_2: getTrackInfo(2),
      winner_3: getTrackInfo(3),
    };

    return NextResponse.json({
      success: true,
      tracks,
      audioDir: '/audio',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST: Upload an audio track for a specific rank (1, 2, or 3)
export async function POST(req: NextRequest) {
  try {
    if (!fs.existsSync(AUDIO_DIR)) {
      fs.mkdirSync(AUDIO_DIR, { recursive: true });
    }

    const formData = await req.formData();
    const rankStr = formData.get('rank');
    const file = formData.get('file') as File | null;

    if (!rankStr || !['1', '2', '3'].includes(String(rankStr))) {
      return NextResponse.json(
        { success: false, error: 'Invalid rank. Expected 1, 2, or 3.' },
        { status: 400 }
      );
    }

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No audio file provided in request.' },
        { status: 400 }
      );
    }

    const rank = parseInt(String(rankStr), 10);
    const filename = `winner_${rank}.mp3`;
    const targetPath = path.join(AUDIO_DIR, filename);

    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(targetPath, buffer);

    addAuditLog({
      user_id: 'ADMIN',
      action: 'AUDIO_BGM_UPLOAD',
      entity_type: 'AUDIO',
      entity_id: `WINNER_${rank}`,
      new_value: file.name,
      reason: `Uploaded custom BGM track for Winner ${rank}: ${file.name} (${(buffer.length / 1024).toFixed(1)} KB)`,
    });

    const info = getTrackInfo(rank);

    return NextResponse.json({
      success: true,
      message: `Winner #${rank} BGM successfully installed!`,
      track: info,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// DELETE: Reset an audio track back to procedural fallback
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rankStr = searchParams.get('rank');

    if (!rankStr || !['1', '2', '3'].includes(rankStr)) {
      return NextResponse.json(
        { success: false, error: 'Invalid rank. Expected 1, 2, or 3.' },
        { status: 400 }
      );
    }

    const rank = parseInt(rankStr, 10);
    const filename = `winner_${rank}.mp3`;
    const targetPath = path.join(AUDIO_DIR, filename);

    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
      addAuditLog({
        user_id: 'ADMIN',
        action: 'AUDIO_BGM_RESET',
        entity_type: 'AUDIO',
        entity_id: `WINNER_${rank}`,
        new_value: 'PROCEDURAL_SYNTH',
        reason: `Reset BGM for Winner ${rank} to procedural synthesis fallback.`,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Winner #${rank} track reset to procedural synthesizer.`,
      track: getTrackInfo(rank),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
