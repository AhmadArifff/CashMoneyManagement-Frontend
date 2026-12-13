'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import RiggedCharacterSvg from './RiggedCharacterSvg';
import NpcSkitOverlay from './NpcSkitOverlay';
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
import {
  applyTempTransform,
  restoreAllTouchedElements,
  pickBestSkitForView,
  buildSkitFrames,
} from './npcSkits';
import { getSfxEnabled, setSfxEnabled, npcSfx } from './npcSfx';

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
  const anchorRef = useRef(null);
  const walkTimerRef = useRef(null);
  const dodgeTimerRef = useRef(null);
  const skitTimersRef = useRef([]);
  const skitTargetRef = useRef(null);
  const throwRafRef = useRef(0);
  const pokeTimesRef = useRef([]);
  const dragStateRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    vx: 0,
    vy: 0,
  });

  const [ready, setReady] = useState(false);
  const [npcMode, setNpcMode] = useState('roam'); // 'roam' | 'dock' | 'sleep'
  const [sfxOn, setSfxOn] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [travelMs, setTravelMs] = useState(0);
  const [pose, setPose] = useState('idle');
  const [facing, setFacing] = useState('right');
  const [isDragging, setIsDragging] = useState(false);
  const [isDodging, setIsDodging] = useState(false);
  const [statusCaption, setStatusCaption] = useState('');
  const [skitCaption, setSkitCaption] = useState('');
  const [skitEffect, setSkitEffect] = useState(null);
  const [skitRunning, setSkitRunning] = useState(false);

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

  const triggerReaction = useCallback((playSound = false) => {
    setIsHopping(true);
    setSparkleTick((n) => n + 1);
    if (playSound) npcSfx.boing();
    setTimeout(() => setIsHopping(false), 540);
  }, []);

  const cancelSkit = useCallback((instantRestore = true) => {
    skitTimersRef.current.forEach((id) => clearTimeout(id));
    skitTimersRef.current = [];
    skitTargetRef.current = null;
    restoreAllTouchedElements(instantRestore);
    setSkitEffect(null);
    setSkitCaption('');
    setSkitRunning(false);
  }, []);

  const moveTo = useCallback((targetX, targetY, landingPose = 'idle', { instant = false, forceFacing = null } = {}) => {
    if (walkTimerRef.current) clearTimeout(walkTimerRef.current);

    const cur = posRef.current;
    const dist = Math.hypot(targetX - cur.x, targetY - cur.y);

    if (instant || dist < 14) {
      posRef.current = { x: targetX, y: targetY };
      setTravelMs(0);
      setPos({ x: targetX, y: targetY });
      if (forceFacing) setFacing(forceFacing);
      setPose(landingPose);
      return;
    }

    const dir = targetX < cur.x ? 'left' : 'right';
    const dur = Math.round(Math.max(380, Math.min(1250, (dist / 290) * 1000)));
    setFacing(dir);
    setPose(dir === 'left' ? 'walk_left' : 'walk_right');
    setTravelMs(dur);
    posRef.current = { x: targetX, y: targetY };
    setPos({ x: targetX, y: targetY });

    walkTimerRef.current = setTimeout(() => {
      setTravelMs(0);
      if (forceFacing) setFacing(forceFacing);
      setPose(landingPose);
    }, dur + 25);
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

  const runInteractiveSkit = useCallback(
    (preferChart = true) => {
      if (typeof window === 'undefined') return false;
      if (window.innerWidth < 768 || isModalOrInputActive()) return false;

      cancelSkit(true);
      setBubbleOpen(false);

      const viewName = getActiveViewName();
      const hasAlerts =
        (snapshot?.unpaidCount || 0) > 0 ||
        Boolean(snapshot?.charityData?.zakat_penghasilan?.is_wajib && snapshot?.charityData?.zakat_penghasilan?.remaining_amount > 0);

      const skit = pickBestSkitForView(viewName, { hasAlerts, preferChart });
      if (!skit) return false;

      const frames = buildSkitFrames(skit, window.innerWidth, window.innerHeight);
      if (!frames.length) return false;

      skitTargetRef.current = skit.targetEl;
      setSkitRunning(true);

      let elapsed = 0;
      frames.forEach((frame, idx) => {
        const timerId = setTimeout(() => {
          if (frame.pos) {
            const isFirst = idx === 0;
            moveTo(frame.pos.x, frame.pos.y, frame.pose || 'idle', {
              instant: !isFirst,
              forceFacing: frame.facing || null,
            });
            if (!isFirst) {
              setTravelMs(260);
              setPos(frame.pos);
              posRef.current = frame.pos;
              setPose(frame.pose || 'idle');
              if (frame.facing) setFacing(frame.facing);
            }
          } else {
            if (frame.pose) setPose(frame.pose);
            if (frame.facing) setFacing(frame.facing);
          }

          if (frame.targetTransform !== undefined && skit.targetEl) {
            if (frame.targetTransform === '') {
              restoreAllTouchedElements(false);
            } else {
              applyTempTransform(skit.targetEl, frame.targetTransform, 260);
            }
          }

          setSkitEffect(frame.effect || null);
          setSkitCaption(frame.caption || '');
          if (frame.hop) triggerReaction(false);
          if (frame.sfx && typeof npcSfx[frame.sfx] === 'function') {
            npcSfx[frame.sfx]();
          }
        }, elapsed);

        skitTimersRef.current.push(timerId);
        elapsed += frame.duration;
      });

      const endTimer = setTimeout(() => {
        restoreAllTouchedElements(false);
        skitTargetRef.current = null;
        setSkitEffect(null);
        setSkitCaption('');
        setSkitRunning(false);
        setPose('idle');
      }, elapsed + 120);
      skitTimersRef.current.push(endTimer);

      return true;
    },
    [cancelSkit, moveTo, snapshot, triggerReaction]
  );

  // Init mode, SFX preference, & initial placement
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
    setSfxOn(getSfxEnabled());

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
      cancelSkit(true);
      if (walkTimerRef.current) clearTimeout(walkTimerRef.current);
      if (dodgeTimerRef.current) clearTimeout(dodgeTimerRef.current);
      if (throwRafRef.current) cancelAnimationFrame(throwRafRef.current);
    };
  }, [cancelSkit, refreshSnapshot, visitMenuWaypoint]);

  // Listen to view changes, app sync, & theme changes
  useEffect(() => {
    const onViewChanged = (e) => {
      const viewName = e?.detail?.view || getActiveViewName();
      cancelSkit(true);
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
  }, [cancelSkit, npcMode, refreshSnapshot, visitMenuWaypoint]);

  // Autonomous Patrol + Occasional Game Skit every 16s when idle in 'roam' mode
  useEffect(() => {
    if (npcMode !== 'roam') return;
    let cycleCount = 0;

    const interval = setInterval(() => {
      if (typeof window === 'undefined') return;
      if (window.innerWidth < 768) return;
      if (dragStateRef.current.active || bubbleOpen || isHovered || isDodging || skitRunning) return;
      if (isModalOrInputActive()) {
        if (anchorRef.current) moveToDock(false);
        return;
      }

      cycleCount += 1;
      // Setiap siklus ke-2, Faruq melakukan adegan game interaktif (tarik grafik / dorong / lempar koin)!
      if (cycleCount % 2 === 0) {
        const started = runInteractiveSkit(true);
        if (started) return;
      }

      const viewName = getActiveViewName();
      const nextIdx = anchorRef.current?.index !== undefined ? anchorRef.current.index + 1 : 0;
      visitMenuWaypoint(viewName, nextIdx);
    }, 16000);

    return () => clearInterval(interval);
  }, [npcMode, bubbleOpen, isHovered, isDodging, skitRunning, moveToDock, runInteractiveSkit, visitMenuWaypoint]);

  // Keep anchored element synced on scroll & resize (and cancel skit immediately on scroll!)
  useEffect(() => {
    if (npcMode === 'sleep') return;
    let raf = 0;

    const recalc = () => {
      raf = 0;
      if (dragStateRef.current.active) return;
      if (skitTargetRef.current) {
        cancelSkit(true);
      }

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
  }, [cancelSkit, npcMode, moveToDock, visitMenuWaypoint]);

  // Escape closes speech bubble
  useEffect(() => {
    if (!bubbleOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setBubbleOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bubbleOpen]);

  // Auto-blinking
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

  // 60fps cursor tracking + Polite Dodge + Instant Restore when user aims at skit target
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

      const pointerDirectlyOnNpc =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      // Instant User-Interrupt: jika user menyentuh elemen yang sedang dimainkan Faruq, langsung pulihkan 0ms!
      const sTarget = skitTargetRef.current;
      if (sTarget && !pointerDirectlyOnNpc) {
        const sr = sTarget.getBoundingClientRect();
        if (e.clientX >= sr.left && e.clientX <= sr.right && e.clientY >= sr.top && e.clientY <= sr.bottom) {
          cancelSkit(true);
          setPose('idle');
          return;
        }
      }

      // Polite Dodge untuk tombol kecil yang sedang dipegang
      const anc = anchorRef.current;
      if (
        npcMode === 'roam' &&
        !dragStateRef.current.active &&
        !bubbleOpen &&
        !isDodging &&
        !skitRunning &&
        anc?.rect &&
        anc.rect.width < 360
      ) {
        const r = anc.rect;
        const pointerOnTarget =
          e.clientX >= r.left - 10 &&
          e.clientX <= r.right + 10 &&
          e.clientY >= r.top - 10 &&
          e.clientY <= r.bottom + 10;

        if (pointerOnTarget && !pointerDirectlyOnNpc) {
          setIsDodging(true);
          const dodgeDx = posRef.current.x < r.left ? -56 : 56;
          const dodged = clampCoord(posRef.current.x + dodgeDx, posRef.current.y - 8, window.innerWidth, window.innerHeight, NPC_BOX);
          moveTo(dodged.x, dodged.y, 'idle');
          if (dodgeTimerRef.current) clearTimeout(dodgeTimerRef.current);
          dodgeTimerRef.current = setTimeout(() => setIsDodging(false), 2600);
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
  }, [cancelSkit, npcMode, bubbleOpen, isDodging, skitRunning, moveTo]);

  // Velocity Throw Bounce Physics on fast drag-release!
  function launchThrowBounce(initVx, initVy) {
    if (throwRafRef.current) cancelAnimationFrame(throwRafRef.current);
    let vx = Math.max(-28, Math.min(28, initVx));
    let vy = Math.max(-24, Math.min(24, initVy));
    let x = posRef.current.x;
    let y = posRef.current.y;
    setTravelMs(0);
    setPose('dangle');

    const step = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const minX = 10;
      const maxX = Math.max(minX, vw - NPC_BOX.w - 10);
      const minY = 66;
      const maxY = Math.max(minY, vh - NPC_BOX.h - (vw < 768 ? 78 : 14));

      x += vx;
      y += vy;
      vy += 0.65; // gravitasi ringan
      vx *= 0.94;
      vy *= 0.96;

      let bounced = false;
      if (x <= minX) {
        x = minX;
        vx = Math.abs(vx) * 0.62;
        bounced = true;
      } else if (x >= maxX) {
        x = maxX;
        vx = -Math.abs(vx) * 0.62;
        bounced = true;
      }
      if (y <= minY) {
        y = minY;
        vy = Math.abs(vy) * 0.58;
        bounced = true;
      } else if (y >= maxY) {
        y = maxY;
        vy = -Math.abs(vy) * 0.55;
        vx *= 0.82;
        bounced = true;
      }

      if (bounced && Math.hypot(vx, vy) > 3) {
        npcSfx.boing();
      }

      posRef.current = { x: Math.round(x), y: Math.round(y) };
      setPos(posRef.current);

      if (Math.hypot(vx, vy) > 0.9 || (y < maxY - 2 && Math.abs(vy) > 0.6)) {
        throwRafRef.current = requestAnimationFrame(step);
      } else {
        throwRafRef.current = 0;
        const snapped = findNearestMagneticAnchor(posRef.current.x, posRef.current.y, vw, vh, NPC_BOX);
        if (snapped) {
          anchorRef.current = { selector: null, el: snapped.el, pose: snapped.pose, rect: snapped.rect, hint: `Faruq mendarat di "${snapped.label}"!` };
          moveTo(snapped.x, snapped.y, snapped.pose);
        } else {
          setPose('idle');
        }
        triggerReaction(false);
      }
    };

    throwRafRef.current = requestAnimationFrame(step);
  }

  // Drag & Drop + Velocity Throw + Magnetic Snap + 3x Combo Poke Dizzy!
  function handlePointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('[data-npc-no-drag="true"]')) return;

    if (throwRafRef.current) {
      cancelAnimationFrame(throwRafRef.current);
      throwRafRef.current = 0;
    }
    if (skitRunning) {
      cancelSkit(true);
    }

    const now = performance.now();
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: posRef.current.x,
      origY: posRef.current.y,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTime: now,
      vx: 0,
      vy: 0,
    };

    const onMove = (ev) => {
      const ds = dragStateRef.current;
      if (!ds.active) return;
      const dx = ev.clientX - ds.startX;
      const dy = ev.clientY - ds.startY;
      const t = performance.now();
      const dt = Math.max(8, t - ds.lastTime);
      ds.vx = ((ev.clientX - ds.lastX) / dt) * 16;
      ds.vy = ((ev.clientY - ds.lastY) / dt) * 16;
      ds.lastX = ev.clientX;
      ds.lastY = ev.clientY;
      ds.lastTime = t;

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
        // Cek Combo Poke 3x dalam 1.1 detik -> Faruq pusing lucu!
        const clickNow = Date.now();
        pokeTimesRef.current = pokeTimesRef.current.filter((t) => clickNow - t < 1100);
        pokeTimesRef.current.push(clickNow);

        if (pokeTimesRef.current.length >= 3) {
          pokeTimesRef.current = [];
          setPose('dizzy');
          setSkitCaption('Wuuuh... pusing nih diklik terus, hehehe!');
          npcSfx.dizzy();
          setTimeout(() => {
            setPose('idle');
            setSkitCaption('');
            triggerReaction(false);
          }, 1900);
          return;
        }

        refreshSnapshot();
        triggerReaction(true);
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

      setIsDragging(false);

      // Jika dilempar cukup cepat -> jalankan fisika pantulan!
      const speed = Math.hypot(ds.vx, ds.vy);
      if (speed > 7.5 && window.innerWidth >= 768) {
        launchThrowBounce(ds.vx, ds.vy);
        return;
      }

      // Drag pelan -> Magnetic Snap ke komponen terdekat!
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
        triggerReaction(true);
      } else {
        setPose('idle');
        setStatusCaption('');
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  function changeMode(nextMode) {
    cancelSkit(true);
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
        triggerReaction(true);
      }, 80);
    }
  }

  function toggleSfx() {
    const next = !sfxOn;
    setSfxOn(next);
    setSfxEnabled(next);
    if (next) npcSfx.coin();
  }

  function runAction(action) {
    if (!action) return;
    cancelSkit(true);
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

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const placeBubbleBelow = pos.y < 245;
  const alignBubbleLeft = pos.x < vw * 0.42;

  return (
    <>
      <NpcSkitOverlay effect={skitEffect} />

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
        {/* Mini Live Skit Caption (saat Faruq sedang beraksi mainin grafik / pusing) */}
        {!bubbleOpen && skitCaption && (
          <div
            className={`npc-bubble-in pointer-events-none absolute w-[220px] max-w-[68vw] px-3 py-2 text-[11px] font-semibold leading-snug ${
              placeBubbleBelow ? 'top-[calc(100%+6px)]' : 'bottom-[calc(100%+6px)]'
            } ${alignBubbleLeft ? 'left-0' : 'right-0'}`}
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: 'var(--border-width, 1px) solid var(--accent-bg)',
              borderRadius: '12px',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            {skitCaption}
          </div>
        )}

        {/* Full Interactive Speech Bubble */}
        {bubbleOpen && currentMessage && (
          <div
            className={`npc-bubble-in pointer-events-auto absolute w-[290px] sm:w-[320px] max-w-[calc(100vw-24px)] p-4 space-y-3 ${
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
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={toggleSfx}
                  title={sfxOn ? 'Matikan efek suara game' : 'Aktifkan efek suara game'}
                  className="px-2 py-1 rounded-lg text-[10.5px] font-bold transition"
                  style={{
                    backgroundColor: sfxOn ? 'var(--accent-soft-bg)' : 'var(--bg-elevated)',
                    color: sfxOn ? 'var(--accent-soft-fg)' : 'var(--text-muted)',
                  }}
                >
                  {sfxOn ? 'Suara ON' : 'Suara OFF'}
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
              {messageIdx === 0 && statusCaption ? statusCaption : currentMessage.text}
            </p>

            {/* Tombol Ajak Main (Trigger Skit Game Instan!) */}
            {vw >= 768 && (
              <button
                type="button"
                onClick={() => {
                  if (npcMode !== 'roam') changeMode('roam');
                  setTimeout(() => runInteractiveSkit(true), 60);
                }}
                className="w-full min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5"
                style={{
                  backgroundColor: 'var(--accent-soft-bg)',
                  color: 'var(--accent-soft-fg)',
                  border: '1px solid var(--accent-bg)',
                }}
              >
                <span>Ajak Main Komponen / Grafik!</span>
              </button>
            )}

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
                  triggerReaction(true);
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

        {/* Draggable, Throwable & Clickable Character */}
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
              triggerReaction(true);
              setBubbleOpen((v) => !v);
            }
          }}
          aria-label="Faruq asisten keuangan interaktif. Klik untuk dialog, klik 3x untuk poke, atau seret dan lempar."
          title="Klik untuk dialog & Ajak Main, klik 3x cepat untuk menggelitik, atau seret/lempar!"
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
    </>
  );
}
