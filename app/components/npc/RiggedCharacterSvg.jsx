'use client';

export default function RiggedCharacterSvg({
  headRef,
  leftPupilRef,
  rightPupilRef,
  mood = 'idle',
  isHovered = false,
  isBlinking = false,
  isHopping = false,
  sparkleTick = 0,
}) {
  const showJoyEyes = isHopping;
  const isReminder = mood === 'reminder';

  return (
    <div className={`relative select-none ${isHopping ? 'npc-hop' : 'npc-breathe'}`}>
      {/* Click Sparkle Particles */}
      {sparkleTick > 0 && (
        <div key={sparkleTick} className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden="true">
          <span
            className="npc-sparkle absolute left-3 top-2 text-xs font-bold"
            style={{ '--sx': '-12px', '--sy': '-14px', color: '#F59E0B' }}
          >
            ✦
          </span>
          <span
            className="npc-sparkle absolute right-2 top-1 text-sm font-bold"
            style={{ '--sx': '14px', '--sy': '-16px', color: 'var(--accent-bg, #10B981)' }}
          >
            ✦
          </span>
          <span
            className="npc-sparkle absolute left-1/2 -top-1 text-[11px] font-bold"
            style={{ '--sx': '2px', '--sy': '-18px', color: '#FBBF24' }}
          >
            ★
          </span>
        </div>
      )}

      <svg
        viewBox="0 0 120 132"
        className="w-[82px] h-[90px] sm:w-[92px] sm:h-[100px] drop-shadow-lg overflow-visible"
        role="img"
        aria-label="Faruq asisten keuangan Muslim interaktif"
      >
        <defs>
          <linearGradient id="npcCoinGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id="npcPeciGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
        </defs>

        {/* Soft Ground Shadow */}
        <ellipse cx="60" cy="124" rx="28" ry="5" fill="rgba(15, 23, 42, 0.28)" />

        {/* === TORSO & KOKO MODERN === */}
        <g>
          {/* Body base */}
          <path
            d="M34 86 C34 74 44 68 60 68 C76 68 86 74 86 86 L89 116 C89 120 85 122 80 122 L40 122 C35 122 31 120 31 116 Z"
            fill="var(--bg-surface, #0F172A)"
            stroke="var(--border-strong, #334155)"
            strokeWidth="2.2"
          />
          {/* Koko inner shirt accent */}
          <path
            d="M47 71 L60 88 L73 71 Z"
            fill="var(--accent-bg, #10B981)"
            opacity="0.92"
          />
          {/* Collar trim & buttons */}
          <path
            d="M48 70 Q60 76 72 70"
            fill="none"
            stroke="var(--accent-fg, #FFFFFF)"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.7"
          />
          <circle cx="60" cy="94" r="1.7" fill="var(--accent-bg, #10B981)" />
          <circle cx="60" cy="103" r="1.7" fill="var(--accent-bg, #10B981)" />
          <circle cx="60" cy="112" r="1.7" fill="var(--accent-bg, #10B981)" />
        </g>

        {/* === LEFT ARM HOLDING CASHBOOK (BUKU KAS) === */}
        <g>
          <path
            d="M35 83 C26 87 24 97 30 104"
            fill="none"
            stroke="var(--bg-surface, #0F172A)"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M35 83 C26 87 24 97 30 104"
            fill="none"
            stroke="var(--border-strong, #334155)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Buku Kas */}
          <g transform="translate(15, 92) rotate(-10)">
            <rect
              x="0"
              y="0"
              width="21"
              height="24"
              rx="3.5"
              fill="var(--accent-bg, #10B981)"
              stroke="#0F172A"
              strokeWidth="1.6"
            />
            <line x1="4.5" y1="2" x2="4.5" y2="22" stroke="#0F172A" strokeWidth="1.2" opacity="0.35" />
            <line x1="8" y1="8" x2="17" y2="8" stroke="var(--accent-fg, #FFFFFF)" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="8" y1="13" x2="15" y2="13" stroke="var(--accent-fg, #FFFFFF)" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
            <circle cx="12.5" cy="18.5" r="2.2" fill="#FDE68A" />
          </g>
          {/* Left hand */}
          <circle cx="33" cy="105" r="4.8" fill="#F3C6A5" stroke="#B6805C" strokeWidth="1.2" />
        </g>

        {/* === RIGHT ARM (RIGGED WAVE ON HOVER/CLICK) === */}
        <g className={isHovered || isHopping ? 'npc-arm-wave' : ''}>
          <path
            d={isHovered || isHopping ? 'M84 82 C94 76 100 68 98 58' : 'M84 83 C93 88 95 97 90 104'}
            fill="none"
            stroke="var(--bg-surface, #0F172A)"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d={isHovered || isHopping ? 'M84 82 C94 76 100 68 98 58' : 'M84 83 C93 88 95 97 90 104'}
            fill="none"
            stroke="var(--border-strong, #334155)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle
            cx={isHovered || isHopping ? 98 : 89}
            cy={isHovered || isHopping ? 57 : 104}
            r="5"
            fill="#F3C6A5"
            stroke="#B6805C"
            strokeWidth="1.2"
          />
        </g>

        {/* === FLOATING GOLD COIN PROP === */}
        <g className="npc-coin-float">
          <circle cx="103" cy="76" r="10" fill="url(#npcCoinGrad)" stroke="#78350F" strokeWidth="1.5" />
          <circle cx="103" cy="76" r="7" fill="none" stroke="#FEF3C7" strokeWidth="1" strokeDasharray="2 1.5" />
          <text
            x="103"
            y="79.5"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="800"
            fill="#78350F"
            fontFamily="var(--font-mono, monospace)"
          >
            Rp
          </text>
        </g>

        {/* === NECK === */}
        <rect x="54" y="61" width="12" height="10" rx="4" fill="#E6B490" />

        {/* === HEAD GROUP (RIGGED CURSOR TILT) === */}
        <g ref={headRef} style={{ transformOrigin: '60px 60px' }}>
          {/* Ears */}
          <circle cx="34" cy="48" r="5" fill="#EAC0A0" stroke="#B6805C" strokeWidth="1.2" />
          <circle cx="86" cy="48" r="5" fill="#EAC0A0" stroke="#B6805C" strokeWidth="1.2" />

          {/* Face */}
          <rect
            x="36"
            y="24"
            width="48"
            height="43"
            rx="21"
            fill="#F5C9A8"
            stroke="#B6805C"
            strokeWidth="1.4"
          />

          {/* Hair side tufts */}
          <path
            d="M36 37 C36 28 42 25 46 25 L43 34 Z"
            fill="#1E293B"
          />
          <path
            d="M84 37 C84 28 78 25 74 25 L77 34 Z"
            fill="#1E293B"
          />

          {/* Modern Peci / Kopiah with Theme Accent Trim */}
          <path
            d="M36 31 C36 16 44 12 60 12 C76 12 84 16 84 31 L84 33 L36 33 Z"
            fill="url(#npcPeciGrad)"
            stroke="#0F172A"
            strokeWidth="1.6"
          />
          {/* Accent ribbon on peci */}
          <rect x="36.5" y="28.5" width="47" height="4" rx="1.5" fill="var(--accent-bg, #10B981)" />
          {/* Subtle peci highlight */}
          <path d="M44 18 Q60 15 76 18" fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.18" strokeLinecap="round" />

          {/* Cheek Blush */}
          <ellipse cx="44" cy="54" rx="4.2" ry="2.2" fill="#F4978E" opacity="0.38" />
          <ellipse cx="76" cy="54" rx="4.2" ry="2.2" fill="#F4978E" opacity="0.38" />

          {/* Eyebrows */}
          <path
            d={isReminder ? 'M43 39 Q48 36 53 38.5' : 'M43 39 Q48 37 53 39'}
            fill="none"
            stroke="#1E293B"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d={isReminder ? 'M67 38.5 Q72 36 77 39' : 'M67 39 Q72 37 77 39'}
            fill="none"
            stroke="#1E293B"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* === EYES (REAL-TIME CURSOR TRACKING) === */}
          {showJoyEyes ? (
            <g>
              <path d="M44 47 Q49 42 54 47" fill="none" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M66 47 Q71 42 76 47" fill="none" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          ) : (
            <g
              style={{
                transformOrigin: '60px 47px',
                transform: isBlinking ? 'scaleY(0.1)' : 'scaleY(1)',
                transition: 'transform 90ms ease',
              }}
            >
              {/* Left Eye Socket */}
              <ellipse cx="49" cy="47" rx="5.8" ry="6.2" fill="#FFFFFF" stroke="#334155" strokeWidth="1.1" />
              <g ref={leftPupilRef}>
                <circle cx="49" cy="47" r="3.2" fill="#0F172A" />
                <circle cx="50.3" cy="45.6" r="1.15" fill="#FFFFFF" />
              </g>

              {/* Right Eye Socket */}
              <ellipse cx="71" cy="47" rx="5.8" ry="6.2" fill="#FFFFFF" stroke="#334155" strokeWidth="1.1" />
              <g ref={rightPupilRef}>
                <circle cx="71" cy="47" r="3.2" fill="#0F172A" />
                <circle cx="72.3" cy="45.6" r="1.15" fill="#FFFFFF" />
              </g>
            </g>
          )}

          {/* Friendly Mouth */}
          {isHopping ? (
            <path d="M53 56 Q60 64 67 56 Z" fill="#9F1239" stroke="#7C2D12" strokeWidth="1.2" />
          ) : isReminder ? (
            <path d="M55 58 Q60 60.5 65 58" fill="none" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <path d="M53 56.5 Q60 62.5 67 56.5" fill="none" stroke="#7C2D12" strokeWidth="2.1" strokeLinecap="round" />
          )}
        </g>

        {/* Reminder Indicator Dot on top-right when alert active */}
        {isReminder && (
          <g>
            <circle cx="94" cy="24" r="9" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
            <text x="94" y="27.5" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1C1304">
              !
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
