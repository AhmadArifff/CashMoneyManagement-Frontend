'use client';

import { getCharacterById } from '../characters/characterRegistry';

export default function BedStationSvg({ characterId = 'faruq', stage = 'sleep' }) {
  const character = getCharacterById(characterId);
  const isTuckedIn = stage === 'sleep_1' || stage === 'sleep_2' || stage === 'sleep';
  const skin = character.palette.skin || '#F5C9A8';
  const headwear = character.palette.headwear;

  return (
    <div className="npc-bubble-in pointer-events-none select-none">
      <svg
        viewBox="0 0 156 104"
        className="w-[138px] h-[92px] sm:w-[152px] sm:h-[100px] drop-shadow-xl overflow-visible"
        aria-label={`Ranjang tidur ${character.name}`}
      >
        {/* Bayangan Lantai Ranjang */}
        <ellipse cx="78" cy="97" rx="68" ry="5.5" fill="rgba(15, 23, 42, 0.32)" />

        {/* Meja Nakas & Lampu Tidur Hangat di Sebelah Kiri */}
        <g>
          <rect x="4" y="68" width="18" height="24" rx="2.5" fill="#78350F" stroke="#451A03" strokeWidth="1.3" />
          <line x1="13" y1="58" x2="13" y2="68" stroke="#94A3B8" strokeWidth="2" />
          <polygon points="7,58 19,58 16,48 10,48" fill="#FDE68A" stroke="#B45309" strokeWidth="1.2" />
          {isTuckedIn && <circle cx="13" cy="54" r="14" fill="#FDE68A" opacity="0.22" />}
        </g>

        {/* Sandaran Kepala Ranjang (Headboard) & Kaki Ranjang */}
        <rect x="26" y="38" width="10" height="56" rx="4" fill="#92400E" stroke="#451A03" strokeWidth="1.6" />
        <rect x="138" y="54" width="9" height="40" rx="3.5" fill="#92400E" stroke="#451A03" strokeWidth="1.6" />

        {/* Kasur Empuk (Mattress) */}
        <rect
          x="33"
          y="58"
          width="108"
          height="24"
          rx="6"
          fill="#F8FAFC"
          stroke="#CBD5E1"
          strokeWidth="1.5"
        />

        {/* Bantal Empuk */}
        <rect
          x="38"
          y="49"
          width="26"
          height="14"
          rx="6"
          fill="#FFFFFF"
          stroke="#94A3B8"
          strokeWidth="1.4"
        />

        {/* === LAYER TENGAH: KARAKTER REBAHAN DI ATAS BANTAL === */}
        {isTuckedIn && (
          <g className="npc-breathe">
            {character.kind === 'cat' ? (
              /* Mochi meringkuk tidur di bantal */
              <g>
                <ellipse cx="55" cy="53" rx="13" ry="10" fill={character.palette.furMain} stroke={character.palette.furStroke} strokeWidth="1.5" />
                <polygon points="45,46 43,37 51,43" fill={character.palette.furPatch} stroke={character.palette.furStroke} strokeWidth="1.3" />
                <polygon points="64,46 67,37 59,43" fill={character.palette.furMain} stroke={character.palette.furStroke} strokeWidth="1.3" />
                <path d="M49 53 Q52 55 55 53" fill="none" stroke="#1E293B" strokeWidth="1.7" strokeLinecap="round" />
                <path d="M58 53 Q61 55 64 53" fill="none" stroke="#1E293B" strokeWidth="1.7" strokeLinecap="round" />
              </g>
            ) : (
              /* Karakter Manusia Rebahan di Bantal */
              <g>
                {headwear === 'hijab' && (
                  <circle cx="54" cy="51" r="14" fill="var(--accent-bg, #10B981)" stroke="#0F172A" strokeWidth="1.3" />
                )}
                <circle cx="55" cy="51" r="12" fill={skin} stroke="#B6805C" strokeWidth="1.3" />
                {headwear === 'peci' && (
                  <path d="M43 49 C43 40 50 38 56 39 L53 52 Z" fill="#1E293B" />
                )}
                {headwear === 'glasses' && (
                  <path d="M43 50 C43 40 52 38 60 40 C55 44 49 45 43 50 Z" fill="#0F172A" />
                )}
                {/* Mata Terpejam Damai */}
                <path d="M52 48 Q55 50.5 58 48" fill="none" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M52 55 Q55 57.5 58 55" fill="none" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
                {/* Senyum Tidur */}
                <path d="M61 51 Q63 52.5 61 54.5" fill="none" stroke="#7C2D12" strokeWidth="1.6" strokeLinecap="round" />
              </g>
            )}
          </g>
        )}

        {/* === LAYER DEPAN: SELIMUT MENUTUPI BADAN KARAKTER (WARNA 10 TEMA!) === */}
        <path
          d={
            isTuckedIn
              ? 'M63 49 C78 45 118 47 139 56 L139 81 L63 81 Z'
              : 'M78 55 C95 53 122 54 139 58 L139 81 L78 81 Z'
          }
          fill="var(--accent-bg, #10B981)"
          stroke="var(--border-strong, #0F172A)"
          strokeWidth="1.6"
          className={isTuckedIn ? 'npc-breathe' : ''}
        />
        {/* Lipatan Putih Ujung Selimut */}
        <path
          d={isTuckedIn ? 'M63 49 L71 49 L71 81 L63 81 Z' : 'M78 55 L85 55 L85 81 L78 81 Z'}
          fill="#F1F5F9"
          stroke="#94A3B8"
          strokeWidth="1.1"
        />

        {/* Rangka Kayu Bawah Ranjang */}
        <rect x="30" y="77" width="113" height="8" rx="3" fill="#B45309" stroke="#451A03" strokeWidth="1.5" />

        {/* Balon Tidur z Z z */}
        {isTuckedIn && (
          <g className="npc-coin-float" fill="var(--accent-bg, #38BDF8)" fontWeight="800" fontFamily="var(--font-mono, monospace)">
            <text x="68" y="34" fontSize="10">z</text>
            <text x="78" y="24" fontSize="12.5">Z</text>
            <text x="91" y="14" fontSize="15">z</text>
          </g>
        )}
      </svg>
    </div>
  );
}
