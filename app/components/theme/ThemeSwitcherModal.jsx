'use client';

import { useEffect, useState } from 'react';
import {
  THEMES,
  THEME_GROUPS,
  DEFAULT_THEME_ID,
} from '../../lib/themeRegistry';

function MiniThemePreview({ theme }) {
  const { canvas, surface, elevated, border, accent, text } = theme.swatches;
  const isTopShell = theme.shell === 'editorial-top' || theme.shell === 'tactile-dock';
  const isTactile = theme.id === 'tactile-workbench';

  return (
    <div
      className="h-20 w-full overflow-hidden rounded-lg p-2 flex flex-col gap-1.5"
      style={{
        backgroundColor: canvas,
        border: `${isTactile ? '2px' : '1px'} solid ${border}`,
        boxShadow: isTactile ? `3px 3px 0px ${border}` : 'none',
      }}
    >
      {/* Topbar / Dock indicator */}
      <div
        className="flex items-center justify-between px-1.5 py-1 rounded"
        style={{
          backgroundColor: surface,
          border: `1px solid ${border}`,
        }}
      >
        <div className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />
          <span className="h-1 w-7 rounded-full opacity-70" style={{ backgroundColor: text }} />
        </div>
        {isTopShell && (
          <div className="flex items-center gap-1">
            <span className="h-1 w-3 rounded-full" style={{ backgroundColor: accent }} />
            <span className="h-1 w-3 rounded-full opacity-40" style={{ backgroundColor: text }} />
            <span className="h-1 w-3 rounded-full opacity-40" style={{ backgroundColor: text }} />
          </div>
        )}
        <span className="h-2 w-4 rounded-sm" style={{ backgroundColor: accent }} />
      </div>

      {/* Body layout preview */}
      <div className="flex-1 flex gap-1.5 min-h-0">
        {!isTopShell && (
          <div
            className="w-7 rounded p-1 flex flex-col gap-1 shrink-0"
            style={{ backgroundColor: surface, border: `1px solid ${border}` }}
          >
            <span className="h-1.5 w-full rounded-sm" style={{ backgroundColor: accent }} />
            <span className="h-1 w-3/4 rounded-sm opacity-35" style={{ backgroundColor: text }} />
            <span className="h-1 w-3/4 rounded-sm opacity-35" style={{ backgroundColor: text }} />
          </div>
        )}
        <div className="flex-1 grid grid-cols-3 gap-1.5 min-w-0">
          <div
            className="rounded p-1.5 flex flex-col justify-between"
            style={{ backgroundColor: surface, border: `1px solid ${border}` }}
          >
            <span className="h-1 w-6 rounded-full opacity-45" style={{ backgroundColor: text }} />
            <span className="h-1.5 w-9 rounded-full" style={{ backgroundColor: accent }} />
          </div>
          <div
            className="rounded p-1.5 flex flex-col justify-between"
            style={{ backgroundColor: surface, border: `1px solid ${border}` }}
          >
            <span className="h-1 w-5 rounded-full opacity-45" style={{ backgroundColor: text }} />
            <span className="h-1.5 w-8 rounded-full opacity-75" style={{ backgroundColor: text }} />
          </div>
          <div
            className="rounded p-1.5 flex flex-col justify-between"
            style={{ backgroundColor: elevated, border: `1px solid ${border}` }}
          >
            <span className="h-1 w-6 rounded-full opacity-45" style={{ backgroundColor: text }} />
            <span className="h-1.5 w-7 rounded-full" style={{ backgroundColor: accent }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ThemeSwitcherModal({ open, activeThemeId, onSelectTheme, onClose }) {
  const [modeFilter, setModeFilter] = useState('all');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const activeTheme = THEMES.find((t) => t.id === activeThemeId) || THEMES[0];

  const darkCount = THEMES.filter((t) => t.mode === 'dark').length;
  const lightCount = THEMES.filter((t) => t.mode === 'light').length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'var(--bg-overlay, rgba(2, 6, 23, 0.78))', backdropFilter: 'blur(8px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="themeStudioTitle"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          border: 'var(--border-width, 1px) solid var(--border-strong)',
          borderRadius: 'var(--radius-card, 16px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 shrink-0"
          style={{ borderBottom: '1px solid var(--border-color)' }}
        >
          <div>
            <h2 id="themeStudioTitle" className="font-display text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              Theme Studio (10 Tema Kurasi)
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Ubah palet warna, tata letak navigasi, tipografi, dan nuansa kerja secara instan tanpa reload.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Theme Studio"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-sm font-bold transition"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-color)',
            }}
          >
            ✕
          </button>
        </div>

        {/* Filter Bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 shrink-0"
          style={{ backgroundColor: 'var(--bg-elevated)', borderBottom: '1px solid var(--border-color)' }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: `Semua (${THEMES.length})` },
              { id: 'dark', label: `Gelap (${darkCount})` },
              { id: 'light', label: `Terang (${lightCount})` },
            ].map((tab) => {
              const active = modeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setModeFilter(tab.id)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--accent-bg)',
                          color: 'var(--accent-fg)',
                          border: '1px solid var(--accent-bg)',
                        }
                      : {
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-secondary)',
                          border: '1px solid var(--border-color)',
                        }
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
            Aktif: <strong style={{ color: 'var(--text-primary)' }}>{activeTheme.name}</strong> ({activeTheme.shellLabel})
          </div>
        </div>

        {/* Theme Groups Grid */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {THEME_GROUPS.map((group) => {
            const items = THEMES.filter(
              (t) => t.group === group.id && (modeFilter === 'all' || t.mode === modeFilter)
            );
            if (!items.length) return null;

            return (
              <div key={group.id} className="space-y-3">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--accent-bg)' }}>
                    {group.label}
                  </h3>
                  <p className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
                    {group.desc}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {items.map((theme) => {
                    const isSelected = theme.id === activeThemeId;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => onSelectTheme(theme.id)}
                        className="text-left p-3.5 rounded-xl flex flex-col gap-3 transition"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          border: isSelected
                            ? '2px solid var(--accent-bg)'
                            : '1px solid var(--border-color)',
                          boxShadow: isSelected ? '0 0 0 3px var(--accent-soft-bg)' : 'none',
                        }}
                      >
                        <MiniThemePreview theme={theme} />

                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                              {theme.name}
                            </span>
                            {isSelected ? (
                              <span
                                className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold"
                                style={{
                                  backgroundColor: 'var(--accent-bg)',
                                  color: 'var(--accent-fg)',
                                }}
                              >
                                AKTIF
                              </span>
                            ) : (
                              <span
                                className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                                style={{
                                  backgroundColor: 'var(--bg-elevated)',
                                  color: 'var(--text-muted)',
                                }}
                              >
                                {theme.mode === 'dark' ? 'Gelap' : 'Terang'}
                              </span>
                            )}
                          </div>

                          <p className="text-[11.5px] leading-snug" style={{ color: 'var(--text-muted)' }}>
                            {theme.tagline}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2" style={{ borderTop: '1px solid var(--border-color)' }}>
                          <span className="text-[10.5px] font-mono truncate" style={{ color: 'var(--text-muted)' }}>
                            {theme.shellLabel} · {theme.fontLabel}
                          </span>
                          <span className="flex items-center gap-1 shrink-0">
                            {[theme.swatches.canvas, theme.swatches.surface, theme.swatches.accent].map((hex, i) => (
                              <span
                                key={i}
                                className="h-3 w-3 rounded-full"
                                style={{
                                  backgroundColor: hex,
                                  border: '1px solid var(--border-strong)',
                                }}
                              />
                            ))}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 shrink-0"
          style={{ borderTop: '1px solid var(--border-color)', backgroundColor: 'var(--bg-surface)' }}
        >
          <button
            type="button"
            onClick={() => onSelectTheme(DEFAULT_THEME_ID)}
            className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold transition"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-color)',
            }}
          >
            Reset ke Default
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 rounded-xl text-xs font-bold transition"
            style={{
              backgroundColor: 'var(--accent-bg)',
              color: 'var(--accent-fg)',
            }}
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
