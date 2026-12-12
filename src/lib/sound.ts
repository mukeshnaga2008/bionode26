'use client';

/**
 * BIONODE '26 Cinematic Audio Engine
 * Exclusively plays trimmed segments of the user's uploaded master track:
 * 1. /audio/intro_countdown.mp3   (00:00 - 00:04.8) - Atmospheric opening & countdown
 * 2. /audio/winner_3.mp3         (00:00 - 00:14.0) - 3rd Place Bronze reveal
 * 3. /audio/winner_2.mp3         (00:14.0 - 00:26.5) - 2nd Place Silver reveal
 * 4. /audio/suspense_buildup.mp3 (00:26.5 - 00:34.5) - Tension riser before Champion
 * 5. /audio/winner_1.mp3         (00:34.5 - 00:52.2) - Bass drop & stadium brass horns
 * 6. /audio/tournament_bgm.mp3   (00:34.5 - 00:52.2) - Looping anthem for all 45 teams
 * 7. /audio/theme_full.mp3       (00:00 - 00:52.2) - Full master theme
 *
 * ZERO SYNTHETIC OSCILLATOR BEEP NOISES.
 */

let currentBgmAudio: HTMLAudioElement | null = null;

export function stopWinnerBgm() {
  if (currentBgmAudio) {
    try {
      currentBgmAudio.pause();
      currentBgmAudio.currentTime = 0;
    } catch {}
    currentBgmAudio = null;
  }
}

function playTrack(path: string, volume = 0.9, loop = false): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  stopWinnerBgm();

  try {
    const audio = new Audio(path);
    audio.volume = volume;
    audio.loop = loop;
    currentBgmAudio = audio;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        // Silently log; never generate synthetic oscillator beeps
        console.warn(`[Audio Engine] Playback deferred or blocked for ${path}:`, err);
      });
    }
    return audio;
  } catch (e) {
    console.warn(`[Audio Engine] Error initializing audio for ${path}:`, e);
    return null;
  }
}

/**
 * Atmospheric Opening / Countdown (replaces synthetic beeps)
 */
export function playIntroBgm(volume = 0.9) {
  return playTrack('/audio/intro_countdown.mp3', volume, false);
}

/**
 * Dramatic Suspense Drums & Tension Riser before Champion (replaces buzzer beeps)
 */
export function playSuspenseBgm(volume = 0.9) {
  return playTrack('/audio/suspense_buildup.mp3', volume, false);
}

/**
 * Winner Reveal Tracks (1 = Champion Drop & Horns, 2 = Silver Rise, 3 = Bronze Beat)
 */
export function playWinnerBgm(rank: 1 | 2 | 3, volume = 0.95) {
  return playTrack(`/audio/winner_${rank}.mp3`, volume, false);
}

/**
 * Tournament Leaderboard BGM - Loops continuously when all 45 results are shown
 */
export function playTournamentBgm(volume = 0.85) {
  return playTrack('/audio/tournament_bgm.mp3', volume, true);
}

/**
 * Full master theme
 */
export function playFullThemeBgm(volume = 0.9) {
  return playTrack('/audio/theme_full.mp3', volume, true);
}

// Clean backward-compatible aliases with ZERO synthetic oscillator noise:
export function playAmbientPulse() {
  // Silent no-op: prevents any synthetic oscillator buzz/beep
}

export function playWhooshTransition() {
  // Silent no-op: prevents white-noise sweep
}

export function playSuspenseRiser(_duration = 2.5) {
  playSuspenseBgm(0.9);
}

export function playRevealChime(tier: 'third' | 'second' | 'first') {
  if (tier === 'first') playWinnerBgm(1);
  else if (tier === 'second') playWinnerBgm(2);
  else playWinnerBgm(3);
}

export function playChampionFanfare() {
  playWinnerBgm(1);
}

