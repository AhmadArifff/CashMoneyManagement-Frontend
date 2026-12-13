'use client';

import { useEffect, useState } from 'react';
import { TARGET_CATEGORIES } from '../../lib/charityApi';

const QUICK_SUGGESTIONS = [
  { name: 'Orang Tua', category: 'keluarga' },
  { name: 'Anak Yatim & Dhuafa', category: 'yatim_dhuafa' },
  { name: 'Masjid / Musholla', category: 'masjid' },
  { name: 'BAZNAS / LAZ Resmi', category: 'lembaga_zakat' },
  { name: 'Pesantren / Pendidikan', category: 'pendidikan' },
];

export default function CharityTargetModal({
  open,
  target,
  remainingPercent,
  onClose,
  onSave,
  saving,
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('keluarga');
  const [allocationPercent, setAllocationPercent] = useState('');
  const [accountInfo, setAccountInfo] = useState('');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    if (target) {
      setName(target.name || '');
      setCategory(target.category || 'umum');
      setAllocationPercent(String(target.allocation_percent ?? 0));
      setAccountInfo(target.account_info || '');
      setNote(target.note || '');
    } else {
      setName('');
      setCategory('keluarga');
      setAllocationPercent(remainingPercent > 0 ? String(Math.min(25, remainingPercent)) : '0');
      setAccountInfo('');
      setNote('');
    }
  }, [open, target, remainingPercent]);

  if (!open) return null;

  const maxAllowed = Number(
    Math.min(100, remainingPercent + (target ? Number(target.allocation_percent || 0) : 0)).toFixed(2)
  );

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');

    const trimmed = name.trim();
    const pct = Number(String(allocationPercent).replace(',', '.'));

    if (!trimmed) {
      setErrorMsg('Nama tujuan / penerima sedekah wajib diisi.');
      return;
    }
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
      setErrorMsg('Porsi persentase harus antara 0% sampai 100%.');
      return;
    }
    if (pct > maxAllowed + 0.001) {
      setErrorMsg(`Maksimal porsi yang tersedia adalah ${maxAllowed}% agar total tidak melebihi 100%.`);
      return;
    }

    try {
      await onSave({
        id: target?.id || null,
        name: trimmed,
        category,
        allocation_percent: pct,
        account_info: accountInfo.trim(),
        note: note.trim(),
        is_active: true,
      });
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal menyimpan tujuan sedekah.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="charityTargetModalTitle"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-700/80 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h2 id="charityTargetModalTitle" className="font-display text-base font-bold text-white">
              {target ? 'Edit Tujuan Sedekah' : 'Tambah Tujuan / Penerima Sedekah'}
            </h2>
            <p className="text-xs text-slate-400">
              Tentukan ke mana target sedekah bulananmu akan disalurkan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal tujuan"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white transition"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
              {errorMsg}
            </div>
          )}

          {!target && (
            <div>
              <span className="block text-[11px] font-semibold text-slate-400 mb-1.5">Pilihan Cepat (Opsional):</span>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SUGGESTIONS.map((s) => (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => {
                      setName(s.name);
                      setCategory(s.category);
                    }}
                    className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300 transition"
                  >
                    + {s.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Nama Tujuan / Penerima</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Orang Tua, Panti Asuhan Al-Ikhlas, BAZNAS"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              >
                {Object.entries(TARGET_CATEGORIES).map(([k, meta]) => (
                  <option key={k} value={k}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">Porsi Alokasi (%)</label>
                <span className="text-[10.5px] font-mono text-emerald-400">Sisa kuota: {maxAllowed}%</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max={maxAllowed}
                  step="1"
                  value={allocationPercent}
                  onChange={(e) => setAllocationPercent(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 pr-8 font-mono text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
                <span className="absolute right-3 top-2.5 text-xs font-bold text-slate-400">%</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Info Rekening / QRIS (Opsional)</label>
            <input
              type="text"
              value={accountInfo}
              onChange={(e) => setAccountInfo(e.target.value)}
              placeholder="Contoh: BSI 7123456789 a.n. Yayasan ..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Catatan (Opsional)</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Disalurkan setiap akhir bulan setelah gajian"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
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
              className="rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:from-teal-400 hover:to-emerald-400 disabled:opacity-50 transition"
            >
              {saving ? 'Menyimpan...' : target ? 'Simpan Perubahan' : 'Tambah Tujuan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
