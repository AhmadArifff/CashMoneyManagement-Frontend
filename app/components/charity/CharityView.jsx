'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  TARGET_CATEGORIES,
  TX_TYPE_META,
  getAuthToken,
  getCurrentMonthIso,
  formatIDR,
  formatDateID,
  formatMonthLabel,
  fetchCharitySummary,
  updateCharitySettings,
  createCharityTarget,
  updateCharityTarget,
  deleteCharityTarget,
  saveCharityTransaction,
  deleteCharityTransaction,
  triggerBrowserCharityReminders,
} from '../../lib/charityApi';
import CharitySettingsModal from './CharitySettingsModal';
import CharityTargetModal from './CharityTargetModal';
import CharityTransactionModal from './CharityTransactionModal';

function notifyToast(msg, kind = 'ok') {
  if (typeof window !== 'undefined' && typeof window.__cashToast === 'function') {
    window.__cashToast(msg, kind);
  }
}

export default function CharityView() {
  const [periodMonth, setPeriodMonth] = useState(getCurrentMonthIso());
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [txFilter, setTxFilter] = useState('all');

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const [targetModalOpen, setTargetModalOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState(null);
  const [savingTarget, setSavingTarget] = useState(false);

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txInitialData, setTxInitialData] = useState(null);
  const [savingTx, setSavingTx] = useState(false);

  const loadSummary = useCallback(
    async (monthOverride) => {
      const token = getAuthToken();
      if (!token) {
        setSummary(null);
        return;
      }

      const targetMonth = monthOverride || periodMonth;
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await fetchCharitySummary(targetMonth);
        const data = res?.data || null;
        setSummary(data);

        if (typeof window !== 'undefined' && window.__cashApp && typeof window.__cashApp.setCharityData === 'function') {
          window.__cashApp.setCharityData(data);
        }

        if (data?.reminders?.length && data?.settings?.browser_notif_enabled) {
          triggerBrowserCharityReminders(data.reminders, true);
        }
      } catch (err) {
        if (err?.code !== 'unauthorized') {
          setErrorMsg(err?.message || 'Gagal memuat data Zakat & Sedekah.');
        }
      } finally {
        setLoading(false);
      }
    },
    [periodMonth]
  );

  useEffect(() => {
    loadSummary(periodMonth);
  }, [periodMonth, loadSummary]);

  useEffect(() => {
    const handleSync = () => {
      loadSummary(periodMonth);
    };
    const handleOpenTx = (e) => {
      const detail = e?.detail || {};
      setTxInitialData(detail);
      setTxModalOpen(true);
    };
    const handleOpenSettings = () => {
      setSettingsOpen(true);
    };

    window.addEventListener('cashmoney:sync', handleSync);
    window.addEventListener('cashmoney:open-charity-tx', handleOpenTx);
    window.addEventListener('cashmoney:open-charity-settings', handleOpenSettings);
    return () => {
      window.removeEventListener('cashmoney:sync', handleSync);
      window.removeEventListener('cashmoney:open-charity-tx', handleOpenTx);
      window.removeEventListener('cashmoney:open-charity-settings', handleOpenSettings);
    };
  }, [loadSummary, periodMonth]);

  async function handleSaveSettings(payload) {
    setSavingSettings(true);
    try {
      await updateCharitySettings(payload);
      setSettingsOpen(false);
      notifyToast('Pengaturan Zakat & Sedekah berhasil disimpan.');
      await loadSummary(periodMonth);
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleSaveTarget(payload) {
    setSavingTarget(true);
    try {
      if (payload.id) {
        await updateCharityTarget(payload.id, payload);
        notifyToast('Tujuan sedekah diperbarui.');
      } else {
        await createCharityTarget(payload);
        notifyToast('Tujuan sedekah ditambahkan.');
      }
      setTargetModalOpen(false);
      setEditingTarget(null);
      await loadSummary(periodMonth);
    } finally {
      setSavingTarget(false);
    }
  }

  async function handleDeleteTarget(target) {
    if (!window.confirm(`Hapus tujuan sedekah "${target.name}"? Riwayat transaksi lama tetap aman tersimpan.`)) return;
    try {
      await deleteCharityTarget(target.id);
      notifyToast('Tujuan sedekah dihapus.');
      await loadSummary(periodMonth);
    } catch (err) {
      notifyToast(err?.message || 'Gagal menghapus tujuan.', 'err');
    }
  }

  async function handleSaveTx(payload) {
    setSavingTx(true);
    try {
      await saveCharityTransaction(payload);
      setTxModalOpen(false);
      setTxInitialData(null);
      notifyToast(payload.id ? 'Catatan penyaluran diperbarui.' : 'Alhamdulillah, penyaluran berhasil dicatat!');
      await loadSummary(periodMonth);
    } finally {
      setSavingTx(false);
    }
  }

  async function handleDeleteTx(tx) {
    if (!window.confirm(`Hapus catatan ${tx.recipient_name} senilai ${formatIDR(tx.amount)}?`)) return;
    try {
      await deleteCharityTransaction(tx.id);
      notifyToast('Catatan penyaluran dihapus.');
      await loadSummary(periodMonth);
    } catch (err) {
      notifyToast(err?.message || 'Gagal menghapus transaksi.', 'err');
    }
  }

  const zp = summary?.zakat_penghasilan;
  const zm = summary?.zakat_maal;
  const sedekah = summary?.sedekah;
  const targets = sedekah?.targets || [];
  const transactions = summary?.transactions || [];
  const totalAllocPct = sedekah?.total_allocation_percent || 0;
  const remainingAllocPct = Math.max(0, Number((100 - totalAllocPct).toFixed(2)));

  const filteredTxs = transactions.filter((tx) => {
    if (txFilter === 'all') return true;
    return tx.type === txFilter;
  });

  function renderZakatStatusBadge(status) {
    if (status === 'paid') {
      return (
        <span className="rounded-full border border-emerald-500/40 bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
          LUNAS / BERSIH
        </span>
      );
    }
    if (status === 'partial') {
      return (
        <span className="rounded-full border border-amber-500/40 bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-300">
          SEBAGIAN DIBAYAR
        </span>
      );
    }
    if (status === 'unpaid' || status === 'due') {
      return (
        <span className="rounded-full border border-rose-500/40 bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-rose-300">
          WAJIB ZAKAT
        </span>
      );
    }
    if (status === 'approaching') {
      return (
        <span className="rounded-full border border-amber-500/40 bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-300">
          DEKAT HAUL
        </span>
      );
    }
    if (status === 'set_haul') {
      return (
        <span className="rounded-full border border-sky-500/40 bg-sky-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-300">
          ATUR TGL HAUL
        </span>
      );
    }
    if (status === 'tracking') {
      return (
        <span className="rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-300">
          PROSES HAUL
        </span>
      );
    }
    return (
      <span className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-slate-300">
        BELUM NISAB
      </span>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
            Zakat &amp; Sedekah
          </h1>
          <p className="text-[13px] text-slate-400">
            Pembersihan harta (Zakat 2,5%), target sedekah bulanan, dan pengingat penyaluran untuk{' '}
            <strong className="text-teal-300">{formatMonthLabel(periodMonth)}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900 px-2.5 py-1.5">
            <span className="text-[11px] font-semibold text-slate-400">Periode:</span>
            <input
              type="month"
              aria-label="Pilih bulan periode zakat dan sedekah"
              value={periodMonth}
              onChange={(e) => setPeriodMonth(e.target.value || getCurrentMonthIso())}
              className="bg-transparent font-mono text-xs font-semibold text-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-800/90 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-teal-500/50 hover:text-white transition"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            Pengaturan &amp; Nisab
          </button>

          <button
            type="button"
            data-npc-anchor="charity-add"
            onClick={() => {
              setTxInitialData({ type: 'sedekah', period_month: periodMonth });
              setTxModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:from-teal-400 hover:to-emerald-400 transition shadow-lg shadow-teal-500/20"
          >
            + Catat Penyaluran
          </button>
        </div>
      </div>

      {/* Info Nisab & Migration Alert */}
      {summary?.migration_required && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200 space-y-1">
          <p className="font-bold text-amber-300">Tabel Zakat &amp; Sedekah belum dibuat di Supabase</p>
          <p className="leading-relaxed">
            Jalankan file <code className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-amber-100">migrations/001_charity_zakat_sedekah.sql</code> di Supabase SQL Editor terlebih dahulu agar pengaturan, tujuan sedekah, dan riwayat penyaluran dapat disimpan.
          </p>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300 flex items-center justify-between gap-2">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => loadSummary(periodMonth)}
            className="rounded-lg border border-rose-400/40 px-2.5 py-1 text-[11px] font-bold hover:bg-rose-500/20"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* 3 Kartu Utama: Zakat Penghasilan, Target Sedekah Bulanan, Zakat Maal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5">
        {/* Kartu 1: Zakat Penghasilan */}
        <div data-npc-anchor="zakat-card" className="rounded-2xl border border-slate-800/90 bg-slate-900/90 p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-teal-400 uppercase tracking-wider">Zakat Penghasilan (2,5%)</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Metode: <strong className="text-slate-200 uppercase">{zp?.method || 'bruto'}</strong>
                </p>
              </div>
              {renderZakatStatusBadge(zp?.status)}
            </div>

            <div>
              <p className="text-[11px] text-slate-400">
                {zp?.is_wajib ? 'Sisa Kewajiban Bulan Ini' : 'Estimasi Kewajiban Bulan Ini'}
              </p>
              <p className="font-mono text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
                {loading && !summary ? '...' : formatIDR(zp?.remaining_amount || 0)}
              </p>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Dasar Penghasilan</span>
                <span className="text-slate-200 font-semibold">{formatIDR(zp?.zakatable_income || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Nisab Bulanan</span>
                <span className="text-slate-300">{formatIDR(zp?.nisab_monthly || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Sudah Ditunaikan</span>
                <span className="text-emerald-400 font-bold">{formatIDR(zp?.paid_amount || 0)}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setTxInitialData({
                type: 'zakat_penghasilan',
                amount: zp?.remaining_amount || zp?.obligation_amount || 0,
                recipient_name: 'BAZNAS / Lembaga Amil Zakat',
                period_month: periodMonth,
              });
              setTxModalOpen(true);
            }}
            className="w-full rounded-xl border border-teal-500/40 bg-teal-500/15 py-2.5 text-xs font-bold text-teal-200 hover:bg-teal-500/25 transition"
          >
            {zp?.is_wajib && zp?.remaining_amount > 0 ? 'Tunaikan Zakat Penghasilan' : 'Catat Zakat Penghasilan'}
          </button>
        </div>

        {/* Kartu 2: Target Sedekah Bulanan */}
        <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-900 p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                  Target Sedekah ({sedekah?.target_percent ?? 2.5}%)
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Dari pemasukan {formatIDR(sedekah?.monthly_income || 0)}
                </p>
              </div>
              <span className="rounded-full border border-emerald-500/40 bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-emerald-300">
                {sedekah?.progress_percent ?? 0}%
              </span>
            </div>

            <div>
              <p className="text-[11px] text-slate-400">Target Sedekah Bulan Ini</p>
              <p className="font-mono text-2xl sm:text-3xl font-extrabold text-emerald-300 mt-0.5">
                {loading && !summary ? '...' : formatIDR(sedekah?.target_amount || 0)}
              </p>
            </div>

            <div className="space-y-2">
              <div className="h-2.5 w-full overflow-hidden rounded-full border border-slate-800 bg-slate-950">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-500"
                  style={{ width: `${sedekah?.progress_percent ?? 0}%` }}
                />
              </div>
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">
                  Tersalurkan: <strong className="text-emerald-300">{formatIDR(sedekah?.paid_amount || 0)}</strong>
                </span>
                <span className="text-slate-400">
                  Sisa: <strong className="text-amber-300">{formatIDR(sedekah?.remaining_amount || 0)}</strong>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setTxInitialData({
                type: 'sedekah',
                amount: sedekah?.remaining_amount || 0,
                period_month: periodMonth,
              });
              setTxModalOpen(true);
            }}
            className="w-full rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:from-teal-400 hover:to-emerald-400 transition shadow-md shadow-emerald-500/20"
          >
            + Salurkan Sedekah Bulan Ini
          </button>
        </div>

        {/* Kartu 3: Zakat Maal & Haul */}
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/90 p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-sky-400 uppercase tracking-wider">Zakat Maal (Harta 2,5%)</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Acuan {summary?.nisab?.nisab_grams || 85}gr emas ({formatIDR(summary?.nisab?.gold_price_per_gram || 1500000)}/gr)
                </p>
              </div>
              {renderZakatStatusBadge(zm?.status)}
            </div>

            <div>
              <p className="text-[11px] text-slate-400">Harta Bersih Tersimpan</p>
              <p className="font-mono text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
                {loading && !summary ? '...' : formatIDR(zm?.net_assets || 0)}
              </p>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Nisab Tahunan</span>
                <span className="text-slate-300">{formatIDR(zm?.nisab_yearly || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Estimasi Zakat (2,5%)</span>
                <span className="text-sky-300 font-bold">{formatIDR(zm?.obligation_amount || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status Haul (354h)</span>
                <span className="text-amber-300 font-semibold">
                  {!zm?.haul_due_date
                    ? 'Belum diatur'
                    : zm.haul_days_remaining <= 0
                    ? 'Sudah Jatuh Tempo'
                    : `H-${zm.haul_days_remaining} (${formatDateID(zm.haul_due_date)})`}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-xs font-semibold text-slate-200 hover:border-sky-500/50 transition"
            >
              Atur Aset &amp; Haul
            </button>
            <button
              type="button"
              onClick={() => {
                setTxInitialData({
                  type: 'zakat_maal',
                  amount: zm?.remaining_amount || zm?.obligation_amount || 0,
                  recipient_name: 'Penyaluran Zakat Maal',
                  period_month: periodMonth,
                });
                setTxModalOpen(true);
              }}
              className="rounded-xl border border-sky-500/40 bg-sky-500/15 py-2.5 text-xs font-bold text-sky-200 hover:bg-sky-500/25 transition"
            >
              Tunaikan Maal
            </button>
          </div>
        </div>
      </div>

      {/* Alokasi Tujuan / Penerima Sedekah */}
      <div data-npc-anchor="charity-targets" className="rounded-2xl border border-slate-800/90 bg-slate-900/85 p-5 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Alokasi Tujuan Sedekah Bulan Ini
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Bagi target sedekahmu ke tujuan penerima (total bobot teralokasi:{' '}
              <strong className={totalAllocPct === 100 ? 'text-emerald-400' : 'text-amber-300'}>
                {totalAllocPct}% / 100%
              </strong>
              ).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingTarget(null);
              setTargetModalOpen(true);
            }}
            className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 transition"
          >
            + Tambah Tujuan Sedekah
          </button>
        </div>

        {!targets.length ? (
          <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-6 text-center space-y-2.5">
            <p className="text-sm font-semibold text-slate-200">Belum ada tujuan penerima sedekah</p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Tambahkan tujuan seperti Orang Tua, Anak Yatim, Masjid, atau Lembaga Zakat beserta persentase pembagiannya agar penyaluran tiap bulan lebih terarah.
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingTarget(null);
                setTargetModalOpen(true);
              }}
              className="mt-1 inline-flex rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-4 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30 transition"
            >
              + Buat Tujuan Pertama
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {targets.map((t) => {
              const catMeta = TARGET_CATEGORIES[t.category] || TARGET_CATEGORIES.umum;
              return (
                <div
                  key={t.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-3 hover:border-emerald-500/30 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: catMeta.color }} />
                        <p className="text-sm font-bold text-white truncate">{t.name}</p>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {catMeta.label} · Porsi <strong className="font-mono text-emerald-300">{t.allocation_percent}%</strong>
                      </p>
                      {t.account_info && (
                        <p className="text-[11px] font-mono text-slate-400 mt-1 truncate" title={t.account_info}>
                          Rek: {t.account_info}
                        </p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10.5px] font-bold border ${
                        t.status === 'paid'
                          ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
                          : 'border-amber-500/30 bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {t.progress_percent}%
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900 border border-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-500"
                        style={{ width: `${t.progress_percent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-400">
                        Disalurkan: <strong className="text-emerald-300">{formatIDR(t.paid_amount)}</strong>
                      </span>
                      <span className="text-slate-400">
                        Target: <strong className="text-white">{formatIDR(t.target_amount)}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => {
                        setTxInitialData({
                          type: 'sedekah',
                          target_id: t.id,
                          recipient_name: t.name,
                          amount: t.remaining_amount > 0 ? t.remaining_amount : t.target_amount,
                          period_month: periodMonth,
                        });
                        setTxModalOpen(true);
                      }}
                      className="rounded-lg border border-teal-500/30 bg-teal-500/15 px-3 py-1.5 text-[11px] font-bold text-teal-200 hover:bg-teal-500/25 transition"
                    >
                      {t.remaining_amount > 0 ? `Salurkan (${formatIDR(t.remaining_amount)})` : '+ Salurkan Lagi'}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTarget(t);
                          setTargetModalOpen(true);
                        }}
                        className="text-[11px] font-semibold text-slate-400 hover:text-white transition"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTarget(t)}
                        className="text-[11px] font-semibold text-rose-400 hover:text-rose-300 transition"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {sedekah?.unassigned_paid_amount > 0 && (
          <p className="text-xs text-slate-400">
            Sedekah umum bulan ini (di luar daftar target di atas):{' '}
            <strong className="font-mono text-emerald-300">{formatIDR(sedekah.unassigned_paid_amount)}</strong>
          </p>
        )}
      </div>

      {/* Riwayat Penyaluran */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/85 p-5 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-white">Riwayat Penyaluran Zakat &amp; Sedekah</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Total tersalurkan sepanjang waktu:{' '}
              <strong className="font-mono text-emerald-300">{formatIDR(summary?.totals?.total_charity_all || 0)}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1">
            {[
              { key: 'all', label: 'Semua' },
              { key: 'zakat_penghasilan', label: 'Zakat Profesi' },
              { key: 'zakat_maal', label: 'Zakat Maal' },
              { key: 'sedekah', label: 'Sedekah' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setTxFilter(tab.key)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                  txFilter === tab.key
                    ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-2.5 px-3">Tanggal</th>
                <th className="py-2.5 px-3">Jenis</th>
                <th className="py-2.5 px-3">Penerima / Tujuan</th>
                <th className="py-2.5 px-3">Catatan</th>
                <th className="py-2.5 px-3 text-right">Nominal</th>
                <th className="py-2.5 px-3 text-center">Bukti</th>
                <th className="py-2.5 px-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-xs">
              {!filteredTxs.length ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Belum ada catatan penyaluran pada filter ini.
                  </td>
                </tr>
              ) : (
                filteredTxs.map((tx) => {
                  const meta = TX_TYPE_META[tx.type] || TX_TYPE_META.sedekah;
                  return (
                    <tr key={tx.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3 px-3 font-mono text-slate-300 whitespace-nowrap">
                        <div>{formatDateID(tx.date)}</div>
                        <div className="text-[10px] text-slate-500">Periode {tx.period_month || '-'}</div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${meta.badgeClass}`}>
                          {meta.shortLabel}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-white">{tx.recipient_name}</td>
                      <td className="py-3 px-3 text-slate-400 max-w-[200px] truncate">{tx.note || '-'}</td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-emerald-300 whitespace-nowrap">
                        {formatIDR(tx.amount)}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {tx.attachment_url ? (
                          <button
                            type="button"
                            onClick={() => window.__cashApp?.openAttachmentPreview?.(tx.attachment_url)}
                            className="rounded-lg border border-teal-500/30 bg-teal-500/15 px-2.5 py-1 text-[10.5px] font-bold text-teal-300 hover:bg-teal-500/25"
                          >
                            Lihat
                          </button>
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setTxInitialData(tx);
                              setTxModalOpen(true);
                            }}
                            className="text-[11px] font-semibold text-slate-300 hover:text-white"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTx(tx)}
                            className="text-[11px] font-semibold text-rose-400 hover:text-rose-300"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <CharitySettingsModal
        open={settingsOpen}
        settings={summary?.settings}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
        saving={savingSettings}
      />

      <CharityTargetModal
        open={targetModalOpen}
        target={editingTarget}
        remainingPercent={remainingAllocPct}
        onClose={() => {
          setTargetModalOpen(false);
          setEditingTarget(null);
        }}
        onSave={handleSaveTarget}
        saving={savingTarget}
      />

      <CharityTransactionModal
        open={txModalOpen}
        initialData={txInitialData}
        targets={targets}
        summary={summary}
        periodMonth={periodMonth}
        onClose={() => {
          setTxModalOpen(false);
          setTxInitialData(null);
        }}
        onSave={handleSaveTx}
        saving={savingTx}
      />
    </div>
  );
}
