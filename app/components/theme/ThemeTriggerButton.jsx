'use client';

import { useEffect, useState } from 'react';
import {
  DEFAULT_THEME_ID,
  getStoredThemeId,
  getThemeById,
  applyTheme,
  syncThemeToServer,
} from '../../lib/themeRegistry';
import ThemeSwitcherModal from './ThemeSwitcherModal';

export default function ThemeTriggerButton() {
  const [activeThemeId, setActiveThemeId] = useState(DEFAULT_THEME_ID);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const initial = getStoredThemeId();
    setActiveThemeId(initial);
    applyTheme(initial, { persist: false, emit: true });

    const onThemeChanged = (e) => {
      if (e?.detail?.id) setActiveThemeId(e.detail.id);
    };
    window.addEventListener('cashmoney:theme-changed', onThemeChanged);
    return () => window.removeEventListener('cashmoney:theme-changed', onThemeChanged);
  }, []);

  const activeTheme = getThemeById(activeThemeId);

  function handleSelectTheme(id) {
    const next = applyTheme(id, { persist: true, emit: true });
    setActiveThemeId(next.id);
    syncThemeToServer(next.id);
    if (typeof window !== 'undefined' && typeof window.__cashToast === 'function') {
      window.__cashToast(`Tema diganti ke ${next.name}`);
    }
  }

  return (
    <>
      <button
        type="button"
        id="themeStudioBtn"
        onClick={() => setModalOpen(true)}
        title={`Ganti Tema (${activeTheme.name})`}
        aria-label={`Buka Theme Studio, tema aktif ${activeTheme.name}`}
        className="h-10 px-2.5 sm:px-3 rounded-xl flex items-center gap-2 text-xs font-semibold transition shrink-0"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          color: 'var(--text-primary)',
          border: 'var(--border-width, 1px) solid var(--border-color)',
        }}
      >
        <span className="flex items-center -space-x-1 shrink-0" aria-hidden="true">
          <span
            className="w-3.5 h-3.5 rounded-full"
            style={{
              backgroundColor: activeTheme.swatches.canvas,
              border: '1px solid var(--border-strong)',
            }}
          />
          <span
            className="w-3.5 h-3.5 rounded-full"
            style={{
              backgroundColor: activeTheme.swatches.accent,
              border: '1px solid var(--border-strong)',
            }}
          />
        </span>
        <span className="hidden xl:inline max-w-[82px] truncate">{activeTheme.shortName}</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="opacity-75 shrink-0"
        >
          <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
          <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
          <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
          <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
        </svg>
      </button>

      <ThemeSwitcherModal
        open={modalOpen}
        activeThemeId={activeThemeId}
        onSelectTheme={handleSelectTheme}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
