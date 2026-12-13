'use client';

import { useEffect, useState } from 'react';
import {
  formatIDR,
  formatNumberID,
  parseNumberID,
  getTodayIsoLocal,
  getCurrentMonthIso,
} from '../../lib/charityApi';

export default function CharityTransactionModal({
  open,
  initialData,
  targets = [],
  summary,
  periodMonth,
  onClose,
  onSave,
  saving,
}) {
  const [type, setType] = useState('sedekah');
  const [targetId, setTargetId] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [amountDisplay, setAmountDisplay] = useState('');
  const [date, setDate] = useState(getTodayIsoLocal());
  const [txPeriodMonth, setTxPeriodMonth] = useState(periodMonth || getCurrentMonthIso());
  const [note, setNote] = useState('');
  const [file, setFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    setFile(null);

    const init = initialData || {};
    const resolvedType = init.type || 'sedekah';
    setType(resolvedType);
    setTargetId(init.target_id ? String(init.target_id) : '');
    setRecipientName(init.recipient_name || '');
    setAmountDisplay(init.amount ? formatNumberID(init.amount) : '');
    setDate(init.date ? String(init.date).slice(0, 10) : getTodayIsoLocal());
    setTxPeriodMonth(init.period_month || periodMonth || getCurrentMonthIso());
    setNote(init.note || '');
  }, [open, initialData, periodMonth]);

  if (!open) return null;

  const isEditing = Boolean(initialData?.id);

  function getSuggestedAmount() {
    if (type === 'zakat_penghasilan') {
      return summary?.zakat_penghasilan?.remaining_amount || summary?.zakat_penghasilan?.obligation_amount || 0;
    }
    if (type === 'zakat_maal') {
      return summary?.zakat_maal?.remaining_amount || summary?.zakat_maal?.obligation_amount || 0;
    }
    if (targetId) {
      const found = targets.find((t) => String(t.id) === String(targetId));
      if (found) return found.remaining_amount || found.target_amount || 0;
    }
    return summary?.sedekah?.remaining_amount || summary?.sedekah?.target_amount || 0;
  }

  const suggestedAmount = getSuggestedAmount();

  function handleSelectTarget(newTargetId) {
    setTargetId(newTargetId);
    const found = targets.find((t) => String(t.id) === String(newTargetId));
    if (found) {
      setRecipientName(found.name);
      if (!isEditing && !parseNumberID(amountDisplay)) {
        const sug = found.remaining_amount || found.target_amount || 0;
        if (sug > 0) setAmountDisplay(formatNumberID(sug));
      }
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');

    const numericAmount = parseNumberID(amountDisplay);
    if (!numericAmount || numericAmount <= 0) {
      setErrorMsg('Nominal penyaluran wajib lebih dari Rp 0.');
      return;
    }

    const resolvedRecipient =
      recipientName.trim() ||
      (type === 'zakat_penghasilan'
        ? 'Penyaluran Zakat Penghasilan'
        : type === 'zakat_maal'
        ? 'Penyaluran Zakat Maal'
        : 'Sedekah Umum');

    try {
      await onSave({
        id: initialData?.id || null,
        type,
        target_id: type === 'sedekah' && targetId ? targetId : null,
        recipient_name: resolvedRecipient,
        amount: numericAmount,
        date,
        period_month: txPeriodMonth || date.slice(0, 7),
        note: note.trim(),
        file,
      });
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal mencatat transaksi penyaluran.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="charityTxModalTitle"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700/80 bg-slate-900 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-5 py-4 backdrop-blur-md">
          <div>
            <h2 id="charityTxModalTitle" className="font-display text-base font-bold text-white">
              {isEditing ? 'Edit Catatan Penyaluran' : 'Catat Penyaluran Zakat / Sedekah'}
            </h2>
            <p className="text-xs text-slate-400">Otomatis memotong Saldo Bersih dan memperbarui progres bulan ini.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form penyaluran"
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

          {/* Jenis Penyaluran */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Jenis Penyaluran</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'zakat_penghasilan', label: 'Zakat Profesi' },
                { key: 'zakat_maal', label: 'Zakat Maal' },
                { key: 'sedekah', label: 'Sedekah / Infaq' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setType(opt.key);
                    if (opt.key !== 'sedekah') setTargetId('');
                  }}
                  className={`rounded-xl border px-2.5 py-2.5 text-xs font-bold transition ${
                    type === opt.key
                      ? 'border-teal-500/60 bg-teal-500/20 text-teal-200'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tujuan Sedekah (khusus Sedekah) */}
          {type === 'sedekah' && targets.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Pilih Tujuan Sedekah (Opsional)</label>
              <select
                value={targetId}
                onChange={(e) => handleSelectTarget(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="">Sedekah Umum (tidak terkait target tertentu)</option>
                {targets.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.allocation_percent}% - Sisa {formatIDR(t.remaining_amount)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Nama Penerima / Lembaga */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Penerima / Lembaga Penyalur</label>
            <input
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder={
                type === 'sedekah'
                  ? 'Contoh: Orang Tua, Masjid Al-Falah, Panti Asuhan'
                  : 'Contoh: BAZNAS, Dompet Dhuafa, Mustahik sekitar'
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-teal-500 focus:outline-none"
            />
          </div>

          {/* Nominal */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-300">Nominal (Rp)</label>
              {suggestedAmount > 0 && (
                <button
                  type="button"
                  onClick={() => setAmountDisplay(formatNumberID(suggestedAmount))}
                  className="text-[11px] font-mono font-bold text-teal-400 hover:text-teal-300 underline"
                >
                  Isi sisa: {formatIDR(suggestedAmount)}
                </button>
              )}
            </div>
            <input
              type="text"
              inputMode="numeric"
              value={amountDisplay}
              onChange={(e) => setAmountDisplay(formatNumberID(e.target.value))}
              placeholder="0"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-base font-bold text-emerald-300 focus:border-teal-500 focus:outline-none"
            />
          </div>

          {/* Tanggal & Periode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Tanggal Penyaluran</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 font-mono text-xs text-white focus:border-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Untuk Periode Bulan</label>
              <input
                type="month"
                value={txPeriodMonth}
                onChange={(e) => setTxPeriodMonth(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 font-mono text-xs text-white focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Catatan */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Catatan / Niat (Opsional)</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Transfer via BSI Mobile, Bismillah berkah"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white focus:border-teal-500 focus:outline-none"
            />
          </div>

          {/* Upload Bukti */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Bukti Transfer / Kwitansi (Opsional, maks 10MB)</label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-teal-500/20 file:px-3 file:py-1 file:text-xs file:font-bold file:text-teal-300 hover:file:bg-teal-500/30"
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
              className="rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:from-teal-400 hover:to-emerald-400 disabled:opacity-50 transition shadow-lg shadow-teal-500/20"
            >
              {saving ? 'Menyimpan...' : isEditing ? 'Simpan Perubahan' : 'Catat Penyaluran'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
