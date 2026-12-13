'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import UniversalRigSvg from './characters/UniversalRigSvg';
import {
  CHARACTERS,
  getCharacterById,
  getStoredCharacterId,
  setStoredCharacterId,
  getStoredDuoConfig,
  setStoredDuoConfig,
} from './characters/characterRegistry';
import { useNpcNeedsAi } from './engine/useNpcNeedsAi';
import { useNpcLifeRoutine } from './engine/useNpcLifeRoutine';
import { pickHabitatRoutineForMenu } from './engine/npcActionChains';
import KitchenStationSvg from './props/KitchenStationSvg';
import BedStationSvg from './props/BedStationSvg';
import WorkHobbyStationSvg from './props/WorkHobbyStationSvg';
import NpcHudPanel from './ui/NpcHudPanel';
import DuoPartnerNpc from './ui/DuoPartnerNpc';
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
  const [characterId, setCharacterId] = useState('faruq');
  const [duoEnabled, setDuoEnabled] = useState(false);
  const [partnerId, setPartnerId] = useState('alya');
  const [activeView, setActiveView] = useState('dashboard');

  const [npcMode, setNpcMode] = useState('roam');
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

  const activeCharacter = getCharacterById(characterId);
  const { needs, emotion, emotionMeta, boostNeeds, setForcedEmotion } = useNpcNeedsAi({
    activeView,
    pose,
    snapshot,
  });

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

  const {
    lifeStation,
    routineRunning,
    startLifeRoutine,
    cancelLifeRoutine,
  } = useNpcLifeRoutine({
    getCharacter: () => getCharacterById(characterId),
    getContext: () => ({
      activeView: getActiveViewName(),
      allocationTotal: snapshot?.totalAllocation || 0,
    }),
    onApplyStep: (step, isFirst) => {
      anchorRef.current = null;
      if (step.charPos) {
        moveTo(step.charPos.x, step.charPos.y, step.pose || 'idle', {
          instant: !isFirst,
          forceFacing: step.facing || 'left',
        });
        if (!isFirst) {
          setTravelMs(200);
          setPos(step.charPos);
          posRef.current = step.charPos;
          setPose(step.pose || 'idle');
          if (step.facing) setFacing(step.facing);
        }
      }
      if (step.emotion) setForcedEmotion(step.emotion, step.duration + 250);
      if (step.needsDelta) boostNeeds(step.needsDelta);
      setSkitCaption(step.caption || '');
      if (step.hop) triggerReaction(false);
    },
    onFinish: () => {
      setSkitCaption('');
      setPose('idle');
    },
  });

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
        boostNeeds({ mood: 6, energy: -4 });
      }, elapsed + 120);
      skitTimersRef.current.push(endTimer);

      return true;
    },
    [boostNeeds, cancelSkit, moveTo, snapshot, triggerReaction]
  );

  // Init state from localStorage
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

    const savedChar = getStoredCharacterId();
    const duoCfg = getStoredDuoConfig(savedChar);
    setCharacterId(savedChar);
    setDuoEnabled(duoCfg.enabled);
    setPartnerId(duoCfg.partnerId);
    setNpcMode(initialMode);
    setSfxOn(getSfxEnabled());
    setActiveView(getActiveViewName());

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

  // Listen to view changes & app data sync
  useEffect(() => {
    const onViewChanged = (e) => {
      const viewName = e?.detail?.view || getActiveViewName();
      setActiveView(viewName);
      cancelSkit(true);
      cancelLifeRoutine();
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
  }, [cancelLifeRoutine, cancelSkit, npcMode, refreshSnapshot, visitMenuWaypoint]);

  // Autonomous patrol + Life-Sim Needs Routine (Masak-Makan / Tidur) + Game Skit loop
  useEffect(() => {
    if (npcMode !== 'roam') return;
    let cycleCount = 0;

    const interval = setInterval(() => {
      if (typeof window === 'undefined' || document.hidden) return;
      if (window.innerWidth < 768) return;
      if (dragStateRef.current.active || bubbleOpen || isHovered || isDodging || skitRunning || routineRunning) return;
      if (isModalOrInputActive()) {
        if (anchorRef.current) moveToDock(false);
        return;
      }

      cycleCount += 1;
      const viewName = getActiveViewName();
      const hour = new Date().getHours();

      // 1. Habitat 6 Menu & Kebutuhan Hidup Otomatis (Masak-Makan / Tidur / Kerja Laptop / Hobi)
      if (needs.hunger <= 38 || needs.energy <= 30 || cycleCount % 3 === 0) {
        const chosenRoutine = pickHabitatRoutineForMenu(viewName, needs, hour);
        if (startLifeRoutine(chosenRoutine)) return;
      }

      // 2. Setiap siklus genap lainnya -> Adegan game komponen (tarik grafik / dorong / lempar koin)
      if (cycleCount % 2 === 0) {
        const started = runInteractiveSkit(true);
        if (started) return;
      }

      const nextIdx = anchorRef.current?.index !== undefined ? anchorRef.current.index + 1 : 0;
      visitMenuWaypoint(viewName, nextIdx);
    }, 16000);

    return () => clearInterval(interval);
  }, [npcMode, bubbleOpen, isHovered, isDodging, skitRunning, routineRunning, needs, moveToDock, runInteractiveSkit, startLifeRoutine, visitMenuWaypoint]);

  // Keep anchored element synced on scroll & resize
  useEffect(() => {
    if (npcMode === 'sleep') return;
    let raf = 0;

    const recalc = () => {
      raf = 0;
      if (dragStateRef.current.active) return;
      if (skitTargetRef.current) cancelSkit(true);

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

  // Escape closes HUD bubble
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
    let b1;
    let b2;
    const scheduleBlink = () => {
      b1 = setTimeout(() => {
        setIsBlinking(true);
        b2 = setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 140);
      }, 3200 + Math.random() * 2300);
    };
    scheduleBlink();
    return () => {
      clearTimeout(b1);
      clearTimeout(b2);
    };
  }, [npcMode]);

  // 60fps cursor tracking + Polite Dodge + Instant Restore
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

      const sTarget = skitTargetRef.current;
      if (sTarget && !pointerDirectlyOnNpc) {
        const sr = sTarget.getBoundingClientRect();
        if (e.clientX >= sr.left && e.clientX <= sr.right && e.clientY >= sr.top && e.clientY <= sr.bottom) {
          cancelSkit(true);
          setPose('idle');
          return;
        }
      }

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
        if (leftPupilRef.current) leftPupilRef.current.style.transform = `translate(${(currX * 3.1).toFixed(2)}px, ${(currY * 2.5).toFixed(2)}px)`;
        if (rightPupilRef.current) rightPupilRef.current.style.transform = `translate(${(currX * 3.1).toFixed(2)}px, ${(currY * 2.5).toFixed(2)}px)`;
        if (headRef.current) headRef.current.style.transform = `rotate(${(currX * 6).toFixed(2)}deg)`;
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
      vy += 0.65;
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

      if (bounced && Math.hypot(vx, vy) > 3) npcSfx.boing();

      posRef.current = { x: Math.round(x), y: Math.round(y) };
      setPos(posRef.current);

      if (Math.hypot(vx, vy) > 0.9 || (y < maxY - 2 && Math.abs(vy) > 0.6)) {
        throwRafRef.current = requestAnimationFrame(step);
      } else {
        throwRafRef.current = 0;
        const snapped = findNearestMagneticAnchor(posRef.current.x, posRef.current.y, vw, vh, NPC_BOX);
        if (snapped) {
          anchorRef.current = { selector: null, el: snapped.el, pose: snapped.pose, rect: snapped.rect, hint: `${activeCharacter.name} mendarat di "${snapped.label}"!` };
          moveTo(snapped.x, snapped.y, snapped.pose);
        } else {
          setPose('idle');
        }
        triggerReaction(false);
      }
    };

    throwRafRef.current = requestAnimationFrame(step);
  }

  function handlePointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('[data-npc-no-drag="true"]')) return;

    if (throwRafRef.current) {
      cancelAnimationFrame(throwRafRef.current);
      throwRafRef.current = 0;
    }
    if (skitRunning) cancelSkit(true);
    if (routineRunning) cancelLifeRoutine();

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
        const clickNow = Date.now();
        pokeTimesRef.current = pokeTimesRef.current.filter((t) => clickNow - t < 1100);
        pokeTimesRef.current.push(clickNow);

        if (pokeTimesRef.current.length >= 3) {
          pokeTimesRef.current = [];
          setPose('dizzy');
          setSkitCaption(`${activeCharacter.name}: Wuuuh, pusing diklik terus hehehe!`);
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
      const speed = Math.hypot(ds.vx, ds.vy);
      if (speed > 7.5 && window.innerWidth >= 768) {
        launchThrowBounce(ds.vx, ds.vy);
        return;
      }

      const snapped = findNearestMagneticAnchor(posRef.current.x, posRef.current.y, window.innerWidth, window.innerHeight, NPC_BOX);
      if (snapped) {
        anchorRef.current = {
          selector: null,
          el: snapped.el,
          pose: snapped.pose,
          rect: snapped.rect,
          hint: `${activeCharacter.name} sedang berpegangan di "${snapped.label}".`,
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

  function handleSelectCharacter(nextCharId) {
    setCharacterId(nextCharId);
    setStoredCharacterId(nextCharId);
    if (partnerId === nextCharId) {
      const alt = CHARACTERS.find((c) => c.id !== nextCharId)?.id || 'faruq';
      setPartnerId(alt);
      setStoredDuoConfig({ partnerId: alt });
    }
    const nextChar = getCharacterById(nextCharId);
    setStatusCaption(nextChar.greeting);
    triggerReaction(true);
  }

  function handleToggleDuo() {
    const next = !duoEnabled;
    let nextPartner = partnerId;
    if (nextPartner === characterId) {
      nextPartner = CHARACTERS.find((c) => c.id !== characterId)?.id || 'alya';
      setPartnerId(nextPartner);
    }
    setDuoEnabled(next);
    setStoredDuoConfig({ enabled: next, partnerId: nextPartner });
    if (next) npcSfx.coin();
  }

  function handleSelectPartner(nextPartnerId) {
    if (nextPartnerId === characterId) return;
    setPartnerId(nextPartnerId);
    setStoredDuoConfig({ partnerId: nextPartnerId });
    npcSfx.boing();
  }

  function changeMode(nextMode) {
    cancelSkit(true);
    cancelLifeRoutine();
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
          title={`Bangunkan ${activeCharacter.name}`}
          aria-label={`Bangunkan ${activeCharacter.name}`}
          className="min-h-[44px] px-3 rounded-full flex items-center gap-2 text-xs font-bold shadow-lg transition hover:scale-105"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            border: 'var(--border-width, 1px) solid var(--border-strong)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent-bg)' }} />
          <span>{activeCharacter.name}</span>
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
  const isDesktop = vw >= 768;
  const placeBubbleBelow = pos.y < 320;
  const alignBubbleLeft = pos.x < vw * 0.44;

  return (
    <>
      <NpcSkitOverlay effect={skitEffect} />

      {/* Stasiun Furnitur Life-Sim (Dapur Masak-Makan atau Ranjang Tidur) */}
      {lifeStation && (
        <div
          data-npc-root="true"
          onClick={() => {
            if (lifeStation.hideCharacter) {
              cancelLifeRoutine();
              setSkitCaption(`${activeCharacter.name}: Eh, siap bangun! Ada yang bisa kubantu?`);
              triggerReaction(true);
              setTimeout(() => setSkitCaption(''), 2500);
            }
          }}
          title={lifeStation.hideCharacter ? `Klik untuk membangunkan ${activeCharacter.name}` : undefined}
          className={`fixed left-0 top-0 z-[29] ${lifeStation.hideCharacter ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'}`}
          style={{
            transform: `translate3d(${lifeStation.pos.x}px, ${lifeStation.pos.y}px, 0)`,
            transition: 'transform 220ms ease',
          }}
        >
          {lifeStation.type === 'kitchen' ? (
            <KitchenStationSvg stage={lifeStation.stage} foodLabel={lifeStation.foodLabel} />
          ) : lifeStation.type === 'bed' ? (
            <BedStationSvg characterId={characterId} stage={lifeStation.stage} />
          ) : (
            <WorkHobbyStationSvg
              stationType={lifeStation.type}
              stage={lifeStation.stage}
              allocationTotal={lifeStation.allocationTotal}
            />
          )}
        </div>
      )}

      {duoEnabled && isDesktop && (
        <DuoPartnerNpc
          partnerId={partnerId}
          npcMode={npcMode}
          onPromoteToPrimary={(newPrimaryId) => {
            const oldPrimary = characterId;
            setCharacterId(newPrimaryId);
            setStoredCharacterId(newPrimaryId);
            setPartnerId(oldPrimary);
            setStoredDuoConfig({ partnerId: oldPrimary });
            triggerReaction(true);
          }}
        />
      )}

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
        {!bubbleOpen && skitCaption && (
          <div
            className={`npc-bubble-in pointer-events-none absolute w-[225px] max-w-[68vw] px-3 py-2 text-[11px] font-semibold leading-snug ${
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

        {bubbleOpen && currentMessage && (
          <NpcHudPanel
            characterId={characterId}
            onSelectCharacter={handleSelectCharacter}
            duoEnabled={duoEnabled}
            partnerId={partnerId}
            onToggleDuo={handleToggleDuo}
            onSelectPartner={handleSelectPartner}
            needs={needs}
            emotion={emotion}
            emotionMeta={emotionMeta}
            onStartCookAndEat={() => {
              setBubbleOpen(false);
              cancelSkit(true);
              startLifeRoutine('cook_and_eat');
            }}
            onStartSleepInBed={() => {
              setBubbleOpen(false);
              cancelSkit(true);
              startLifeRoutine('sleep_in_bed');
            }}
            onStartWorkAtDesk={() => {
              setBubbleOpen(false);
              cancelSkit(true);
              startLifeRoutine('work_at_desk');
            }}
            onStartHobby={() => {
              setBubbleOpen(false);
              cancelSkit(true);
              startLifeRoutine('hobby');
            }}
            onCycleEmotion={(nextEm) => {
              setForcedEmotion(nextEm, 6000);
              npcSfx.boing();
            }}
            currentMessage={currentMessage}
            statusCaption={statusCaption}
            messageIdx={messageIdx}
            sfxOn={sfxOn}
            onToggleSfx={toggleSfx}
            npcMode={npcMode}
            onChangeMode={changeMode}
            onPlaySkit={() => {
              cancelLifeRoutine();
              if (npcMode !== 'roam') changeMode('roam');
              setTimeout(() => runInteractiveSkit(true), 60);
            }}
            onPrimaryAction={runAction}
            onNextMessage={() => {
              triggerReaction(true);
              setMessageIdx((prev) => (prev + 1) % deck.length);
            }}
            onClose={() => setBubbleOpen(false)}
            isDesktop={isDesktop}
            placeBubbleBelow={placeBubbleBelow}
            alignBubbleLeft={alignBubbleLeft}
          />
        )}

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
          aria-label={`${activeCharacter.name} (${activeCharacter.role}). Klik untuk panel karakter & emosi, atau seret dan lempar.`}
          title={`Klik ${activeCharacter.name} untuk ganti karakter, cek mood, atau ajak main!`}
          className={`${lifeStation?.hideCharacter ? 'opacity-0 pointer-events-none' : 'pointer-events-auto'} relative flex flex-col items-center touch-none focus:outline-none focus-visible:ring-2 rounded-2xl ${
            isDragging ? 'cursor-grabbing scale-105' : 'cursor-grab'
          }`}
        >
          <UniversalRigSvg
            characterId={characterId}
            headRef={headRef}
            leftPupilRef={leftPupilRef}
            rightPupilRef={rightPupilRef}
            mood={activeMood}
            emotion={emotion}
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
            <span>{activeCharacter.name}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                changeMode('sleep');
              }}
              title={`Tidurkan ${activeCharacter.name}`}
              aria-label={`Tidurkan ${activeCharacter.name}`}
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
