'use client';

const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
export const API_BASE = rawApiUrl.replace(/\/health\/?$/i, '').replace(/\/+$/, '');

export const TARGET_CATEGORIES = {
  keluarga: { label: 'Orang Tua & Keluarga', color: '#10B981' },
  yatim_dhuafa: { label: 'Anak Yatim & Dhuafa', color: '#F59E0B' },
  masjid: { label: 'Masjid / Musholla', color: '#14B8A6' },
  lembaga_zakat: { label: 'BAZNAS / LAZ Resmi', color: '#38BDF8' },
  pendidikan: { label: 'Pendidikan / Pesantren', color: '#A78BFA' },
  sosial: { label: 'Kemanusiaan & Sosial', color: '#FB7185' },
  umum: { label: 'Umum / Lainnya', color: '#94A3B8' },
};

export const TX_TYPE_META = {
  zakat_penghasilan: {
    label: 'Zakat Penghasilan',
    shortLabel: 'Zakat Profesi',
    badgeClass: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
  },
  zakat_maal: {
    label: 'Zakat Maal',
    shortLabel: 'Zakat Maal',
    badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
  },
  sedekah: {
    label: 'Sedekah / Infaq',
    shortLabel: 'Sedekah',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  },
};

export function getAuthToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('cashmoney:token') || null;
}

export function getCurrentMonthIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getTodayIsoLocal() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatIDR(value) {
  return 'Rp ' + Math.round(Number(value || 0)).toLocaleString('id-ID');
}

export function formatNumberID(value) {
  if (value === null || value === undefined || value === '') return '';
  const digits = String(value).replace(/\D/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('id-ID');
}

export function parseNumberID(value) {
  if (value === null || value === undefined || value === '') return 0;
  const digits = String(value).replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

export function formatDateID(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '-';
  const parts = isoDate.slice(0, 10).split('-').map(Number);
  if (parts.length < 3 || parts.some(Number.isNaN)) return isoDate;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatMonthLabel(periodMonth) {
  if (!periodMonth || !/^\d{4}-\d{2}$/.test(periodMonth)) return '-';
  const [y, m] = periodMonth.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

async function apiRequest(path, options = {}) {
  const token = getAuthToken();
  if (!token) {
    const err = new Error('Silakan masuk terlebih dahulu.');
    err.code = 'unauthorized';
    throw err;
  }

  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(payload?.message || `Permintaan gagal (${res.status})`);
    err.status = res.status;
    err.code = payload?.code || (res.status === 401 ? 'unauthorized' : 'error');
    throw err;
  }
  return payload;
}

export async function fetchCharitySummary(periodMonth) {
  const qs = periodMonth ? `?period_month=${encodeURIComponent(periodMonth)}` : '';
  return apiRequest(`/charity/summary${qs}`, { method: 'GET' });
}

export async function updateCharitySettings(settingsPayload) {
  return apiRequest('/charity/settings', {
    method: 'PUT',
    body: JSON.stringify(settingsPayload),
  });
}

export async function createCharityTarget(targetPayload) {
  return apiRequest('/charity/targets', {
    method: 'POST',
    body: JSON.stringify(targetPayload),
  });
}

export async function updateCharityTarget(id, targetPayload) {
  return apiRequest(`/charity/targets/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(targetPayload),
  });
}

export async function deleteCharityTarget(id) {
  return apiRequest(`/charity/targets/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function saveCharityTransaction({ id, type, target_id, recipient_name, amount, date, period_month, note, file }) {
  const method = id ? 'PUT' : 'POST';
  const endpoint = id ? `/charity/transactions/${encodeURIComponent(id)}` : '/charity/transactions';

  if (file) {
    const fd = new FormData();
    fd.append('type', type);
    if (target_id) fd.append('target_id', target_id);
    fd.append('recipient_name', recipient_name);
    fd.append('amount', String(amount));
    fd.append('date', date);
    if (period_month) fd.append('period_month', period_month);
    if (note) fd.append('note', note);
    fd.append('attachment', file);
    return apiRequest(endpoint, { method, body: fd });
  }

  return apiRequest(endpoint, {
    method,
    body: JSON.stringify({
      type,
      target_id: target_id || null,
      recipient_name,
      amount,
      date,
      period_month,
      note: note || null,
    }),
  });
}

export async function deleteCharityTransaction(id) {
  return apiRequest(`/charity/transactions/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function getBrowserNotifPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function requestBrowserNotifPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch (_) {
    return Notification.permission || 'denied';
  }
}

export function triggerBrowserCharityReminders(reminders = [], enabled = false) {
  if (!enabled || typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const todayKey = getTodayIsoLocal();
  reminders.forEach((rem) => {
    if (!rem?.trigger_browser) return;
    const dedupeKey = `cashmoney:notif-sent:${rem.id}:${todayKey}`;
    if (localStorage.getItem(dedupeKey)) return;

    try {
      const notif = new Notification(rem.title || 'Pengingat Zakat & Sedekah', {
        body: rem.message || 'Ada kewajiban Zakat atau target Sedekah yang perlu ditunaikan.',
        icon: '/icons/icon-192.svg',
        tag: rem.id,
      });
      notif.onclick = () => {
        window.focus();
        if (window.__cashApp && typeof window.__cashApp.switchView === 'function') {
          window.__cashApp.switchView('zakat-sedekah');
        }
        notif.close();
      };
      localStorage.setItem(dedupeKey, '1');
    } catch (_) {
      // Abaikan jika browser membatasi Notification constructor tanpa SW
    }
  });
}
