'use client';

import { NPC_BOX, clampCoord } from '../npcChoreography';

export function getSafeLifeStageSpot(vw, vh, stationWidth = 148) {
  const bottomPad = vw < 768 ? 82 : 20;
  // Tempatkan karakter di sebelah kanan meja/ranjang dengan ruang aman untuk furnitur di kirinya
  const stationX = Math.max(14, vw - NPC_BOX.w - stationWidth - 22);
  const charX = Math.min(vw - NPC_BOX.w - 16, stationX + stationWidth - 18);
  const y = Math.max(80, vh - NPC_BOX.h - bottomPad);
  const clampedChar = clampCoord(charX, y, vw, vh, NPC_BOX);

  return {
    charPos: clampedChar,
    stationPos: {
      x: Math.max(10, clampedChar.x - stationWidth + 24),
      y: clampedChar.y + 14,
    },
  };
}

export function buildCookAndEatChain(character, vw, vh) {
  const spot = getSafeLifeStageSpot(vw, vh, 118);
  const fav = character?.favFood || 'Masakan Hangat';

  return {
    id: 'cook_and_eat',
    stationType: 'kitchen',
    stationPos: spot.stationPos,
    steps: [
      {
        duration: 1400,
        charPos: spot.charPos,
        pose: 'idle',
        facing: 'left',
        emotion: 'hungry',
        hideCharacter: false,
        stationStage: null,
        caption: `${character.name}: Perut mulai lapar nih, siapin bahan buat masak ${fav} dulu ah!`,
        sfx: 'boing',
      },
      {
        duration: 2100,
        charPos: spot.charPos,
        pose: 'cook_prep',
        facing: 'left',
        emotion: 'focused',
        hideCharacter: false,
        stationStage: 'prep',
        caption: `${character.name}: Tuk-tuk-tuk... potong sayur dan siapkan bumbu di talenan.`,
        sfx: 'chop',
      },
      {
        duration: 2400,
        charPos: spot.charPos,
        pose: 'cook_stir',
        facing: 'left',
        emotion: 'focused',
        hideCharacter: false,
        stationStage: 'cook',
        caption: `${character.name}: Oseng-oseng ${fav} di wajan hangat... hmm harum banget!`,
        sfx: 'sizzle',
      },
      {
        duration: 1850,
        charPos: spot.charPos,
        pose: 'eat_bite',
        facing: 'left',
        emotion: 'happy',
        hideCharacter: false,
        stationStage: 'eat_1',
        caption: `${character.name}: Matang! Bismillah, suapan pertama...`,
        sfx: 'chomp',
        needsDelta: { hunger: 22, mood: 6 },
      },
      {
        duration: 1850,
        charPos: spot.charPos,
        pose: 'eat_bite',
        facing: 'left',
        emotion: 'excited',
        hideCharacter: false,
        stationStage: 'eat_2',
        caption: `${character.name}: Nyam nyam... masakan sendiri memang paling nikmat!`,
        sfx: 'chomp',
        needsDelta: { hunger: 22, mood: 6 },
      },
      {
        duration: 1700,
        charPos: spot.charPos,
        pose: 'eat_bite',
        facing: 'left',
        emotion: 'excited',
        hideCharacter: false,
        stationStage: 'eat_3',
        caption: `${character.name}: Suapan terakhir sampai piring bersih tak bersisa!`,
        sfx: 'chomp',
        needsDelta: { hunger: 24, energy: 8 },
      },
      {
        duration: 1500,
        charPos: spot.charPos,
        pose: 'idle',
        facing: 'left',
        emotion: 'excited',
        hideCharacter: false,
        stationStage: 'done',
        caption: `${character.name}: Alhamdulillah kenyang! Siap lanjut jaga arus kas kamu!`,
        sfx: 'heal',
        needsDelta: { mood: 10 },
        hop: true,
      },
    ],
  };
}

export function buildSleepInBedChain(character, vw, vh) {
  const spot = getSafeLifeStageSpot(vw, vh, 152);

  return {
    id: 'sleep_in_bed',
    stationType: 'bed',
    stationPos: spot.stationPos,
    steps: [
      {
        duration: 1600,
        charPos: spot.charPos,
        pose: 'idle',
        facing: 'left',
        emotion: 'sleepy',
        hideCharacter: false,
        stationStage: 'ready',
        caption: `${character.name}: Hoaaam... mata mulai ngantuk, gelar kasur sebentar ya.`,
        sfx: 'boing',
      },
      {
        duration: 2700,
        charPos: spot.charPos,
        pose: 'sleep',
        facing: 'left',
        emotion: 'sleepy',
        hideCharacter: true, // Karakter masuk ke dalam selimut di BedStationSvg!
        stationStage: 'sleep_1',
        caption: `${character.name}: Zzz... tarik selimut hangat, isi ulang stamina...`,
        sfx: 'lullaby',
        needsDelta: { energy: 32, mood: 6 },
      },
      {
        duration: 2700,
        charPos: spot.charPos,
        pose: 'sleep',
        facing: 'left',
        emotion: 'calm',
        hideCharacter: true,
        stationStage: 'sleep_2',
        caption: `${character.name}: Zzz... tidur nyenyak, mimpi tabungan & sedekah makin berkah...`,
        sfx: null,
        needsDelta: { energy: 38, focus: 18 },
      },
      {
        duration: 1600,
        charPos: spot.charPos,
        pose: 'idle',
        facing: 'left',
        emotion: 'excited',
        hideCharacter: false,
        stationStage: 'ready',
        caption: `${character.name}: Alhamdulillah bangun segar bugar (Stamina penuh)! Rapikan kasur dulu~`,
        sfx: 'heal',
        needsDelta: { energy: 15, mood: 10 },
        hop: true,
      },
    ],
  };
}

export function buildWorkAtDeskChain(character, vw, vh) {
  const spot = getSafeLifeStageSpot(vw, vh, 124);

  return {
    id: 'work_at_desk',
    stationType: 'work_laptop',
    stationPos: spot.stationPos,
    steps: [
      {
        duration: 1400,
        charPos: spot.charPos,
        pose: 'idle',
        facing: 'left',
        emotion: 'focused',
        hideCharacter: false,
        stationStage: 'setup',
        caption: `${character.name}: Buka meja kerja & laptop dulu, waktunya produktif!`,
        sfx: 'boing',
      },
      {
        duration: 2400,
        charPos: spot.charPos,
        pose: 'work_type',
        facing: 'left',
        emotion: 'focused',
        hideCharacter: false,
        stationStage: 'typing',
        caption: `${character.name}: Tik-tik-tik... menyusun analisis arus kas sambil seruput kopi hangat.`,
        sfx: 'typing',
        needsDelta: { focus: 16, energy: -4 },
      },
      {
        duration: 2100,
        charPos: spot.charPos,
        pose: 'work_type',
        facing: 'left',
        emotion: 'excited',
        hideCharacter: false,
        stationStage: 'profit',
        caption: `${character.name}: Mantap! Target kerjaan & proyeksi keuangan beres!`,
        sfx: 'coin',
        needsDelta: { focus: 16, mood: 14, energy: -4, hunger: -5 },
        hop: true,
      },
    ],
  };
}

export function resolveHobbyType(character, activeView = 'dashboard') {
  if (character?.kind === 'cat') return 'hobby_catplay';
  if (activeView === 'allocations') return 'hobby_plant';
  if (activeView === 'zakat-sedekah') return 'hobby_read';
  if (character?.id === 'alya') return 'hobby_plant';
  if (character?.id === 'raka') return 'hobby_workout';
  return 'hobby_read';
}

export function buildHobbyChain(character, vw, vh, { activeView = 'dashboard', allocationTotal = 0 } = {}) {
  const hobbyType = resolveHobbyType(character, activeView);
  const spot = getSafeLifeStageSpot(vw, vh, 124);

  if (hobbyType === 'hobby_plant') {
    return {
      id: 'hobby',
      stationType: 'hobby_plant',
      stationPos: spot.stationPos,
      allocationTotal,
      steps: [
        {
          duration: 1500,
          charPos: spot.charPos,
          pose: 'idle',
          facing: 'left',
          emotion: 'happy',
          hideCharacter: false,
          stationStage: 'inspect',
          caption: `${character.name}: Cek Pohon Tabungan dulu yuk, tumbuh seiring Dana Alokasimu!`,
          sfx: 'boing',
        },
        {
          duration: 2300,
          charPos: spot.charPos,
          pose: 'hobby_water',
          facing: 'left',
          emotion: 'focused',
          hideCharacter: false,
          stationStage: 'water',
          caption: `${character.name}: Siram pelan-pelan biar tabungan & investasimu makin rimbun...`,
          sfx: 'water',
          needsDelta: { mood: 14, focus: 8 },
        },
        {
          duration: 1800,
          charPos: spot.charPos,
          pose: 'idle',
          facing: 'left',
          emotion: 'excited',
          hideCharacter: false,
          stationStage: 'bloom',
          caption: `${character.name}: MasyaAllah segar banget! Konsisten menabung berbuah manis.`,
          sfx: 'heal',
          needsDelta: { mood: 14, energy: 6 },
          hop: true,
        },
      ],
    };
  }

  if (hobbyType === 'hobby_workout') {
    return {
      id: 'hobby',
      stationType: 'hobby_workout',
      stationPos: spot.stationPos,
      steps: [
        {
          duration: 1400,
          charPos: spot.charPos,
          pose: 'idle',
          facing: 'left',
          emotion: 'focused',
          hideCharacter: false,
          stationStage: 'warmup',
          caption: `${character.name}: Gelar matras sebentar, olahraga ringan biar badan & pikiran segar!`,
          sfx: 'boing',
        },
        {
          duration: 2300,
          charPos: spot.charPos,
          pose: 'hobby_lift',
          facing: 'left',
          emotion: 'focused',
          hideCharacter: false,
          stationStage: 'lift',
          caption: `${character.name}: Satu... dua... tiga! Badan sehat, cari rezeki makin semangat!`,
          sfx: 'tug',
          needsDelta: { energy: 10, focus: 12, hunger: -6 },
        },
        {
          duration: 1700,
          charPos: spot.charPos,
          pose: 'idle',
          facing: 'left',
          emotion: 'excited',
          hideCharacter: false,
          stationStage: 'strong',
          caption: `${character.name}: Fiuuh mantap! Stamina & fokus naik lagi!`,
          sfx: 'heal',
          needsDelta: { mood: 16, energy: 8 },
          hop: true,
        },
      ],
    };
  }

  if (hobbyType === 'hobby_catplay') {
    return {
      id: 'hobby',
      stationType: 'hobby_catplay',
      stationPos: spot.stationPos,
      steps: [
        {
          duration: 2000,
          charPos: spot.charPos,
          pose: 'idle',
          facing: 'left',
          emotion: 'excited',
          hideCharacter: false,
          stationStage: 'play',
          caption: `${character.name}: Meong! Tangkap bola benang keberuntungan~`,
          sfx: 'boing',
          hop: true,
        },
        {
          duration: 1800,
          charPos: spot.charPos,
          pose: 'idle',
          facing: 'left',
          emotion: 'happy',
          hideCharacter: false,
          stationStage: 'joy',
          caption: `${character.name}: Purrr~ senang banget main bareng kamu!`,
          sfx: 'cheer',
          needsDelta: { mood: 26 },
          hop: true,
        },
      ],
    };
  }

  // Default: hobby_read (Baca Buku & Jurnal Syukur - Faruq / Zakat & Sedekah)
  return {
    id: 'hobby',
    stationType: 'hobby_read',
    stationPos: spot.stationPos,
    steps: [
      {
        duration: 1500,
        charPos: spot.charPos,
        pose: 'hobby_book',
        facing: 'left',
        emotion: 'calm',
        hideCharacter: false,
        stationStage: 'open',
        caption: `${character.name}: Duduk tenang sebentar membaca buku & jurnal syukur...`,
        sfx: 'pageTurn',
      },
      {
        duration: 2400,
        charPos: spot.charPos,
        pose: 'hobby_book',
        facing: 'left',
        emotion: 'calm',
        hideCharacter: false,
        stationStage: 'reading',
        caption: `${character.name}: "Harta tidak akan berkurang karena sedekah, justru makin berkah..."`,
        sfx: 'pageTurn',
        needsDelta: { mood: 14, focus: 14 },
      },
      {
        duration: 1800,
        charPos: spot.charPos,
        pose: 'idle',
        facing: 'left',
        emotion: 'happy',
        hideCharacter: false,
        stationStage: 'inspired',
        caption: `${character.name}: Alhamdulillah, hati jadi adem dan fokus kembali!`,
        sfx: 'heal',
        needsDelta: { mood: 14, energy: 6 },
        hop: true,
      },
    ],
  };
}

export function pickHabitatRoutineForMenu(viewName, needs = {}, hour = 12) {
  if ((needs.hunger ?? 80) <= 38) return 'cook_and_eat';
  if ((needs.energy ?? 80) <= 30 || (hour >= 22 && (needs.energy ?? 80) < 62)) return 'sleep_in_bed';

  if (viewName === 'expenses') return (needs.hunger ?? 80) < 75 ? 'cook_and_eat' : 'work_at_desk';
  if (viewName === 'incomes') return 'work_at_desk';
  if (viewName === 'allocations') return 'hobby';
  if (viewName === 'zakat-sedekah') return 'hobby';
  if (viewName === 'reports') return (needs.energy ?? 80) < 55 ? 'sleep_in_bed' : 'work_at_desk';
  return (needs.focus ?? 80) < 68 ? 'work_at_desk' : 'hobby';
}
