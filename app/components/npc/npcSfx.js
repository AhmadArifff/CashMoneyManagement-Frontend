'use client';

const SFX_STORAGE_KEY = 'cashmoney:npc_sfx_v1';
let audioCtx = null;

export function getSfxEnabled() {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(SFX_STORAGE_KEY) === '1';
  } catch (_) {
    return false;
  }
}

export function setSfxEnabled(enabled) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SFX_STORAGE_KEY, enabled ? '1' : '0');
  } catch (_) {}
}

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => null);
  }
  return audioCtx;
}

function tone(freqStart, freqEnd, durationSec, type = 'sine', gainPeak = 0.08, delaySec = 0) {
  if (!getSfxEnabled()) return;
  const ctx = getCtx();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.02, durationSec * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch (_) {
    // Abaikan jika browser memblokir autoplay audio
  }
}

export const npcSfx = {
  boing() {
    tone(220, 520, 0.14, 'triangle', 0.07);
  },
  tug() {
    tone(190, 290, 0.18, 'sine', 0.05);
  },
  snap() {
    tone(680, 110, 0.16, 'sawtooth', 0.08);
    tone(420, 90, 0.12, 'square', 0.05, 0.04);
  },
  wrench() {
    tone(980, 1320, 0.09, 'triangle', 0.07);
  },
  heal() {
    tone(523.25, 523.25, 0.11, 'sine', 0.07, 0);
    tone(659.25, 659.25, 0.11, 'sine', 0.07, 0.09);
    tone(783.99, 1046.5, 0.18, 'triangle', 0.08, 0.18);
  },
  coin() {
    tone(987.77, 987.77, 0.08, 'sine', 0.06, 0);
    tone(1318.5, 1318.5, 0.2, 'sine', 0.07, 0.07);
  },
  bell() {
    tone(880, 860, 0.18, 'sine', 0.07, 0);
    tone(1174, 1150, 0.22, 'sine', 0.06, 0.1);
  },
  dizzy() {
    tone(420, 620, 0.1, 'sine', 0.05, 0);
    tone(620, 360, 0.12, 'sine', 0.05, 0.1);
    tone(360, 540, 0.12, 'sine', 0.05, 0.22);
  },
};
