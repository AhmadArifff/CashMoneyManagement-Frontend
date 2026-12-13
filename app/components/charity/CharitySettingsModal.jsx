'use client';

import { useEffect, useState } from 'react';
import {
  formatIDR,
  formatNumberID,
  parseNumberID,
  getBrowserNotifPermission,
  requestBrowserNotifPermission,
} from '../../lib/charityApi';

const SEDEKAH_PRESETS = [2.5, 5, 10, 15];

export default function CharitySettingsModal({ open, settings, onClose, onSave, saving }) {
  const [form, setForm] = useState({
    zakat_method: 'bruto',
    gold_price_per_gram: '1.500.000',
    nisab_grams: '85',
    sedekah_target_percent: '2.5',
    reminder_day_of_month: '25',
    reminder_friday_enabled: true,
    browser_notif_enabled: false,
    haul_start_date: '',
    maal_other_assets: '',
    maal_short_term_debt: '',
    include_allocations_in_maal: true,
  });
  const [notifPerm, setNotifPerm] = useState('default');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setNotifPerm(getBrowserNotifPermission());
    setErrorMsg('');
    if (settings) {
      setForm({
        zakat_method: settings.zakat_method === 'netto' ? 'netto' : 'bruto',
        gold_price_per_gram: formatNumberID(settings.gold_price_per_gram ?? 1500000),
        nisab_grams: String(settings.nisab_grams ?? 85),
        sedekah_target_percent: String(settings.sedekah_target_percent ?? 2.5),
        reminder_day_of_month: String(settings.reminder_day_of_month ?? 25),
        reminder_friday_enabled: settings.reminder_friday_enabled !== false,
        browser_notif_enabled: Boolean(settings.browser_notif_enabled),
        haul_start_date: settings.haul_start_date || '',
        maal_other_assets: settings.maal_other_assets ? formatNumberID(settings.maal_other_assets) : '',
        maal_short_term_debt: settings.maal_short_term_debt ? formatNumberID(settings.maal_short_term_debt) : '',
        include_allocations_in_maal: settings.include_allocations_in_maal !== false,
      });
    }
  }, [open, settings]);

  if (!open) return null;

  const goldPriceNum = parseNumberID(form.gold_price_per_gram);
  const nisabGramsNum = Math.max(1, Number(form.nisab_grams || 85));
  const previewNisabYearly = Math.round(goldPriceNum * nisabGramsNum);
  const previewNisabMonthly = Math.round(previewNisabYearly / 12);

  async function handleEnableBrowserNotif() {
    const res = await requestBrowserNotifPermission();
    setNotifPerm(res);
    if (res === 'granted') {
      setForm((prev) => ({ ...prev, browser_notif_enabled: true }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');

    const sedekahPct = Number(String(form.sedekah_target_percent).replace(',', '.'));
    const remDay = parseInt(form.reminder_day_of_month, 10);

    if (!goldPriceNum || goldPriceNum <= 0) {
      setErrorMsg('Harga emas per gram wajib lebih dari Rp 0.');
      return;
    }
    if (!Number.isFinite(sedekahPct) || sedekahPct < 0 || sedekahPct > 100) {
      setErrorMsg('Target sedekah harus antara 0% sampai 100%.');
      return;
    }
    if (!Number.isInteger(remDay) || remDay < 1 || remDay > 31) {
      setErrorMsg('Tanggal pengingat bulanan harus antara 1 sampai 31.');
      return;
    }

    try {
      await onSave({
        zakat_method: form.zakat_method,
        gold_price_per_gram: goldPriceNum,
        nisab_grams: nisabGramsNum,
        sedekah_target_percent: sedekahPct,
        reminder_day_of_month: remDay,
        reminder_friday_enabled: form.reminder_friday_enabled,
        browser_notif_enabled: form.browser_notif_enabled,
        haul_start_date: form.haul_start_date || null,
        maal_other_assets: parseNumberID(form.maal_other_assets),
        maal_short_term_debt: parseNumberID(form.maal_short_term_debt),
        include_allocations_in_maal: form.include_allocations_in_maal,
      });
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal menyimpan pengaturan.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="charitySettingsTitle"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700/80 bg-slate-900 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-5 py-4 backdrop-blur-md">
          <div>
            <h2 id="charitySettingsTitle" className="font-display text-base sm:text-lg font-bold text-white">
              Pengaturan Zakat, Target Sedekah &amp; Pengingat
            </h2>
            <p className="text-xs text-slate-400">Sesuaikan acuan nisab emas, persentase sedekah, dan jadwal notifikasi.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white transition"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
              {errorMsg}
            </div>
          )}

          {/* Bagian 1: Zakat Penghasilan & Nisab */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-teal-400">1. Zakat Penghasilan &amp; Acuan Nisab</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Metode Hitung Penghasilan</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'bruto', title: 'Bruto', desc: 'Total pemasukan' },
                    { key: 'netto', title: 'Netto', desc: 'Kurangi biaya tetap' },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, zakat_method: opt.key }))}
                      className={`rounded-xl border px-3 py-2 text-left transition ${
                        form.zakat_method === opt.key
                          ? 'border-teal-500/60 bg-teal-500/15 text-white'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <span className="block text-xs font-bold">{opt.title}</span>
                      <span className="block text-[10.5px] opacity-80">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Harga Emas Acuan / Gram (Rp)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.gold_price_per_gram}
                  onChange={(e) => setForm((p) => ({ ...p, gold_price_per_gram: formatNumberID(e.target.value) }))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 font-mono text-sm text-white focus:border-teal-500 focus:outline-none"
                  placeholder="1.500.000"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-teal-500/20 bg-teal-500/5 p-3 text-xs">
              <div>
                <span className="block text-[10.5px] text-slate-400">Standar Nisab Emas</span>
                <div className="mt-1 flex items-center gap-1.5">
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    value={form.nisab_grams}
                    onChange={(e) => setForm((p) => ({ ...p, nisab_grams: e.target.value }))}
                    className="w-20 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-xs text-white focus:border-teal-500 focus:outline-none"
                  />
                  <span className="text-slate-300">gram</span>
                </div>
              </div>
              <div>
                <span className="block text-[10.5px] text-slate-400">Nisab Tahunan (Maal)</span>
                <strong className="mt-1 block font-mono text-teal-300">{formatIDR(previewNisabYearly)}</strong>
              </div>
              <div>
                <span className="block text-[10.5px] text-slate-400">Nisab Bulanan (Profesi)</span>
                <strong className="mt-1 block font-mono text-emerald-300">{formatIDR(previewNisabMonthly)}</strong>
              </div>
            </div>
          </div>

          {/* Bagian 2: Target Sedekah Bulanan */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">2. Target Sedekah Bulanan</h3>
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-40">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target (% Penghasilan)</label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={form.sedekah_target_percent}
                    onChange={(e) => setForm((p) => ({ ...p, sedekah_target_percent: e.target.value }))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 pr-8 font-mono text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-bold text-slate-400">%</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SEDEKAH_PRESETS.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, sedekah_target_percent: String(pct) }))}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-mono font-bold transition ${
                      Number(form.sedekah_target_percent) === pct
                        ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bagian 3: Zakat Maal & Haul */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">3. Zakat Maal &amp; Haul Tracker</h3>
            <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.include_allocations_in_maal}
                onChange={(e) => setForm((p) => ({ ...p, include_allocations_in_maal: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-teal-500"
              />
              Otomatis sertakan total Dana Alokasi (Tabungan, Emas, Investasi) sebagai harta simpanan
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Aset Tambahan di Luar App (Rp)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.maal_other_assets}
                  onChange={(e) => setForm((p) => ({ ...p, maal_other_assets: formatNumberID(e.target.value) }))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-white focus:border-sky-500 focus:outline-none"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Utang Jatuh Tempo (Rp)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.maal_short_term_debt}
                  onChange={(e) => setForm((p) => ({ ...p, maal_short_term_debt: formatNumberID(e.target.value) }))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-white focus:border-sky-500 focus:outline-none"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Tanggal Awal Capai Nisab</label>
                <input
                  type="date"
                  value={form.haul_start_date}
                  onChange={(e) => setForm((p) => ({ ...p, haul_start_date: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-white focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>
            <p className="text-[11px] text-slate-400">
              Haul dihitung 354 hari (1 tahun Hijriah) sejak tanggal awal harta mencapai nisab.
            </p>
          </div>

          {/* Bagian 4: Pengingat Notifikasi */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">4. Pengingat &amp; Notifikasi</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-center">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Tanggal Pengingat Bulanan (1 - 31)</label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={form.reminder_day_of_month}
                  onChange={(e) => setForm((p) => ({ ...p, reminder_day_of_month: e.target.value }))}
                  className="w-28 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-white focus:border-amber-500 focus:outline-none"
                />
              </div>
              <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer pt-2 sm:pt-4">
                <input
                  type="checkbox"
                  checked={form.reminder_friday_enabled}
                  onChange={(e) => setForm((p) => ({ ...p, reminder_friday_enabled: e.target.checked }))}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-amber-500"
                />
                Aktifkan pengingat Sedekah setiap hari Jumat
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5">
              <div>
                <p className="text-xs font-semibold text-white">Notifikasi Browser / HP (PWA)</p>
                <p className="text-[11px] text-slate-400">
                  Status izin:{' '}
                  <span className="font-mono text-slate-200">
                    {notifPerm === 'granted'
                      ? 'Diizinkan'
                      : notifPerm === 'denied'
                      ? 'Diblokir di pengaturan browser'
                      : notifPerm === 'unsupported'
                      ? 'Tidak didukung browser ini'
                      : 'Belum diaktifkan'}
                  </span>
                </p>
              </div>
              {notifPerm === 'granted' ? (
                <label className="flex items-center gap-2 text-xs font-semibold text-emerald-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.browser_notif_enabled}
                    onChange={(e) => setForm((p) => ({ ...p, browser_notif_enabled: e.target.checked }))}
                    className="h-4 w-4 accent-emerald-500"
                  />
                  Aktif
                </label>
              ) : (
                <button
                  type="button"
                  disabled={notifPerm === 'unsupported' || notifPerm === 'denied'}
                  onClick={handleEnableBrowserNotif}
                  className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500/25 disabled:opacity-40 transition"
                >
                  Izinkan Notifikasi
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:from-teal-400 hover:to-emerald-400 disabled:opacity-50 transition shadow-lg shadow-teal-500/20"
            >
              {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
