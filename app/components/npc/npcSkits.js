'use client';

import { NPC_BOX, clampCoord } from './npcChoreography';

const touchedElements = new Map();

export function applyTempTransform(el, transformValue, transitionMs = 260) {
  if (!el || !el.style) return;
  if (!touchedElements.has(el)) {
    touchedElements.set(el, {
      transform: el.style.transform || '',
      transition: el.style.transition || '',
    });
  }
  el.style.transition = `transform ${transitionMs}ms cubic-bezier(0.22, 1, 0.36, 1)`;
  el.style.transform = transformValue;
}

export function restoreElement(el, instant = false) {
  if (!el || !touchedElements.has(el)) return;
  const orig = touchedElements.get(el);
  el.style.transition = instant ? '' : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)';
  el.style.transform = orig.transform;
  if (instant) {
    touchedElements.delete(el);
  } else {
    setTimeout(() => {
      if (el && el.style) el.style.transition = orig.transition;
      touchedElements.delete(el);
    }, 300);
  }
}

export function restoreAllTouchedElements(instant = true) {
  for (const el of Array.from(touchedElements.keys())) {
    restoreElement(el, instant);
  }
}

function getVisibleEl(selector) {
  if (typeof document === 'undefined') return null;
  const el = document.querySelector(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 24 || r.height < 20) return null;
  if (r.bottom < 70 || r.top > window.innerHeight - 36) return null;
  if (r.right < 20 || r.left > window.innerWidth - 20) return null;
  return { el, rect: r };
}

export function pickBestSkitForView(viewName, { hasAlerts = false, preferChart = true } = {}) {
  if (typeof window === 'undefined') return null;

  // 1. Cek apakah ada Chart terlihat (Dashboard #chartTrend atau Laporan #chartRepTrend)
  if (preferChart) {
    const chartSel = viewName === 'reports' ? '#chartRepTrend' : viewName === 'dashboard' ? '#chartTrend' : null;
    if (chartSel) {
      const found = getVisibleEl(chartSel);
      if (found) {
        const card = found.el.closest('.rounded-2xl') || found.el.parentElement;
        return {
          type: 'chart_break_repair',
          targetEl: card || found.el,
          canvasEl: found.el,
          label: 'Grafik Tren',
        };
      }
    }
  }

  // 2. Jika ada alert aktif dan lonceng terlihat
  if (hasAlerts) {
    const bell = getVisibleEl('#alertBell');
    if (bell) {
      return {
        type: 'bell_shake',
        targetEl: bell.el,
        label: 'Lonceng Notifikasi',
      };
    }
  }

  // 3. Pemasukan / Dana Alokasi / Zakat -> Lempar Koin Emas
  const coinTargets = {
    incomes: '#view-incomes [data-add="income"]',
    allocations: '#allocationCards > div',
    'zakat-sedekah': '[data-npc-anchor="zakat-card"]',
  };
  if (coinTargets[viewName]) {
    const found = getVisibleEl(coinTargets[viewName]);
    if (found) {
      return {
        type: 'coin_juggle',
        targetEl: found.el,
        label: 'Koin Berkah',
      };
    }
  }

  // 4. Dorong & Luruskan Kartu / Tombol
  const pushTargets = {
    dashboard: '#sumBalanceCard',
    expenses: '#view-expenses [data-add="expense"]',
    incomes: '#view-incomes [data-add="income"]',
    allocations: '#view-allocations [data-add="allocation"]',
    'zakat-sedekah': '[data-npc-anchor="charity-add"]',
    reports: '#exportPdfBtn',
  };
  const pushFound = getVisibleEl(pushTargets[viewName] || '#sumBalanceCard');
  if (pushFound) {
    return {
      type: 'push_tilt_fix',
      targetEl: pushFound.el,
      label: 'Komponen Menu',
    };
  }

  return null;
}

export function buildSkitFrames(skit, vw, vh) {
  if (!skit?.targetEl) return [];
  const r = skit.targetEl.getBoundingClientRect();

  if (skit.type === 'chart_break_repair') {
    const cr = (skit.canvasEl || skit.targetEl).getBoundingClientRect();
    const standOnRight = cr.right + NPC_BOX.w + 26 < vw;
    const basePos = clampCoord(
      standOnRight ? cr.right - 6 : cr.left - NPC_BOX.w + 6,
      cr.top + cr.height * 0.48 - NPC_BOX.h * 0.5,
      vw,
      vh
    );
    const pullPos = clampCoord(basePos.x + (standOnRight ? 34 : -34), basePos.y + 4, vw, vh);
    const panicPos = clampCoord(basePos.x + (standOnRight ? 54 : -54), basePos.y - 6, vw, vh);
    const repairPos = clampCoord(
      standOnRight ? cr.right - 22 : cr.left - NPC_BOX.w + 22,
      basePos.y - 4,
      vw,
      vh
    );

    const startX = cr.left + cr.width * 0.16;
    const startY = cr.top + cr.height * 0.62;
    const endX = cr.left + cr.width * 0.82;
    const endY = cr.top + cr.height * 0.4;
    const midX = cr.left + cr.width * 0.58;
    const midY = cr.top + cr.height * 0.48;
    const handX = pullPos.x + (standOnRight ? 12 : NPC_BOX.w - 12);
    const handY = pullPos.y + NPC_BOX.h * 0.58;

    return [
      {
        duration: 750,
        pos: basePos,
        pose: 'idle',
        facing: standOnRight ? 'left' : 'right',
        caption: 'Hmm... garis grafiknya lentur nih, coba tarik sedikit ah!',
        effect: null,
        sfx: null,
      },
      {
        duration: 1350,
        pos: pullPos,
        pose: 'tug',
        facing: standOnRight ? 'left' : 'right',
        caption: 'Hngghh... tarik teruus!',
        targetTransform: standOnRight ? 'skewX(-3deg) translateX(5px)' : 'skewX(3deg) translateX(-5px)',
        effect: { kind: 'chart_tug', startX, startY, endX, endY, ax: midX, ay: midY, hx: handX, hy: handY },
        sfx: 'tug',
      },
      {
        duration: 1450,
        pos: panicPos,
        pose: 'panic',
        facing: standOnRight ? 'left' : 'right',
        caption: 'WADUH! Garis grafiknya putus! Tenang, jangan panik, aku perbaiki!',
        targetTransform: 'rotate(-2.4deg) translateY(3px)',
        effect: { kind: 'chart_broken', startX, startY, endX, endY, bx: midX, by: midY },
        sfx: 'snap',
      },
      {
        duration: 1550,
        pos: repairPos,
        pose: 'repair',
        facing: standOnRight ? 'left' : 'right',
        caption: 'Tink! Tink! Pakai kunci pas emas biar tersambung rapi lagi...',
        targetTransform: 'rotate(0deg) scale(1.01)',
        effect: { kind: 'chart_repair', startX, startY, endX, endY, bx: midX, by: midY },
        sfx: 'wrench',
      },
      {
        duration: 1100,
        pos: basePos,
        pose: 'idle',
        facing: standOnRight ? 'left' : 'right',
        caption: 'Fiuuh! Nyambung sempurna lagi. Tenang, data aslimu 100% aman!',
        targetTransform: '',
        effect: null,
        sfx: 'heal',
        hop: true,
      },
    ];
  }

  if (skit.type === 'push_tilt_fix') {
    const pushFromLeft = r.left - NPC_BOX.w > 16;
    const p1 = clampCoord(pushFromLeft ? r.left - NPC_BOX.w + 10 : r.right - 10, r.top + r.height / 2 - NPC_BOX.h * 0.52, vw, vh);
    const pPush = clampCoord(p1.x + (pushFromLeft ? 14 : -14), p1.y, vw, vh);
    const pOther = clampCoord(pushFromLeft ? r.right - 8 : r.left - NPC_BOX.w + 8, p1.y, vw, vh);

    return [
      {
        duration: 1100,
        pos: pPush,
        pose: 'push',
        facing: pushFromLeft ? 'right' : 'left',
        caption: 'Heup! Coba geser komponen ini sedikit...',
        targetTransform: pushFromLeft ? 'translateX(12px) rotate(3.2deg)' : 'translateX(-12px) rotate(-3.2deg)',
        effect: null,
        sfx: 'tug',
      },
      {
        duration: 1100,
        pos: p1,
        pose: 'panic',
        facing: pushFromLeft ? 'right' : 'left',
        caption: 'Ups, kebanyakan miring! Bentar aku luruskan balik!',
        targetTransform: pushFromLeft ? 'translateX(14px) rotate(4.8deg)' : 'translateX(-14px) rotate(-4.8deg)',
        effect: null,
        sfx: 'boing',
      },
      {
        duration: 1200,
        pos: pOther,
        pose: 'push',
        facing: pushFromLeft ? 'left' : 'right',
        caption: 'Dorong balik biar rapi lagi... hap!',
        targetTransform: 'translateX(0px) rotate(0deg)',
        effect: null,
        sfx: 'wrench',
      },
      {
        duration: 950,
        pos: pOther,
        pose: 'idle',
        facing: pushFromLeft ? 'left' : 'right',
        caption: 'Nah, sudah lurus presisi kembali!',
        targetTransform: '',
        effect: null,
        sfx: 'heal',
        hop: true,
      },
    ];
  }

  if (skit.type === 'bell_shake') {
    const p = clampCoord(r.left - NPC_BOX.w + 12, r.bottom - 18, vw, vh);
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    return [
      {
        duration: 1400,
        pos: p,
        pose: 'point_up',
        facing: 'right',
        caption: 'Kring! Kring! Ada pengingat penting di lonceng notifikasi nih!',
        targetTransform: 'rotate(-14deg) scale(1.08)',
        effect: { kind: 'bell_ring', cx, cy },
        sfx: 'bell',
      },
      {
        duration: 900,
        pos: p,
        pose: 'idle',
        facing: 'right',
        caption: 'Yuk klik lonceng di atas biar semua amanah & tagihan beres!',
        targetTransform: '',
        effect: null,
        sfx: null,
        hop: true,
      },
    ];
  }

  // Default: coin_juggle
  const p = clampCoord(r.right - NPC_BOX.w - 10, r.top - NPC_BOX.h + 22, vw, vh);
  const cx = p.x + NPC_BOX.w * 0.72;
  const cy = p.y + 10;
  return [
    {
      duration: 1200,
      pos: p,
      pose: 'perch',
      facing: 'right',
      caption: 'Hop! Lempar koin emas keberkahan!',
      effect: { kind: 'coin_toss', cx, cy },
      sfx: 'coin',
      hop: true,
    },
    {
      duration: 1000,
      pos: p,
      pose: 'perch',
      facing: 'right',
      caption: 'Tertangkap! Rezeki yang dicatat & dibersihkan insyaAllah makin berkah.',
      effect: null,
      sfx: 'heal',
    },
  ];
}
