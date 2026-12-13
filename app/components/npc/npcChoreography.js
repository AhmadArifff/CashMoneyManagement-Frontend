'use client';

export const NPC_BOX = { w: 92, h: 108 };

export const MENU_WAYPOINTS = {
  dashboard: [
    {
      selector: '#sumBalanceCard',
      pose: 'perch',
      hint: 'Saldo bersih periode ini siap dipantau! Klik aku untuk ringkasan cepat.',
    },
    {
      selector: '#view-dashboard a[data-view="zakat-sedekah"]',
      pose: 'cling_left',
      hint: 'Jangan lupa cek target sedekah & nisab zakat bulan ini ya!',
    },
    {
      selector: '#alertBell',
      pose: 'point_up',
      hint: 'Cek lonceng notifikasi untuk tagihan & pengingat Zakat/Sedekah aktif.',
    },
    {
      selector: '#cascadeWrap',
      pose: 'perch',
      hint: 'Pantau alur kas harian ke mingguan agar pengeluaran tetap terkendali.',
    },
  ],
  expenses: [
    {
      selector: '#view-expenses [data-add="expense"]',
      pose: 'cling_right',
      hint: 'Ada pengeluaran hari ini? Yuk catat di sini biar arus kas tetap rapi!',
    },
    {
      selector: '#openMonthlyEstModalBtn',
      pose: 'perch',
      hint: 'Susun rencana & estimasi bulanan dulu agar akhir bulan lebih tenang.',
    },
    {
      selector: '#expenseSearch',
      pose: 'cling_right',
      hint: 'Pos Dinamis adalah bagian paling mudah dihemat untuk menambah tabungan.',
    },
  ],
  incomes: [
    {
      selector: '#view-incomes [data-add="income"]',
      pose: 'cling_left',
      hint: 'Alhamdulillah ada pemasukan baru! Catat di sini agar nisab & sedekah terhitung otomatis.',
    },
    {
      selector: '#view-incomes h1',
      pose: 'perch',
      hint: 'Bangun sumber Passive & Portfolio Income perlahan untuk masa depan.',
    },
    {
      selector: '#incomeSearch',
      pose: 'cling_right',
      hint: 'Cari riwayat pemasukan berdasarkan sumber atau catatan di sini.',
    },
  ],
  allocations: [
    {
      selector: '#allocationCards > div',
      pose: 'perch',
      hint: 'Dana Darurat & Investasi adalah tameng terbaik saat kondisi tak terduga.',
    },
    {
      selector: '#view-allocations [data-add="allocation"]',
      pose: 'cling_right',
      hint: 'Sisihkan dana alokasi di awal gajian, bukan menunggu sisa!',
    },
    {
      selector: '#allocationSearch',
      pose: 'cling_right',
      hint: 'Pantau progres setiap target alokasi tabunganmu di sini.',
    },
  ],
  'zakat-sedekah': [
    {
      selector: '[data-npc-anchor="zakat-card"]',
      pose: 'perch',
      hint: 'Pembersihan harta 2,5% membuat rezeki makin tenang dan berkah.',
    },
    {
      selector: '[data-npc-anchor="charity-add"]',
      pose: 'cling_left',
      hint: 'Sudah transfer zakat atau sedekah? Catat & simpan buktinya di sini.',
    },
    {
      selector: '[data-npc-anchor="charity-targets"]',
      pose: 'perch',
      hint: 'Alokasi per tujuan penerima bikin sedekah bulananmu makin terarah.',
    },
  ],
  reports: [
    {
      selector: '#exportPdfBtn',
      pose: 'cling_right',
      hint: 'Pilih PDF Kertas Putih kalau mau dicetak fisik agar bersih & hemat tinta!',
    },
    {
      selector: '#repBalance',
      pose: 'perch',
      hint: 'Cek status SURPLUS atau DEFISIT dan rasio tabunganmu pada periode ini.',
    },
    {
      selector: '#repSuggestions',
      pose: 'point_up',
      hint: 'Baca saran perencanaan finansial otomatis di panel rekomendasi ini.',
    },
  ],
};

export function clampCoord(x, y, vw, vh, box = NPC_BOX) {
  const minX = 10;
  const maxX = Math.max(minX, vw - box.w - 10);
  const minY = 66;
  const bottomPad = vw < 768 ? 78 : 14;
  const maxY = Math.max(minY, vh - box.h - bottomPad);
  return {
    x: Math.round(Math.max(minX, Math.min(maxX, x))),
    y: Math.round(Math.max(minY, Math.min(maxY, y))),
  };
}

export function getDockPosition(vw, vh, box = NPC_BOX) {
  const bottomPad = vw < 768 ? 80 : 18;
  return clampCoord(vw - box.w - 18, vh - box.h - bottomPad, vw, vh, box);
}

export function getActiveViewName() {
  if (typeof document === 'undefined') return 'dashboard';
  const active = document.querySelector('section.view.active');
  if (active && active.id && active.id.startsWith('view-')) {
    return active.id.replace(/^view-/, '');
  }
  return 'dashboard';
}

export function isModalOrInputActive() {
  if (typeof document === 'undefined') return false;
  if (document.querySelector('.modal-backdrop.active, [role="dialog"]')) return true;
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

function isRectVisible(rect, vw, vh) {
  if (!rect) return false;
  if (rect.width < 22 || rect.height < 18) return false;
  if (rect.bottom < 72 || rect.top > vh - 40) return false;
  if (rect.right < 20 || rect.left > vw - 20) return false;
  return true;
}

export function computePoseCoords(rect, preferredPose, vw, vh, box = NPC_BOX) {
  let pose = preferredPose || 'perch';
  let x = 0;
  let y = 0;

  if (pose === 'cling_right') {
    if (rect.right + box.w - 14 > vw - 10 && rect.left - box.w + 14 > 10) {
      pose = 'cling_left';
    }
  } else if (pose === 'cling_left') {
    if (rect.left - box.w + 14 < 10 && rect.right + box.w - 14 < vw - 10) {
      pose = 'cling_right';
    }
  }

  if (pose === 'perch') {
    x = rect.right - box.w - 14;
    if (x < rect.left + 8) x = rect.left + (rect.width - box.w) / 2;
    y = rect.top - box.h + 24;
    if (y < 68) {
      // Tidak cukup ruang di atas elemen, alihkan ke cling samping
      pose = rect.right + box.w < vw - 14 ? 'cling_right' : 'cling_left';
    }
  }

  if (pose === 'cling_right') {
    x = rect.right - 12;
    y = rect.top + rect.height / 2 - box.h * 0.52;
  } else if (pose === 'cling_left') {
    x = rect.left - box.w + 12;
    y = rect.top + rect.height / 2 - box.h * 0.52;
  } else if (pose === 'point_up') {
    x = rect.left + rect.width / 2 - box.w / 2;
    y = rect.bottom + 2;
    if (y > vh - box.h - 20) {
      y = rect.top - box.h + 18;
      pose = 'perch';
    }
  }

  const clamped = clampCoord(x, y, vw, vh, box);
  return {
    x: clamped.x,
    y: clamped.y,
    pose,
    rect: {
      left: rect.left,
      right: rect.right,
      top: rect.top,
      bottom: rect.bottom,
      width: rect.width,
      height: rect.height,
    },
  };
}

export function resolveWaypoint(waypoint, vw, vh, box = NPC_BOX) {
  if (typeof document === 'undefined' || !waypoint?.selector) return null;
  const el = document.querySelector(waypoint.selector);
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  if (!isRectVisible(rect, vw, vh)) return null;
  const placed = computePoseCoords(rect, waypoint.pose, vw, vh, box);
  return {
    ...placed,
    selector: waypoint.selector,
    hint: waypoint.hint || '',
  };
}

export function findNextVisibleWaypoint(viewName, startIndex, vw, vh, box = NPC_BOX) {
  const list = MENU_WAYPOINTS[viewName] || MENU_WAYPOINTS.dashboard;
  if (!list.length) return null;
  for (let offset = 0; offset < list.length; offset += 1) {
    const idx = (startIndex + offset) % list.length;
    const resolved = resolveWaypoint(list[idx], vw, vh, box);
    if (resolved) {
      return { ...resolved, index: idx };
    }
  }
  return null;
}

export function findNearestMagneticAnchor(dropX, dropY, vw, vh, box = NPC_BOX) {
  if (typeof document === 'undefined') return null;
  const cx = dropX + box.w / 2;
  const cy = dropY + box.h / 2;

  const activeSection = document.querySelector('section.view.active');
  const candidates = [];
  if (activeSection) {
    activeSection
      .querySelectorAll('button, a, h1, h2, [data-npc-anchor], #sumBalanceCard, .rounded-2xl')
      .forEach((el) => candidates.push(el));
  }
  document.querySelectorAll('#alertBell, #themeStudioBtn, #quickAddBtn, #rangeBtn').forEach((el) => candidates.push(el));

  let best = null;
  let bestDist = 135;

  for (const el of candidates) {
    if (el.closest('[data-npc-root="true"]')) continue;
    const rect = el.getBoundingClientRect();
    if (!isRectVisible(rect, vw, vh)) continue;
    if (rect.width > vw * 0.85 && rect.height > vh * 0.65) continue;

    // Distance from dropped center to element box
    const nearX = Math.max(rect.left, Math.min(cx, rect.right));
    const nearY = Math.max(rect.top, Math.min(cy, rect.bottom));
    const dist = Math.hypot(cx - nearX, cy - nearY);

    if (dist < bestDist) {
      bestDist = dist;
      const isSmallControl = rect.height < 64 && rect.width < 280;
      let chosenPose = 'perch';
      if (isSmallControl) {
        chosenPose = cx < rect.left + rect.width / 2 ? 'cling_left' : 'cling_right';
      } else if (cy > rect.top + 30) {
        chosenPose = cx < rect.left + rect.width / 2 ? 'cling_left' : 'cling_right';
      }

      const placed = computePoseCoords(rect, chosenPose, vw, vh, box);
      const rawText = (el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ');
      const shortLabel = rawText ? rawText.slice(0, 32) : 'komponen ini';
      best = {
        ...placed,
        el,
        label: shortLabel,
      };
    }
  }

  return best;
}
