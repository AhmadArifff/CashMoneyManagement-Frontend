'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import RiggedCharacterSvg from './RiggedCharacterSvg';
import { buildNpcMessageDeck, getDefaultNpcMood } from './npcDialogues';

const NPC_MINIMIZED_KEY = 'cashmoney:npc_minimized_v1';

function readAppSnapshot() {
  if (typeof window === 'undefined' || !window.__cashApp) return {};
  const app = window.__cashApp;
  const incomes = typeof app.currentIncomes === 'function' ? app.currentIncomes() : [];
  const expenses = typeof app.currentExpenses === 'function' ? app.currentExpenses() : [];
  const allocations = typeof app.currentAllocations === 'function' ? app.currentAllocations() : [];
  const totalIncome = incomes.reduce((s, x) => s + Number(x.amount || 0), 0);
  const totalExpense = expenses.reduce((s, x) => s + Number(x.amount || 0), 0);
  const totalAllocation = allocations.reduce((s, x) => s + Number(x.amount || 0), 0);
  const totalCharity = typeof app.currentCharityTotal === 'function' ? app.currentCharityTotal() : 0;

  const allExpenses = Array.isArray(app.expenses?.items) ? app.expenses.items : [];
  const unpaid = allExpenses.filter(
    (x) => (x.category === 'tetap' || x.category === 'berkala') && x.status === 'unpaid' && !x.isEstimate
  );
  const unpaidTotal = unpaid.reduce((s, x) => s + Number(x.amount || 0), 0);

  return {
    userName: app.user?.name || '',
    totalIncome,
    totalExpense,
    totalAllocation,
    totalCharity,
    unpaidCount: unpaid.length,
    unpaidTotal,
    charityData: app.charityData || null,
  };
}

export default function NpcCompanion() {
  const containerRef = useRef(null);
  const headRef = useRef(null);
  const leftPupilRef = useRef(null);
  const rightPupilRef = useRef(null);

  const [minimized, setMinimized] = useState(false);
  const [bubbleOpen, setBubbleOpen] = useState(false);
  const [messageIdx, setMessageIdx] = useState(0);
  const [snapshot, setSnapshot] = useState({});
  const [isHovered, setIsHovered] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isHopping, setIsHopping] = useState(false);
  const [sparkleTick, setSparkleTick] = useState(0);

  const refreshSnapshot = useCallback(() => {
    setSnapshot(readAppSnapshot());
  }, []);

  // Init minimized state & subscribe to app sync events
  useEffect(() => {
    try {
      if (localStorage.getItem(NPC_MINIMIZED_KEY) === '1') {
        setMinimized(true);
      }
    } catch (_) {}

    const t = setTimeout(refreshSnapshot, 350);
    window.addEventListener('cashmoney:sync', refreshSnapshot);
    window.addEventListener('cashmoney:theme-changed', refreshSnapshot);
    return () => {
      clearTimeout(t);
      window.removeEventListener('cashmoney:sync', refreshSnapshot);
      window.removeEventListener('cashmoney:theme-changed', refreshSnapshot);
    };
  }, [refreshSnapshot]);

  // Escape closes speech bubble
  useEffect(() => {
    if (!bubbleOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setBubbleOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bubbleOpen]);

  // Natural auto-blinking loop
  useEffect(() => {
    if (minimized) return;
    let blinkTimer;
    let openTimer;
    const scheduleBlink = () => {
      const delay = 3200 + Math.random() * 2300;
      blinkTimer = setTimeout(() => {
        setIsBlinking(true);
        openTimer = setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 140);
      }, delay);
    };
    scheduleBlink();
    return () => {
      clearTimeout(blinkTimer);
      clearTimeout(openTimer);
    };
  }, [minimized]);

  // 60fps cursor tracking via direct DOM ref lerp (0 React re-renders on pointermove)
  useEffect(() => {
    if (minimized || typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReduced) return;

    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;
    let rafId = 0;

    const onPointerMove = (e) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.36;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const clamped = Math.min(dist, 260) / 260;
      targetX = (dx / dist) * clamped;
      targetY = (dy / dist) * clamped;
    };

    const tick = () => {
      currX += (targetX - currX) * 0.16;
      currY += (targetY - currY) * 0.16;

      const px = (currX * 3.1).toFixed(2);
      const py = (currY * 2.5).toFixed(2);
      const tilt = (currX * 6).toFixed(2);

      if (leftPupilRef.current) {
        leftPupilRef.current.style.transform = `translate(${px}px, ${py}px)`;
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.style.transform = `translate(${px}px, ${py}px)`;
      }
      if (headRef.current) {
        headRef.current.style.transform = `rotate(${tilt}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      cancelAnimationFrame(rafId);
    };
  }, [minimized]);

  const deck = buildNpcMessageDeck(snapshot);
  const currentMessage = deck[messageIdx % deck.length] || deck[0];
  const activeMood = bubbleOpen ? currentMessage?.mood || 'idle' : getDefaultNpcMood(snapshot);

  function triggerReaction() {
    setIsHopping(true);
    setSparkleTick((n) => n + 1);
    setTimeout(() => setIsHopping(false), 540);
  }

  function handleCharacterClick() {
    refreshSnapshot();
    triggerReaction();
    if (!bubbleOpen) {
      setMessageIdx(0);
      setBubbleOpen(true);
    } else {
      setMessageIdx((prev) => (prev + 1) % deck.length);
    }
  }

  function handleMinimize(nextVal) {
    setMinimized(nextVal);
    setBubbleOpen(false);
    try {
      localStorage.setItem(NPC_MINIMIZED_KEY, nextVal ? '1' : '0');
    } catch (_) {}
    if (!nextVal) {
      refreshSnapshot();
      setTimeout(triggerReaction, 60);
    }
  }

  function runAction(action) {
    if (!action) return;
    setBubbleOpen(false);
    const app = typeof window !== 'undefined' ? window.__cashApp : null;

    if (action.kind === 'goto-charity') {
      try {
        window.history.pushState({}, '', '/zakat-sedekah');
      } catch (_) {}
      app?.switchView?.('zakat-sedekah');
    } else if (action.kind === 'goto-reports') {
      try {
        window.history.pushState({}, '', '/reports');
      } catch (_) {}
      app?.switchView?.('reports');
    } else if (action.kind === 'open-charity-tx') {
      try {
        window.history.pushState({}, '', '/zakat-sedekah');
      } catch (_) {}
      app?.switchView?.('zakat-sedekah');
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('cashmoney:open-charity-tx', { detail: action.payload || {} }));
      }, 220);
    } else if (action.kind === 'open-charity-settings') {
      try {
        window.history.pushState({}, '', '/zakat-sedekah');
      } catch (_) {}
      app?.switchView?.('zakat-sedekah');
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('cashmoney:open-charity-settings'));
      }, 220);
    } else if (action.kind === 'open-alerts') {
      app?.openAlertDropdown?.();
    } else if (action.kind === 'open-quick-add') {
      app?.openModal?.('quickAddModal');
    } else if (action.kind === 'open-themes') {
      document.getElementById('themeStudioBtn')?.click();
    }
  }

  // Minimized / Sleeping Dock Pill
  if (minimized) {
    return (
      <div className="fixed right-3 bottom-20 md:right-5 md:bottom-5 z-30">
        <button
          type="button"
          onClick={() => handleMinimize(false)}
          title="Bangunkan Faruq (Asisten Keuangan)"
          aria-label="Bangunkan Faruq Asisten Keuangan"
          className="min-h-[44px] px-3 rounded-full flex items-center gap-2 text-xs font-bold shadow-lg transition hover:scale-105"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            border: 'var(--border-width, 1px) solid var(--border-strong)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: 'var(--accent-bg)' }}
          />
          <span>Faruq</span>
          <span className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
            zZ
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed right-3 bottom-20 md:right-5 md:bottom-5 z-30 flex flex-col items-end gap-2 pointer-events-none"
    >
      {/* Speech Bubble */}
      {bubbleOpen && currentMessage && (
        <div
          className="npc-bubble-in pointer-events-auto w-[280px] sm:w-[310px] max-w-[calc(100vw-24px)] p-4 space-y-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            border: 'var(--border-width, 1px) solid var(--border-strong)',
            borderRadius: 'var(--radius-card, 16px)',
            boxShadow: 'var(--shadow-card, 0 18px 40px -12px rgba(2, 6, 23, 0.55))',
          }}
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider"
              style={{
                backgroundColor: 'var(--accent-soft-bg)',
                color: 'var(--accent-soft-fg)',
              }}
            >
              {currentMessage.badge}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleMinimize(true)}
                title="Tidurkan / Sembunyikan Faruq"
                className="px-2 py-1 rounded-lg text-[10.5px] font-semibold transition"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-muted)',
                }}
              >
                Tidurkan
              </button>
              <button
                type="button"
                onClick={() => setBubbleOpen(false)}
                aria-label="Tutup dialog Faruq"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-secondary)',
                }}
              >
                ✕
              </button>
            </div>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {currentMessage.text}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {currentMessage.primaryAction && (
              <button
                type="button"
                onClick={() => runAction(currentMessage.primaryAction)}
                className="flex-1 min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold transition"
                style={{
                  backgroundColor: 'var(--accent-bg)',
                  color: 'var(--accent-fg)',
                }}
              >
                {currentMessage.primaryAction.label}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                triggerReaction();
                setMessageIdx((prev) => (prev + 1) % deck.length);
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold transition"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
              }}
            >
              Lainnya
            </button>
          </div>
        </div>
      )}

      {/* Interactive Character Button */}
      <div className="relative pointer-events-auto group flex flex-col items-end">
        <button
          type="button"
          onClick={handleCharacterClick}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          aria-label="Klik Faruq asisten keuangan untuk melihat ringkasan dan pengingat"
          title="Klik Faruq untuk sapaan & pengingat keuangan"
          className="relative p-1 rounded-2xl focus:outline-none focus-visible:ring-2 transition-transform hover:scale-105 cursor-pointer"
        >
          <RiggedCharacterSvg
            headRef={headRef}
            leftPupilRef={leftPupilRef}
            rightPupilRef={rightPupilRef}
            mood={activeMood}
            isHovered={isHovered}
            isBlinking={isBlinking}
            isHopping={isHopping}
            sparkleTick={sparkleTick}
          />
        </button>

        {/* Compact Label Pill under Character */}
        <div
          className="-mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1.5 shadow"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-secondary)',
            border: '1px solid var(--border-strong)',
          }}
        >
          <span>Faruq</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleMinimize(true);
            }}
            title="Sembunyikan Faruq"
            aria-label="Sembunyikan Faruq"
            className="opacity-70 hover:opacity-100 text-[10px] leading-none"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
