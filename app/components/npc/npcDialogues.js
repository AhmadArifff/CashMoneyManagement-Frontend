'use client';

function fmtIDR(n) {
  return 'Rp ' + Math.round(Number(n || 0)).toLocaleString('id-ID');
}

function getTimeGreeting() {
  const h = new Date().getHours();
  if (h >= 4 && h < 11) return 'Selamat pagi';
  if (h >= 11 && h < 15) return 'Selamat siang';
  if (h >= 15 && h < 18) return 'Selamat sore';
  return 'Selamat malam';
}

const STATIC_TIPS = [
  {
    mood: 'happy',
    badge: 'TIPS BERKAH',
    text: 'Menyisihkan sedekah di awal gajian membantu target bulanan terasa lebih ringan dan konsisten.',
    primaryAction: { label: 'Cek Zakat & Sedekah', kind: 'goto-charity' },
  },
  {
    mood: 'idle',
    badge: 'INFO NISAB',
    text: 'Zakat Maal dihitung 2,5% dari harta simpanan bersih jika sudah mencapai nisab 85 gram emas dan haul 1 tahun Hijriah.',
    primaryAction: { label: 'Atur Nisab & Haul', kind: 'open-charity-settings' },
  },
  {
    mood: 'happy',
    badge: '10 TEMA STUDIO',
    text: 'Bosan dengan suasana layar? Kamu bisa ganti ke 10 tema berbeda termasuk Madinah Sand, Midnight Gold, atau Daylight Editorial!',
    primaryAction: { label: 'Buka Theme Studio', kind: 'open-themes' },
  },
  {
    mood: 'idle',
    badge: 'LAPORAN RAPI',
    text: 'Saat ingin mencetak laporan keuangan, pilih mode PDF Kertas Putih agar hasil cetak tetap bersih dan hemat tinta.',
    primaryAction: { label: 'Lihat Laporan', kind: 'goto-reports' },
  },
];

export function buildNpcMessageDeck(appSnapshot = {}) {
  const {
    userName = '',
    totalIncome = 0,
    totalExpense = 0,
    totalAllocation = 0,
    totalCharity = 0,
    unpaidCount = 0,
    unpaidTotal = 0,
    charityData = null,
  } = appSnapshot;

  const firstName = userName ? userName.split(' ')[0] : 'Sahabat';
  const greeting = getTimeGreeting();
  const balance = totalIncome - totalExpense - totalAllocation - totalCharity;

  const deck = [];

  // 1. Prioritas: Zakat Penghasilan Wajib & Belum Lunas
  const zp = charityData?.zakat_penghasilan;
  if (zp?.is_wajib && zp.remaining_amount > 0) {
    deck.push({
      mood: 'reminder',
      badge: 'PENGINGAT ZAKAT',
      text: `Assalamu'alaikum ${firstName}, pemasukan bulan ini sudah mencapai nisab. Sisa kewajiban Zakat Penghasilan sebesar ${fmtIDR(zp.remaining_amount)}.`,
      primaryAction: {
        label: 'Tunaikan Zakat',
        kind: 'open-charity-tx',
        payload: { type: 'zakat_penghasilan', amount: zp.remaining_amount },
      },
    });
  }

  // 2. Prioritas: Tagihan Belum Terbayar
  if (unpaidCount > 0) {
    deck.push({
      mood: 'reminder',
      badge: `${unpaidCount} TAGIHAN AKTIF`,
      text: `${greeting}, ${firstName}! Ada ${unpaidCount} tagihan belum lunas senilai ${fmtIDR(unpaidTotal)}. Yuk bereskan agar bebas denda.`,
      primaryAction: { label: 'Lihat Notifikasi', kind: 'open-alerts' },
    });
  }

  // 3. Prioritas: Target Sedekah Bulanan
  const sed = charityData?.sedekah;
  if (sed && sed.target_amount > 0 && sed.remaining_amount > 0) {
    deck.push({
      mood: 'friendly',
      badge: `SEDEKAH ${sed.progress_percent}%`,
      text: `Target sedekah bulan ini (${sed.target_percent}%) sudah tercapai ${sed.progress_percent}%. Masih ada sisa ${fmtIDR(sed.remaining_amount)} untuk disalurkan.`,
      primaryAction: {
        label: 'Salurkan Sedekah',
        kind: 'open-charity-tx',
        payload: { type: 'sedekah', amount: sed.remaining_amount },
      },
    });
  }

  // 4. Ringkasan Saldo (Surplus / Defisit / Baru Mulai)
  if (totalIncome === 0 && totalExpense === 0) {
    deck.push({
      mood: 'happy',
      badge: 'SALAM KENAL',
      text: `Assalamu'alaikum ${firstName}! Saya Faruq, asisten keuanganmu. Yuk mulai catat pemasukan atau pengeluaran pertamamu hari ini.`,
      primaryAction: { label: '+ Catat Transaksi', kind: 'open-quick-add' },
    });
  } else if (balance >= 0) {
    deck.push({
      mood: 'happy',
      badge: 'ARUS KAS SURPLUS',
      text: `MasyaAllah ${firstName}, saldo bersih periode ini surplus ${fmtIDR(balance)}${totalCharity > 0 ? ` dengan ${fmtIDR(totalCharity)} harta sudah dibersihkan` : ''}!`,
      primaryAction: { label: '+ Catat Transaksi', kind: 'open-quick-add' },
    });
  } else {
    deck.push({
      mood: 'reminder',
      badge: 'PERLU PERHATIAN',
      text: `${greeting} ${firstName}, arus kas periode ini sedang defisit ${fmtIDR(Math.abs(balance))}. Yuk evaluasi pos pengeluaran dinamis di Laporan.`,
      primaryAction: { label: 'Cek Laporan', kind: 'goto-reports' },
    });
  }

  // 5. Tambahkan tips berputar agar klik berulang selalu segar
  STATIC_TIPS.forEach((tip) => deck.push(tip));

  return deck;
}

export function getDefaultNpcMood(appSnapshot = {}) {
  const zp = appSnapshot?.charityData?.zakat_penghasilan;
  if ((zp?.is_wajib && zp.remaining_amount > 0) || (appSnapshot?.unpaidCount || 0) > 0) {
    return 'reminder';
  }
  const balance =
    (appSnapshot?.totalIncome || 0) -
    (appSnapshot?.totalExpense || 0) -
    (appSnapshot?.totalAllocation || 0) -
    (appSnapshot?.totalCharity || 0);
  return balance >= 0 ? 'happy' : 'reminder';
}
