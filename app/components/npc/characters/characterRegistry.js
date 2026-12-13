'use client';

export const CHAR_STORAGE_KEY = 'cashmoney:npc_char_v1';
export const DUO_STORAGE_KEY = 'cashmoney:npc_duo_v1';
export const DUO_PARTNER_KEY = 'cashmoney:npc_partner_v1';

export const CHARACTERS = [
  {
    id: 'faruq',
    name: 'Faruq',
    role: 'Asisten Kas Muslim',
    kind: 'human',
    hobbyLabel: 'Baca Buku & Jurnal Syukur',
    favFood: 'Nasi Goreng Wajan',
    greeting: "Assalamu'alaikum! Yuk jaga arus kas & keberkahan harta.",
    duoChatter: [
      'Alhamdulillah, catatan kas hari ini rapi!',
      'Jangan lupa sisihkan sedekah terbaik ya.',
      'Semangat jaga anggaran tetap surplus!',
    ],
    palette: {
      skin: '#F5C9A8',
      skinStroke: '#B6805C',
      hair: '#1E293B',
      headwear: 'peci',
      prop: 'cashbook',
    },
  },
  {
    id: 'alya',
    name: 'Alya',
    role: 'Arsitek Anggaran',
    kind: 'human',
    hobbyLabel: 'Merawat Tanaman Tabungan',
    favFood: 'Sup Sayur Hangat',
    greeting: 'Bismillah, anggaran yang tertata bikin hati jauh lebih tenang!',
    duoChatter: [
      'Pos dana darurat sudah dicek belum hari ini?',
      'Pelan-pelan nabungnya, yang penting konsisten!',
      'Rapi banget pembagian alokasi bulan ini!',
    ],
    palette: {
      skin: '#F7D3BA',
      skinStroke: '#BC8A6B',
      hair: '#1E293B',
      headwear: 'hijab',
      prop: 'clipboard',
    },
  },
  {
    id: 'raka',
    name: 'Raka',
    role: 'Analis Investasi',
    kind: 'human',
    hobbyLabel: 'Ngoding & Olahraga Ringan',
    favFood: 'Mie Rebus & Espresso',
    greeting: 'Siap pantau tren arus kas, grafik mingguan, dan rasio tabunganmu!',
    duoChatter: [
      'Tren grafik minggu ini menarik buat dianalisis!',
      'Kurangi pengeluaran dinamis biar porsi investasi naik.',
      'Jangan lupa cek rasio tabungan di menu Laporan!',
    ],
    palette: {
      skin: '#EFC19D',
      skinStroke: '#AD7B56',
      hair: '#0F172A',
      headwear: 'glasses',
      prop: 'tablet',
    },
  },
  {
    id: 'mochi',
    name: 'Mochi',
    role: 'Kucing Penjaga Brankas',
    kind: 'cat',
    hobbyLabel: 'Kejar Kursor & Tidur Siang',
    favFood: 'Ikan Bakar Mini',
    greeting: 'Meong~ Brankas tabungan dan koin emasmu aman terjaga!',
    duoChatter: [
      'Meong~ koin emasnya berkilau!',
      'Purrr... senang lihat saldo surplus!',
      'Meong! Ada camilan ikan tidak hari ini?',
    ],
    palette: {
      furMain: '#FFF7ED',
      furPatch: '#F59E0B',
      furStroke: '#9A3412',
      headwear: 'collar',
      prop: 'fishcoin',
    },
  },
];

export const CHARACTER_MAP = Object.fromEntries(CHARACTERS.map((c) => [c.id, c]));

export function getCharacterById(id) {
  return CHARACTER_MAP[id] || CHARACTER_MAP.faruq;
}

export function getStoredCharacterId() {
  if (typeof window === 'undefined') return 'faruq';
  try {
    const saved = localStorage.getItem(CHAR_STORAGE_KEY);
    if (saved && CHARACTER_MAP[saved]) return saved;
  } catch (_) {}
  return 'faruq';
}

export function setStoredCharacterId(id) {
  if (typeof window === 'undefined' || !CHARACTER_MAP[id]) return;
  try {
    localStorage.setItem(CHAR_STORAGE_KEY, id);
  } catch (_) {}
}

export function getStoredDuoConfig(primaryId = 'faruq') {
  if (typeof window === 'undefined') return { enabled: false, partnerId: 'alya' };
  try {
    const enabled = localStorage.getItem(DUO_STORAGE_KEY) === '1';
    let partnerId = localStorage.getItem(DUO_PARTNER_KEY) || 'alya';
    if (!CHARACTER_MAP[partnerId] || partnerId === primaryId) {
      const fallback = CHARACTERS.find((c) => c.id !== primaryId);
      partnerId = fallback ? fallback.id : 'alya';
    }
    return { enabled, partnerId };
  } catch (_) {
    return { enabled: false, partnerId: 'alya' };
  }
}

export function setStoredDuoConfig({ enabled, partnerId }) {
  if (typeof window === 'undefined') return;
  try {
    if (typeof enabled === 'boolean') {
      localStorage.setItem(DUO_STORAGE_KEY, enabled ? '1' : '0');
    }
    if (partnerId && CHARACTER_MAP[partnerId]) {
      localStorage.setItem(DUO_PARTNER_KEY, partnerId);
    }
  } catch (_) {}
}
