'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import RiggedCharacterSvg from './RiggedCharacterSvg';
import { buildNpcMessageDeck, getDefaultNpcMood } from './npcDialogues';
import {
  NPC_BOX,
  clampCoord,
  getDockPosition,
  getActiveViewName,
  isModalOrInputActive,
  resolveWaypoint,
  findNextVisibleWaypoint,
  findNearestMagneticAnchor,
} from './npcChoreography';

const NPC_MODE_KEY = 'cashmoney:npc_mode_v1';
const LEGACY_MINIMIZED_KEY = 'cashmoney:npc_minimized_v1';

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

  const posRef = useRef({ x: 0, y: 0 });
  const anchorRef = useRef(null); // { selector, el, pose, rect, hint, index }
  const walkTimerRef = useRef(null);
  const dodgeTimerRef = useRef(null);
  const dragStateRef = useRef({ active: false, moved: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const [ready, setReady] = useState(false);
  const [npcMode, setNpcMode] = useState('roam'); // 'roam' | 'dock' | 'sleep'
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [travelMs, setTravelMs] = useState(0);
  const [pose, setPose] = useState('idle');
  const [facing, setFacing] = useState('right');
  const [isDragging, setIsDragging] = useState(false);
  const [isDodging, setIsDodging] = useState(false);
  const [statusCaption, setStatusCaption] = useState('');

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

  const triggerReaction = useCallback(() => {
    setIsHopping(true);
    setSparkleTick((n) => n + 1);
    setTimeout(() => setIsHopping(false), 540);
  }, []);

  const moveTo = useCallback((targetX, targetY, landingPose = 'idle', { instant = false } = {}) => {
    if (walkTimerRef.current) clearTimeout(walkTimerRef.current);

    const cur = posRef.current;
    const dist = Math.hypot(targetX - cur.x, targetY - cur.y);

    if (instant || dist < 14) {
      posRef.current = { x: targetX, y: targetY };
      setTravelMs(0);
      setPos({ x: targetX, y: targetY });
      setPose(landingPose);
      return;
    }

    const dir = targetX < cur.x ? 'left' : 'right';
    const dur = Math.round(Math.max(420, Math.min(1350, (dist / 280) * 1000)));
    setFacing(dir);
    setPose(dir === 'left' ? 'walk_left' : 'walk_right');
    setTravelMs(dur);
    posRef.current = { x: targetX, y: targetY };
    setPos({ x: targetX, y: targetY });

    walkTimerRef.current = setTimeout(() => {
      setTravelMs(0);
      setPose(landingPose);
    }, dur + 30);
  }, []);

  const moveToDock = useCallback(
    (instant = false) => {
      if (typeof window === 'undefined') return;
      anchorRef.current = null;
      const d = getDockPosition(window.innerWidth, window.innerHeight, NPC_BOX);
      moveTo(d.x, d.y, 'idle', { instant });
    },
    [moveTo]
  );

  const visitMenuWaypoint = useCallback(
    (viewName, startIdx = 0, { instant = false } = {}) => {
      if (typeof window === 'undefined') return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      // Mobile (< 768px) atau saat modal/input aktif -> tetap aman di dock
      if (vw < 768 || isModalOrInputActive()) {
        moveToDock(instant);
        return;
      }

      const found = findNextVisibleWaypoint(viewName, startIdx, vw, vh, NPC_BOX);
      if (!found) {
        moveToDock(instant);
        return;
      }

      anchorRef.current = found;
      setStatusCaption(found.hint || '');
      moveTo(found.x, found.y, found.pose, { instant });
    },
    [moveTo, moveToDock]
  );

  // Init mode & initial placement
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let initialMode = 'roam';
    try {
      const savedMode = localStorage.getItem(NPC_MODE_KEY);
      if (savedMode === 'roam' || savedMode === 'dock' || savedMode === 'sleep') {
        initialMode = savedMode;
      } else if (localStorage.getItem(LEGACY_MINIMIZED_KEY) === '1') {
        initialMode = 'sleep';
      }
    } catch (_) {}

    setNpcMode(initialMode);
    const startDock = getDockPosition(window.innerWidth, window.innerHeight, NPC_BOX);
    posRef.current = startDock;
    setPos(startDock);
    setReady(true);

    const initTimer = setTimeout(() => {
      refreshSnapshot();
      if (initialMode === 'roam' && window.innerWidth >= 768) {
        visitMenuWaypoint(getActiveViewName(), 0);
      }
    }, 550);

    return () => {
      clearTimeout(initTimer);
      if (walkTimerRef.current) clearTimeout(walkTimerRef.current);
      if (dodgeTimerRef.current) clearTimeout(dodgeTimerRef.current);
    };
  }, [refreshSnapshot, visitMenuWaypoint]);

  // Listen to view changes, app sync, & theme changes
  useEffect(() => {
    const onViewChanged = (e) => {
      const viewName = e?.detail?.view || getActiveViewName();
      setBubbleOpen(false);
      refreshSnapshot();
      if (npcMode === 'roam') {
        setTimeout(() => visitMenuWaypoint(viewName, 0), 240);
      }
    };

    const onSync = () => refreshSnapshot();

    window.addEventListener('cashmoney:view-changed', onViewChanged);
    window.addEventListener('cashmoney:sync', onSync);
    window.addEventListener('cashmoney:theme-changed', onSync);
    return () => {
      window.removeEventListener('cashmoney:view-changed', onViewChanged);
      window.removeEventListener('cashmoney:sync', onSync);
      window.removeEventListener('cashmoney:theme-changed', onSync);
    };
  }, [npcMode, refreshSnapshot, visitMenuWaypoint]);

  // Autonomous patrol loop every 15s (only in 'roam' mode on desktop, idle & no modal)
  useEffect(() => {
    if (npcMode !== 'roam') return;
    const interval = setInterval(() => {
      if (typeof window === 'undefined') return;
      if (window.innerWidth < 768) return;
      if (dragStateRef.current.active || bubbleOpen || isHovered || isDodging) return;
      if (isModalOrInputActive()) {
        if (anchorRef.current) moveToDock(false);
        return;
      }
      const viewName = getActiveViewName();
      const nextIdx = anchorRef.current?.index !== undefined ? anchorRef.current.index + 1 : 0;
      visitMenuWaypoint(viewName, nextIdx);
    }, 15000);

    return () => clearInterval(interval);
  }, [npcMode, bubbleOpen, isHovered, isDodging, moveToDock, visitMenuWaypoint]);

  // Keep anchored element synced on scroll & resize (throttled rAF)
  useEffect(() => {
    if (npcMode === 'sleep') return;
    let raf = 0;

    const recalc = () => {
      raf = 0;
      if (dragStateRef.current.active) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      if (npcMode === 'dock' || vw < 768) {
        moveToDock(true);
        return;
      }

      const curAnchor = anchorRef.current;
      if (curAnchor?.selector) {
        const updated = resolveWaypoint({ selector: curAnchor.selector, pose: curAnchor.pose, hint: curAnchor.hint }, vw, vh, NPC_BOX);
        if (updated) {
          anchorRef.current = { ...curAnchor, ...updated };
          posRef.current = { x: updated.x, y: updated.y };
          setTravelMs(120);
          setPos({ x: updated.x, y: updated.y });
          setPose(updated.pose);
          return;
        }
        // Elemen ter-scroll keluar layar -> pindah ke waypoint terlihat atau dock
        visitMenuWaypoint(getActiveViewName(), (curAnchor.index || 0) + 1);
      } else {
        const clamped = clampCoord(posRef.current.x, posRef.current.y, vw, vh, NPC_BOX);
        posRef.current = clamped;
        setPos(clamped);
      }
    };

    const scheduleRecalc = () => {
      if (!raf) raf = requestAnimationFrame(recalc);
    };

    window.addEventListener('scroll', scheduleRecalc, { passive: true });
    window.addEventListener('resize', scheduleRecalc, { passive: true });
    return () => {
      window.removeEventListener('scroll', scheduleRecalc);
      window.removeEventListener('resize', scheduleRecalc);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [npcMode, moveToDock, visitMenuWaypoint]);

  // Escape closes speech bubble
  useEffect(() => {
    if (!bubbleOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setBubbleOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bubbleOpen]);

  // Natural auto-blinking
  useEffect(() => {
    if (npcMode === 'sleep') return;
    let blinkTimer;
    let openTimer;
    const scheduleBlink = () => {
      blinkTimer = setTimeout(() => {
        setIsBlinking(true);
        openTimer = setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 140);
      }, 3200 + Math.random() * 2300);
    };
    scheduleBlink();
    return () => {
      clearTimeout(blinkTimer);
      clearTimeout(openTimer);
    };
  }, [npcMode]);

  // 60fps cursor tracking + Polite Dodge when user aims at the button Faruq is holding
  useEffect(() => {
    if (npcMode === 'sleep' || typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;
    let rafId = 0;

    const onPointerMove = (e) => {
      const el = containerRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.36;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const clamped = Math.min(dist, 260) / 260;
        targetX = (dx / dist) * clamped;
        targetY = (dy / dist) * clamped;

        // Polite Dodge: jika Faruq sedang menempel di sebuah elemen & kursor masuk ke area elemen itu
        const anc = anchorRef.current;
        if (
          npcMode === 'roam' &&
          !dragStateRef.current.active &&
          !bubbleOpen &&
          !isDodging &&
          anc?.rect &&
          anc.rect.width < 360
        ) {
          const r = anc.rect;
          const pointerOnTarget =
            e.clientX >= r.left - 10 &&
            e.clientX <= r.right + 10 &&
            e.clientY >= r.top - 10 &&
            e.clientY <= r.bottom + 10;
          const pointerDirectlyOnNpc =
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom;

          if (pointerOnTarget && !pointerDirectlyOnNpc) {
            setIsDodging(true);
            const dodgeDx = posRef.current.x < r.left ? -56 : 56;
            const dodged = clampCoord(posRef.current.x + dodgeDx, posRef.current.y - 8, window.innerWidth, window.innerHeight, NPC_BOX);
            moveTo(dodged.x, dodged.y, 'idle');
            if (dodgeTimerRef.current) clearTimeout(dodgeTimerRef.current);
            dodgeTimerRef.current = setTimeout(() => setIsDodging(false), 2600);
          }
        }
      }
    };

    const tick = () => {
      if (!prefersReduced) {
        currX += (targetX - currX) * 0.16;
        currY += (targetY - currY) * 0.16;

        const px = (currX * 3.1).toFixed(2);
        const py = (currY * 2.5).toFixed(2);
        const tilt = (currX * 6).toFixed(2);

        if (leftPupilRef.current) leftPupilRef.current.style.transform = `translate(${px}px, ${py}px)`;
        if (rightPupilRef.current) rightPupilRef.current.style.transform = `translate(${px}px, ${py}px)`;
        if (headRef.current) headRef.current.style.transform = `rotate(${tilt}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      cancelAnimationFrame(rafId);
    };
  }, [npcMode, bubbleOpen, isDodging, moveTo]);

  // Drag & Drop + Magnetic Snap to nearest UI element
  function handlePointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('[data-npc-no-drag="true"]')) return;

    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: posRef.current.x,
      origY: posRef.current.y,
    };

    const onMove = (ev) => {
      const ds = dragStateRef.current;
      if (!ds.active) return;
      const dx = ev.clientX - ds.startX;
      const dy = ev.clientY - ds.startY;
      if (!ds.moved && Math.hypot(dx, dy) >= 6) {
        ds.moved = true;
        setIsDragging(true);
        setBubbleOpen(false);
        setTravelMs(0);
        setPose('dangle');
        anchorRef.current = null;
      }
      if (ds.moved) {
        const next = clampCoord(ds.origX + dx, ds.origY + dy, window.innerWidth, window.innerHeight, NPC_BOX);
        posRef.current = next;
        setPos(next);
      }
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      const ds = dragStateRef.current;
      dragStateRef.current.active = false;

      if (!ds.moved) {
        // Ini klik biasa (bukan drag)
        refreshSnapshot();
        triggerReaction();
        setBubbleOpen((open) => {
          if (!open) {
            setMessageIdx(0);
            return true;
          }
          setMessageIdx((prev) => prev + 1);
          return true;
        });
        return;
      }

      // Selesai drag -> coba Magnetic Snap ke komponen terdekat!
      setIsDragging(false);
      const snapped = findNearestMagneticAnchor(posRef.current.x, posRef.current.y, window.innerWidth, window.innerHeight, NPC_BOX);
      if (snapped) {
        anchorRef.current = {
          selector: null,
          el: snapped.el,
          pose: snapped.pose,
          rect: snapped.rect,
          hint: `Faruq sedang berpegangan di "${snapped.label}".`,
        };
        setStatusCaption(`Berpegangan di "${snapped.label}"`);
        moveTo(snapped.x, snapped.y, snapped.pose);
        triggerReaction();
      } else {
        setPose('idle');
        setStatusCaption('');
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  function changeMode(nextMode) {
    setNpcMode(nextMode);
    setBubbleOpen(false);
    try {
      localStorage.setItem(NPC_MODE_KEY, nextMode);
      localStorage.setItem(LEGACY_MINIMIZED_KEY, nextMode === 'sleep' ? '1' : '0');
    } catch (_) {}

    if (nextMode === 'dock') {
      setStatusCaption('');
      moveToDock(false);
    } else if (nextMode === 'roam') {
      refreshSnapshot();
      setTimeout(() => {
        visitMenuWaypoint(getActiveViewName(), 0);
        triggerReaction();
      }, 80);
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

  if (!ready) return null;

  // Mode Tidur / Minimized
  if (npcMode === 'sleep') {
    return (
      <div data-npc-root="true" className="fixed right-3 bottom-20 md:right-5 md:bottom-5 z-30">
        <button
          type="button"
          onClick={() => changeMode('roam')}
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
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent-bg)' }} />
          <span>Faruq</span>
          <span className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
            zZ
          </span>
        </button>
      </div>
    );
  }

  const deck = buildNpcMessageDeck(snapshot);
  const currentMessage = deck[messageIdx % deck.length] || deck[0];
  const activeMood = bubbleOpen ? currentMessage?.mood || 'idle' : getDefaultNpcMood(snapshot);

  // Smart speech bubble placement agar tidak pernah terpotong tepi layar
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const placeBubbleBelow = pos.y < 230;
  const alignBubbleLeft = pos.x < vw * 0.42;

  return (
    <div
      ref={containerRef}
      data-npc-root="true"
      className="fixed left-0 top-0 z-30 pointer-events-none"
      style={{
        width: `${NPC_BOX.w}px`,
        height: `${NPC_BOX.h}px`,
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
        transition: isDragging
          ? 'none'
          : travelMs > 0
          ? `transform ${travelMs}ms cubic-bezier(0.22, 1, 0.36, 1)`
          : 'none',
        willChange: 'transform',
      }}
    >
      {/* Smart Positioned Speech Bubble */}
      {bubbleOpen && currentMessage && (
        <div
          className={`npc-bubble-in pointer-events-auto absolute w-[285px] sm:w-[315px] max-w-[calc(100vw-24px)] p-4 space-y-3 ${
            placeBubbleBelow ? 'top-[calc(100%+8px)]' : 'bottom-[calc(100%+8px)]'
          } ${alignBubbleLeft ? 'left-0' : 'right-0'}`}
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

          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {messageIdx === 0 && statusCaption ? statusCaption : currentMessage.text}
          </p>

          {/* Saklar 3 Mode NPC */}
          <div
            className="grid grid-cols-3 gap-1 p-1 rounded-xl text-[10.5px] font-bold"
            style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}
          >
            {[
              { id: 'roam', label: 'Jalan Bebas' },
              { id: 'dock', label: 'Di Pojok' },
              { id: 'sleep', label: 'Tidurkan' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => changeMode(m.id)}
                className="py-1.5 px-1 rounded-lg transition"
                style={
                  npcMode === m.id
                    ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-fg)' }
                    : { color: 'var(--text-muted)' }
                }
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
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

      {/* Draggable & Clickable Character Body */}
      <div
        onPointerDown={handlePointerDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            refreshSnapshot();
            triggerReaction();
            setBubbleOpen((v) => !v);
          }
        }}
        aria-label="Faruq asisten keuangan interaktif. Klik untuk dialog atau seret ke komponen mana saja."
        title="Klik untuk dialog, atau seret Faruq ke tombol/kartu mana saja!"
        className={`pointer-events-auto relative flex flex-col items-center touch-none focus:outline-none focus-visible:ring-2 rounded-2xl ${
          isDragging ? 'cursor-grabbing scale-105' : 'cursor-grab'
        }`}
      >
        <RiggedCharacterSvg
          headRef={headRef}
          leftPupilRef={leftPupilRef}
          rightPupilRef={rightPupilRef}
          mood={activeMood}
          pose={pose}
          facing={facing}
          isHovered={isHovered}
          isBlinking={isBlinking}
          isHopping={isHopping}
          sparkleTick={sparkleTick}
        />

        {/* Compact Name & Quick Hide Pill */}
        <div
          data-npc-no-drag="true"
          className="-mt-2.5 px-2 py-0.5 rounded-full text-[9.5px] font-bold flex items-center gap-1.5 shadow"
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
              changeMode('sleep');
            }}
            title="Tidurkan Faruq"
            aria-label="Tidurkan Faruq"
            className="opacity-70 hover:opacity-100 leading-none"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
