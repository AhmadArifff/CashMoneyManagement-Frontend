'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import UniversalRigSvg from '../characters/UniversalRigSvg';
import { getCharacterById } from '../characters/characterRegistry';
import {
  NPC_BOX,
  clampCoord,
  getActiveViewName,
  isModalOrInputActive,
  findNextVisibleWaypoint,
} from '../npcChoreography';
import { npcSfx } from '../npcSfx';

export default function DuoPartnerNpc({ partnerId = 'alya', npcMode = 'roam', onPromoteToPrimary }) {
  const containerRef = useRef(null);
  const headRef = useRef(null);
  const leftPupilRef = useRef(null);
  const rightPupilRef = useRef(null);
  const posRef = useRef({ x: 320, y: 520 });
  const walkTimerRef = useRef(null);

  const [pos, setPos] = useState({ x: 320, y: 520 });
  const [travelMs, setTravelMs] = useState(0);
  const [pose, setPose] = useState('idle');
  const [facing, setFacing] = useState('right');
  const [isHovered, setIsHovered] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isHopping, setIsHopping] = useState(false);
  const [sparkleTick, setSparkleTick] = useState(0);
  const [chatterText, setChatterText] = useState('');
  const [chatterIdx, setChatterIdx] = useState(0);

  const partner = getCharacterById(partnerId);

  const moveTo = useCallback((tx, ty, landingPose = 'idle', instant = false) => {
    if (walkTimerRef.current) clearTimeout(walkTimerRef.current);
    const cur = posRef.current;
    const dist = Math.hypot(tx - cur.x, ty - cur.y);

    if (instant || dist < 14) {
      posRef.current = { x: tx, y: ty };
      setTravelMs(0);
      setPos({ x: tx, y: ty });
      setPose(landingPose);
      return;
    }

    const dir = tx < cur.x ? 'left' : 'right';
    const dur = Math.round(Math.max(420, Math.min(1300, (dist / 260) * 1000)));
    setFacing(dir);
    setPose(dir === 'left' ? 'walk_left' : 'walk_right');
    setTravelMs(dur);
    posRef.current = { x: tx, y: ty };
    setPos({ x: tx, y: ty });

    walkTimerRef.current = setTimeout(() => {
      setTravelMs(0);
      setPose(landingPose);
    }, dur + 30);
  }, []);

  const roamPartner = useCallback(
    (stepIdx = 1, instant = false) => {
      if (typeof window === 'undefined') return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      if (npcMode === 'dock' || isModalOrInputActive()) {
        const dockPartner = clampCoord(vw - NPC_BOX.w * 2 - 34, vh - NPC_BOX.h - 18, vw, vh, NPC_BOX);
        moveTo(dockPartner.x, dockPartner.y, 'idle', instant);
        return;
      }

      const found = findNextVisibleWaypoint(getActiveViewName(), stepIdx, vw, vh, NPC_BOX);
      if (found) {
        // Offset sedikit supaya tidak menumpuk dengan karakter utama
        const shifted = clampCoord(found.x - 24, found.y, vw, vh, NPC_BOX);
        moveTo(shifted.x, shifted.y, found.pose, instant);
      }
    },
    [moveTo, npcMode]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const start = clampCoord(window.innerWidth - NPC_BOX.w * 2 - 34, window.innerHeight - NPC_BOX.h - 18, window.innerWidth, window.innerHeight, NPC_BOX);
    posRef.current = start;
    setPos(start);
    const t = setTimeout(() => roamPartner(1, false), 700);
    return () => {
      clearTimeout(t);
      if (walkTimerRef.current) clearTimeout(walkTimerRef.current);
    };
  }, [partnerId, roamPartner]);

  // Patroli mandiri tiap 19 detik + sapaan ringan sesekali
  useEffect(() => {
    let step = 1;
    const interval = setInterval(() => {
      if (document.hidden) return;
      step += 1;
      roamPartner(step, false);
      if (step % 2 === 0 && partner.duoChatter?.length) {
        const line = partner.duoChatter[step % partner.duoChatter.length];
        setChatterText(line);
        setTimeout(() => setChatterText(''), 4200);
      }
    }, 19000);

    const onViewChanged = () => setTimeout(() => roamPartner(1, false), 320);

    // Reaksi Sosial Duo (M4): menghampiri & menyemangati karakter utama saat Masak / Tidur / Kerja / Hobi!
    const onRoutine = (e) => {
      const { kind, actorName, stationPos } = e?.detail || {};
      if (!kind || typeof window === 'undefined') return;
      const isCat = partner.kind === 'cat';
      let msg = '';
      if (kind === 'cook_and_eat') {
        msg = isCat
          ? `Meong! Harum banget masakan ${actorName}, bagi ikan dong~`
          : `Wah harum banget masakannya, ${actorName}! Selamat makan ya!`;
      } else if (kind === 'sleep_in_bed') {
        msg = isCat
          ? `Purrr... ${actorName} tidur, Mochi jagain brankas ya~`
          : `Ssst... selamat istirahat ${actorName}, biar aku yang jaga layar!`;
      } else if (kind === 'work_at_desk') {
        msg = isCat
          ? `Meong~ semangat kerjanya ${actorName}!`
          : `Semangat produktifnya ${actorName}, semoga rezeki makin lancar!`;
      } else if (kind === 'hobby') {
        msg = isCat
          ? `Meong! Asyik banget hobinya~`
          : `Senang lihat ${actorName} jalankan hobi biar pikiran segar!`;
      }

      if (stationPos && npcMode === 'roam') {
        const near = clampCoord(stationPos.x - NPC_BOX.w + 8, stationPos.y - 12, window.innerWidth, window.innerHeight, NPC_BOX);
        moveTo(near.x, near.y, 'idle', false);
      }
      if (msg) {
        setChatterText(msg);
        setIsHopping(true);
        setTimeout(() => setIsHopping(false), 520);
        setTimeout(() => setChatterText(''), 5200);
      }
    };

    window.addEventListener('cashmoney:view-changed', onViewChanged);
    window.addEventListener('cashmoney:npc-routine', onRoutine);
    return () => {
      clearInterval(interval);
      window.removeEventListener('cashmoney:view-changed', onViewChanged);
      window.removeEventListener('cashmoney:npc-routine', onRoutine);
    };
  }, [moveTo, npcMode, partner, roamPartner]);

  // Kedipan mata natural
  useEffect(() => {
    let b1;
    let b2;
    const loop = () => {
      b1 = setTimeout(() => {
        setIsBlinking(true);
        b2 = setTimeout(() => {
          setIsBlinking(false);
          loop();
        }, 135);
      }, 3600 + Math.random() * 2400);
    };
    loop();
    return () => {
      clearTimeout(b1);
      clearTimeout(b2);
    };
  }, []);

  // Cursor tracking mata & kepala
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReduced) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;

    const onMove = (e) => {
      const el = containerRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width * 0.5);
      const dy = e.clientY - (r.top + r.height * 0.38);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(d, 260) / 260;
      tx = (dx / d) * k;
      ty = (dy / d) * k;
    };

    const tick = () => {
      cx += (tx - cx) * 0.15;
      cy += (ty - cy) * 0.15;
      if (leftPupilRef.current) leftPupilRef.current.style.transform = `translate(${(cx * 3).toFixed(2)}px, ${(cy * 2.4).toFixed(2)}px)`;
      if (rightPupilRef.current) rightPupilRef.current.style.transform = `translate(${(cx * 3).toFixed(2)}px, ${(cy * 2.4).toFixed(2)}px)`;
      if (headRef.current) headRef.current.style.transform = `rotate(${(cx * 5.5).toFixed(2)}deg)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  function handlePartnerClick() {
    setIsHopping(true);
    setSparkleTick((n) => n + 1);
    npcSfx.boing();
    setTimeout(() => setIsHopping(false), 540);

    const lines = partner.duoChatter || [partner.greeting];
    const nextIdx = (chatterIdx + 1) % lines.length;
    setChatterIdx(nextIdx);
    setChatterText(lines[nextIdx]);
  }

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const placeBelow = pos.y < 190;
  const alignLeft = pos.x < vw * 0.45;

  return (
    <div
      ref={containerRef}
      data-npc-root="true"
      className="hidden md:block fixed left-0 top-0 z-30 pointer-events-none"
      style={{
        width: `${NPC_BOX.w}px`,
        height: `${NPC_BOX.h}px`,
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
        transition: travelMs > 0 ? `transform ${travelMs}ms cubic-bezier(0.22, 1, 0.36, 1)` : 'none',
        willChange: 'transform',
      }}
    >
      {chatterText && (
        <div
          className={`npc-bubble-in pointer-events-auto absolute w-[225px] p-2.5 space-y-1.5 text-[11px] ${
            placeBelow ? 'top-[calc(100%+6px)]' : 'bottom-[calc(100%+6px)]'
          } ${alignLeft ? 'left-0' : 'right-0'}`}
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            border: 'var(--border-width, 1px) solid var(--border-strong)',
            borderRadius: '12px',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-1">
            <strong className="text-[10.5px]" style={{ color: 'var(--accent-bg)' }}>
              {partner.name}
            </strong>
            <button
              type="button"
              onClick={() => onPromoteToPrimary(partner.id)}
              className="rounded px-1.5 py-0.5 text-[9.5px] font-bold"
              style={{ backgroundColor: 'var(--accent-soft-bg)', color: 'var(--accent-soft-fg)' }}
            >
              Jadikan Utama
            </button>
          </div>
          <p className="leading-snug" style={{ color: 'var(--text-secondary)' }}>
            {chatterText}
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={handlePartnerClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        title={`${partner.name} (Partner Duo) - Klik untuk sapaan`}
        aria-label={`${partner.name} Partner Duo`}
        className="pointer-events-auto flex flex-col items-center focus:outline-none hover:scale-105 transition-transform cursor-pointer"
      >
        <UniversalRigSvg
          characterId={partner.id}
          headRef={headRef}
          leftPupilRef={leftPupilRef}
          rightPupilRef={rightPupilRef}
          emotion="happy"
          pose={pose}
          facing={facing}
          isHovered={isHovered}
          isBlinking={isBlinking}
          isHopping={isHopping}
          sparkleTick={sparkleTick}
        />
        <span
          className="-mt-2.5 px-2 py-0.5 rounded-full text-[9.5px] font-bold shadow"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-secondary)',
            border: '1px solid var(--border-strong)',
          }}
        >
          {partner.name}
        </span>
      </button>
    </div>
  );
}
