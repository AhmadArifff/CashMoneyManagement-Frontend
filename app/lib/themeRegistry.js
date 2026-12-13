export const THEME_STORAGE_KEY = 'cashmoney:theme_v1';
export const DEFAULT_THEME_ID = 'emerald-vault';

export const THEME_GROUPS = [
  { id: 'console', label: 'Pro & Financial Console', desc: 'Mode gelap presisi tinggi untuk kontrol arus kas harian' },
  { id: 'daylight', label: 'Crisp Daylight & Editorial', desc: 'Mode terang bersih & lapang, nyaman untuk audit laporan' },
  { id: 'workspace', label: 'Tactile & Modern Workspace', desc: 'Karakter meja kerja tegas dan arktik modern' },
  { id: 'heritage', label: 'Heritage & Warm Character', desc: 'Nuansa hangat Islami & ramah mata di malam hari' },
];

export const THEMES = [
  {
    id: 'emerald-vault',
    name: 'Emerald Vault',
    shortName: 'Emerald',
    group: 'console',
    mode: 'dark',
    shell: 'sidebar',
    shellLabel: 'Sidebar Klasik',
    fontLabel: 'Sora + Inter',
    tagline: 'Brankas finansial modern gelap dengan aksen zamrud-teal asli CashMoneyManagement.',
    metaThemeColor: '#0B1120',
    swatches: {
      canvas: '#0B1120',
      surface: '#0F172A',
      elevated: '#1E293B',
      border: '#334155',
      text: '#F8FAFC',
      muted: '#94A3B8',
      accent: '#10B981',
      accentFg: '#042419',
    },
    persona: {
      brandSubtitle: 'Brankas Arus Kas',
      dashboardTitle: 'Dashboard Ringkasan',
    },
    chart: {
      textColor: '#94A3B8',
      gridColor: '#1E293B',
      income: '#34D399',
      expense: '#FB7185',
      allocation: '#FBBF24',
    },
  },
  {
    id: 'obsidian-terminal',
    name: 'Obsidian Terminal',
    shortName: 'Obsidian',
    group: 'console',
    mode: 'dark',
    shell: 'compact-rail',
    shellLabel: 'Compact Rail',
    fontLabel: 'Jakarta + Mono',
    tagline: 'Konsol pro super rapat bergaya Editing Room dengan sudut tajam 6px dan fokus penuh pada angka.',
    metaThemeColor: '#0D0F12',
    swatches: {
      canvas: '#0D0F12',
      surface: '#151921',
      elevated: '#1C222D',
      border: '#2A3241',
      text: '#F1F5F9',
      muted: '#94A3B8',
      accent: '#14B8A6',
      accentFg: '#04241F',
    },
    persona: {
      brandSubtitle: 'Konsol Arus Kas',
      dashboardTitle: 'Telemetri Keuangan',
    },
    chart: {
      textColor: '#94A3B8',
      gridColor: '#232B38',
      income: '#2DD4BF',
      expense: '#F43F5E',
      allocation: '#F59E0B',
    },
  },
  {
    id: 'midnight-gold',
    name: 'Midnight Gold',
    shortName: 'Midnight',
    group: 'console',
    mode: 'dark',
    shell: 'sidebar',
    shellLabel: 'Sidebar Elegan',
    fontLabel: 'Newsreader + Inter',
    tagline: 'Nuansa private banking & Syariah luxury: arang hangat dipadu emas sampanye yang kalem.',
    metaThemeColor: '#11100E',
    swatches: {
      canvas: '#11100E',
      surface: '#1A1815',
      elevated: '#24211C',
      border: '#363128',
      text: '#F7F4ED',
      muted: '#B5ADA0',
      accent: '#D4AF37',
      accentFg: '#14120C',
    },
    persona: {
      brandSubtitle: 'Private Wealth Ledger',
      dashboardTitle: 'Ringkasan Kekayaan & Amanah',
    },
    chart: {
      textColor: '#B5ADA0',
      gridColor: '#2B2720',
      income: '#34D399',
      expense: '#FB7185',
      allocation: '#D4AF37',
    },
  },
  {
    id: 'daylight-editorial',
    name: 'Daylight Editorial',
    shortName: 'Editorial',
    group: 'daylight',
    mode: 'light',
    shell: 'editorial-top',
    shellLabel: 'Centered Top Nav',
    fontLabel: 'Newsreader Serif',
    tagline: 'Buku kas bergaya majalah di atas kertas krem hangat dengan navigasi atas lapang tanpa sidebar berat.',
    metaThemeColor: '#F6F3EC',
    swatches: {
      canvas: '#F6F3EC',
      surface: '#FFFFFF',
      elevated: '#EFEAE0',
      border: '#D6CEC0',
      text: '#18181B',
      muted: '#57534E',
      accent: '#C2410C',
      accentFg: '#FFFFFF',
    },
    persona: {
      brandSubtitle: 'Jurnal Keuangan',
      dashboardTitle: 'Ringkasan Jurnal Arus Kas',
    },
    chart: {
      textColor: '#57534E',
      gridColor: '#E5DFD3',
      income: '#15803D',
      expense: '#C2410C',
      allocation: '#B45309',
    },
  },
  {
    id: 'swiss-banking',
    name: 'Swiss Banking',
    shortName: 'Swiss',
    group: 'daylight',
    mode: 'light',
    shell: 'sidebar',
    shellLabel: 'Sidebar Bersih',
    fontLabel: 'Inter + Mono',
    tagline: 'Presisi perbankan Swiss: putih bersih, kontras hitam tajam, ideal untuk kerja siang hari.',
    metaThemeColor: '#F8FAFC',
    swatches: {
      canvas: '#F8FAFC',
      surface: '#FFFFFF',
      elevated: '#F1F5F9',
      border: '#CBD5E1',
      text: '#0F172A',
      muted: '#475569',
      accent: '#0F766E',
      accentFg: '#FFFFFF',
    },
    persona: {
      brandSubtitle: 'Neraca Pribadi',
      dashboardTitle: 'Ringkasan Neraca & Likuiditas',
    },
    chart: {
      textColor: '#475569',
      gridColor: '#E2E8F0',
      income: '#0F766E',
      expense: '#BE123C',
      allocation: '#B45309',
    },
  },
  {
    id: 'matcha-ledger',
    name: 'Matcha Ledger',
    shortName: 'Matcha',
    group: 'daylight',
    mode: 'light',
    shell: 'sidebar',
    shellLabel: 'Sidebar Organik',
    fontLabel: 'Jakarta + Mono',
    tagline: 'Terinspirasi Kakeibo Jepang: hijau sage lembut yang menenangkan saat menata anggaran.',
    metaThemeColor: '#F2F6F3',
    swatches: {
      canvas: '#F2F6F3',
      surface: '#FCFDFC',
      elevated: '#E6EFE8',
      border: '#C9D8CD',
      text: '#132219',
      muted: '#465C4F',
      accent: '#1F6F5C',
      accentFg: '#FFFFFF',
    },
    persona: {
      brandSubtitle: 'Buku Kas Kakeibo',
      dashboardTitle: 'Catatan Keuangan Terencana',
    },
    chart: {
      textColor: '#465C4F',
      gridColor: '#DCE7DF',
      income: '#1F6F5C',
      expense: '#B8471F',
      allocation: '#B45309',
    },
  },
  {
    id: 'tactile-workbench',
    name: 'Tactile Workbench',
    shortName: 'Tactile',
    group: 'workspace',
    mode: 'light',
    shell: 'tactile-dock',
    shellLabel: 'Floating Pill Dock',
    fontLabel: 'Space Grotesk',
    tagline: 'Meja kerja energik dengan border hitam 2px, offset shadow tegas, dan efek tombol tekan fisik.',
    metaThemeColor: '#EEF2F6',
    swatches: {
      canvas: '#EEF2F6',
      surface: '#FFFFFF',
      elevated: '#E2E8F0',
      border: '#0F172A',
      text: '#0F172A',
      muted: '#334155',
      accent: '#1D4ED8',
      accentFg: '#FFFFFF',
    },
    persona: {
      brandSubtitle: 'Workbench Finansial',
      dashboardTitle: 'Kontrol Cepat Arus Kas',
    },
    chart: {
      textColor: '#334155',
      gridColor: '#CBD5E1',
      income: '#047857',
      expense: '#B91C1C',
      allocation: '#1D4ED8',
    },
  },
  {
    id: 'nordic-slate',
    name: 'Nordic Slate',
    shortName: 'Nordic',
    group: 'workspace',
    mode: 'dark',
    shell: 'sidebar',
    shellLabel: 'Sidebar Arktik',
    fontLabel: 'Inter + Mono',
    tagline: 'Mode gelap dingin yang lembut tanpa hitam pekat, nyaman untuk audit keuangan di malam hari.',
    metaThemeColor: '#1E2430',
    swatches: {
      canvas: '#1E2430',
      surface: '#252C3A',
      elevated: '#2E3748',
      border: '#3E485B',
      text: '#ECEFF4',
      muted: '#A6B1C2',
      accent: '#38BDF8',
      accentFg: '#082F49',
    },
    persona: {
      brandSubtitle: 'Nordic Cash Desk',
      dashboardTitle: 'Pantauan Arus Kas & Tabungan',
    },
    chart: {
      textColor: '#A6B1C2',
      gridColor: '#333D4F',
      income: '#34D399',
      expense: '#FB7185',
      allocation: '#38BDF8',
    },
  },
  {
    id: 'madinah-sand',
    name: 'Madinah Sand',
    shortName: 'Madinah',
    group: 'heritage',
    mode: 'light',
    shell: 'editorial-top',
    shellLabel: 'Centered Top Nav',
    fontLabel: 'Newsreader + Inter',
    tagline: 'Hangatnya batu pasir & hijau zamrud, sangat selaras dengan nuansa pembersihan harta Zakat & Sedekah.',
    metaThemeColor: '#F8F4EA',
    swatches: {
      canvas: '#F8F4EA',
      surface: '#FFFDF8',
      elevated: '#EFE7D6',
      border: '#D8CCB6',
      text: '#231F1A',
      muted: '#5C5346',
      accent: '#166534',
      accentFg: '#FFFFFF',
    },
    persona: {
      brandSubtitle: 'Baitul Maal Pribadi',
      dashboardTitle: 'Ringkasan Harta & Keberkahan',
    },
    chart: {
      textColor: '#5C5346',
      gridColor: '#E5DCCB',
      income: '#166534',
      expense: '#B91C1C',
      allocation: '#B45309',
    },
  },
  {
    id: 'coffee-espresso',
    name: 'Coffee Espresso',
    shortName: 'Espresso',
    group: 'heritage',
    mode: 'dark',
    shell: 'sidebar',
    shellLabel: 'Sidebar Hangat',
    fontLabel: 'Sora + Inter',
    tagline: 'Gelap cokelat kopi ramah mata (low blue-light), ideal saat mencatat pengeluaran sebelum tidur.',
    metaThemeColor: '#161210',
    swatches: {
      canvas: '#161210',
      surface: '#211B18',
      elevated: '#2C2420',
      border: '#40342E',
      text: '#F5EFEA',
      muted: '#BCAEA4',
      accent: '#F59E0B',
      accentFg: '#1C1304',
    },
    persona: {
      brandSubtitle: 'Catatan Kas Harian',
      dashboardTitle: 'Ringkasan Santai Arus Kas',
    },
    chart: {
      textColor: '#BCAEA4',
      gridColor: '#342A25',
      income: '#34D399',
      expense: '#FB7185',
      allocation: '#F59E0B',
    },
  },
];

export const THEME_MAP = Object.fromEntries(THEMES.map((t) => [t.id, t]));

export function isValidThemeId(id) {
  return Boolean(typeof id === 'string' && THEME_MAP[id]);
}

export function getThemeById(id) {
  return THEME_MAP[id] || THEME_MAP[DEFAULT_THEME_ID];
}

export async function syncThemeToServer(themeId) {
  if (typeof window === 'undefined' || !isValidThemeId(themeId)) return { synced: false };
  const token = localStorage.getItem('cashmoney:token');
  if (!token) return { synced: false };

  const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
  const apiBase = rawApiUrl.replace(/\/health\/?$/i, '').replace(/\/+$/, '');
  try {
    const res = await fetch(`${apiBase}/profile/theme`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ theme_id: themeId }),
    });
    if (!res.ok) return { synced: false };
    const json = await res.json().catch(() => ({}));
    return json?.data || { synced: true };
  } catch (_) {
    return { synced: false };
  }
}

export function getStoredThemeId() {
  if (typeof window === 'undefined') return DEFAULT_THEME_ID;
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && THEME_MAP[saved]) return saved;
  } catch (_) {}
  return DEFAULT_THEME_ID;
}

export function applyTheme(themeId, { persist = true, emit = true } = {}) {
  const theme = getThemeById(themeId);
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme.id);
    root.setAttribute('data-theme-mode', theme.mode);
    root.setAttribute('data-shell', theme.shell);

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme.metaThemeColor);
  }

  if (persist && typeof window !== 'undefined') {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme.id);
    } catch (_) {}
  }

  if (emit && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('cashmoney:theme-changed', { detail: theme }));
  }

  return theme;
}

export function getThemeChartTokens() {
  const id = typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') : DEFAULT_THEME_ID;
  return getThemeById(id).chart;
}

// Inline anti-FOUC script injected into <head> in app/layout.js
const COMPACT_THEME_META = Object.fromEntries(
  THEMES.map((t) => [t.id, [t.mode, t.shell, t.metaThemeColor]])
);

export const ANTI_FOUC_SCRIPT = `(function(){try{var k='${THEME_STORAGE_KEY}';var m=${JSON.stringify(
  COMPACT_THEME_META
)};var id=localStorage.getItem(k)||'${DEFAULT_THEME_ID}';if(!m[id])id='${DEFAULT_THEME_ID}';var info=m[id];var r=document.documentElement;r.setAttribute('data-theme',id);r.setAttribute('data-theme-mode',info[0]);r.setAttribute('data-shell',info[1]);var mt=document.querySelector('meta[name="theme-color"]');if(mt)mt.setAttribute('content',info[2]);}catch(e){}})();`;
