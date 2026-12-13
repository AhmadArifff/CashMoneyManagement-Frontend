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
