'use client';

export default function RiggedCharacterSvg({
  headRef,
  leftPupilRef,
  rightPupilRef,
  mood = 'idle',
  pose = 'idle',
  facing = 'right',
  isHovered = false,
  isBlinking = false,
  isHopping = false,
  sparkleTick = 0,
}) {
  const isWalking = pose === 'walk_left' || pose === 'walk_right';
  const isPerch = pose === 'perch';
  const isClingLeft = pose === 'cling_left';
  const isClingRight = pose === 'cling_right';
  const isClinging = isClingLeft || isClingRight;
  const isPointUp = pose === 'point_up';
  const isDangle = pose === 'dangle';
  const isTug = pose === 'tug';
  const isPanic = pose === 'panic';
  const isRepair = pose === 'repair';
  const isPush = pose === 'push';
  const isDizzy = pose === 'dizzy';

  const showJoyEyes = isHopping && !isDangle && !isPanic && !isDizzy && !isTug;
  const isReminder = mood === 'reminder';

  const bodyAnimClass = isDangle
    ? 'npc-dangle'
    : isPanic
    ? 'npc-panic-shake'
    : isTug
    ? 'npc-tug-strain'
    : isPush
    ? 'npc-push-strain'
    : isHopping
    ? 'npc-hop'
    : isWalking
    ? 'npc-walk-bob'
    : isClinging
    ? 'npc-cling-peek'
    : 'npc-breathe';

  const flipBody =
    pose === 'walk_left' ||
    ((isWalking || isTug || isPush || isRepair || isPanic) && facing === 'left');

  return (
    <div className={`relative select-none ${bodyAnimClass}`}>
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
        viewBox="0 0 120 140"
        className="w-[82px] h-[94px] sm:w-[90px] sm:h-[104px] drop-shadow-lg overflow-visible"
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

        <g style={flipBody ? { transformOrigin: '60px 70px', transform: 'scaleX(-1)' } : undefined}>
          {/* Ground Shadow */}
          {!isDangle && !isPerch && (
            <ellipse cx="60" cy="133" rx="26" ry="4.5" fill="rgba(15, 23, 42, 0.28)" />
          )}

          {/* === LEGS & FEET === */}
          {isPerch ? (
            <g>
              <g className="npc-perch-swing-l">
                <rect x="43" y="114" width="11" height="15" rx="5" fill="#1E293B" stroke="#0F172A" strokeWidth="1.4" />
                <ellipse cx="48.5" cy="129" rx="6.5" ry="3.8" fill="var(--accent-bg, #10B981)" stroke="#0F172A" strokeWidth="1.3" />
              </g>
              <g className="npc-perch-swing-r">
                <rect x="66" y="114" width="11" height="15" rx="5" fill="#1E293B" stroke="#0F172A" strokeWidth="1.4" />
                <ellipse cx="71.5" cy="129" rx="6.5" ry="3.8" fill="var(--accent-bg, #10B981)" stroke="#0F172A" strokeWidth="1.3" />
              </g>
            </g>
          ) : isDangle ? (
            <g>
              <rect x="44" y="116" width="10" height="16" rx="5" fill="#1E293B" transform="rotate(14 49 116)" />
              <rect x="66" y="116" width="10" height="16" rx="5" fill="#1E293B" transform="rotate(-14 71 116)" />
            </g>
          ) : (
            <g>
              <g className={isWalking ? 'npc-leg-l' : ''}>
                <rect x="43" y="116" width="11" height="13" rx="5" fill="#1E293B" stroke="#0F172A" strokeWidth="1.3" />
                <ellipse cx="49" cy="129" rx="7" ry="3.5" fill="#0F172A" />
              </g>
              <g className={isWalking ? 'npc-leg-r' : ''}>
                <rect x="66" y="116" width="11" height="13" rx="5" fill="#1E293B" stroke="#0F172A" strokeWidth="1.3" />
                <ellipse cx="72" cy="129" rx="7" ry="3.5" fill="#0F172A" />
              </g>
            </g>
          )}

          {/* === TORSO & KOKO MODERN === */}
          <g>
            <path
              d="M34 86 C34 74 44 68 60 68 C76 68 86 74 86 86 L89 115 C89 119 85 121 80 121 L40 121 C35 121 31 119 31 115 Z"
              fill="var(--bg-surface, #0F172A)"
              stroke="var(--border-strong, #334155)"
              strokeWidth="2.2"
            />
            <path d="M47 71 L60 88 L73 71 Z" fill="var(--accent-bg, #10B981)" opacity="0.92" />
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

          {/* === LEFT ARM === */}
          {isClingRight ? (
            <g>
              <path d="M35 82 C22 80 12 78 6 76" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="9" strokeLinecap="round" />
              <path d="M35 82 C22 80 12 78 6 76" fill="none" stroke="var(--border-strong, #334155)" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="6" cy="76" r="5.4" fill="#F3C6A5" stroke="#B6805C" strokeWidth="1.3" />
              <circle cx="10" cy="96" r="4.8" fill="#F3C6A5" stroke="#B6805C" strokeWidth="1.2" />
            </g>
          ) : isPanic || isDangle ? (
            <g>
              <path d="M35 81 C23 70 18 58 20 48" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8.5" strokeLinecap="round" />
              <circle cx="20" cy="47" r="5" fill="#F3C6A5" stroke="#B6805C" strokeWidth="1.2" />
            </g>
          ) : isTug || isPush ? (
            <g>
              <path d="M38 83 C56 80 76 80 96 80" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8" strokeLinecap="round" />
              <circle cx="96" cy="80" r="5" fill="#F3C6A5" stroke="#B6805C" strokeWidth="1.2" />
            </g>
          ) : (
            <g>
              <path d="M35 83 C26 87 24 97 30 104" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="9" strokeLinecap="round" />
              <path d="M35 83 C26 87 24 97 30 104" fill="none" stroke="var(--border-strong, #334155)" strokeWidth="1.8" strokeLinecap="round" />
              <g transform="translate(15, 92) rotate(-10)">
                <rect x="0" y="0" width="21" height="24" rx="3.5" fill="var(--accent-bg, #10B981)" stroke="#0F172A" strokeWidth="1.6" />
                <line x1="4.5" y1="2" x2="4.5" y2="22" stroke="#0F172A" strokeWidth="1.2" opacity="0.35" />
                <line x1="8" y1="8" x2="17" y2="8" stroke="var(--accent-fg, #FFFFFF)" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="8" y1="13" x2="15" y2="13" stroke="var(--accent-fg, #FFFFFF)" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
                <circle cx="12.5" cy="18.5" r="2.2" fill="#FDE68A" />
              </g>
              <circle cx="33" cy="105" r="4.8" fill="#F3C6A5" stroke="#B6805C" strokeWidth="1.2" />
            </g>
          )}

          {/* === RIGHT ARM (WRENCH REPAIR / TUG / PUSH / PANIC / CLING / WAVE) === */}
          {isRepair ? (
            <g className="npc-wrench-swing">
              <path d="M84 82 C96 78 104 72 108 64" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8.5" strokeLinecap="round" />
              <circle cx="108" cy="64" r="5" fill="#F3C6A5" stroke="#B6805C" strokeWidth="1.2" />
              {/* Kunci Pas Emas */}
              <g transform="translate(106, 42) rotate(18)">
                <rect x="0" y="6" width="5.5" height="22" rx="2.5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.3" />
                <path
                  d="M-3 7 C-3 0 8.5 0 8.5 7 L6 7 L6 3.5 L-0.5 3.5 L-0.5 7 Z"
                  fill="#FDE68A"
                  stroke="#78350F"
                  strokeWidth="1.3"
                />
              </g>
            </g>
          ) : isTug || isPush ? (
            <g>
              <path d="M84 82 C94 82 104 81 112 78" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="9" strokeLinecap="round" />
              <path d="M84 82 C94 82 104 81 112 78" fill="none" stroke="var(--border-strong, #334155)" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="112" cy="78" r="5.5" fill="#F3C6A5" stroke="#B6805C" strokeWidth="1.3" />
            </g>
          ) : isClingLeft ? (
            <g>
              <path d="M85 82 C98 80 108 78 114 76" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="9" strokeLinecap="round" />
              <path d="M85 82 C98 80 108 78 114 76" fill="none" stroke="var(--border-strong, #334155)" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="114" cy="76" r="5.4" fill="#F3C6A5" stroke="#B6805C" strokeWidth="1.3" />
              <circle cx="110" cy="96" r="4.8" fill="#F3C6A5" stroke="#B6805C" strokeWidth="1.2" />
            </g>
          ) : isPointUp ? (
            <g>
              <path d="M84 82 C94 72 98 56 96 40" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8.5" strokeLinecap="round" />
              <path d="M84 82 C94 72 98 56 96 40" fill="none" stroke="var(--border-strong, #334155)" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="96" cy="39" r="4.8" fill="#F3C6A5" stroke="#B6805C" strokeWidth="1.2" />
              <path d="M96 34 L96 27" stroke="#F3C6A5" strokeWidth="3.2" strokeLinecap="round" />
            </g>
          ) : isPanic || isDangle ? (
            <g>
              <path d="M85 81 C97 70 102 58 100 48" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8.5" strokeLinecap="round" />
              <circle cx="100" cy="47" r="5" fill="#F3C6A5" stroke="#B6805C" strokeWidth="1.2" />
            </g>
          ) : (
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
          )}

          {/* Floating Gold Coin Prop (disembunyikan saat sibuk tarik/perbaiki/dorong) */}
          {!isClingLeft && !isTug && !isPush && !isRepair && !isPanic && (
            <g className="npc-coin-float">
              <circle cx="104" cy="76" r="9.5" fill="url(#npcCoinGrad)" stroke="#78350F" strokeWidth="1.5" />
              <circle cx="104" cy="76" r="6.5" fill="none" stroke="#FEF3C7" strokeWidth="1" strokeDasharray="2 1.5" />
              <text
                x="104"
                y="79.3"
                textAnchor="middle"
                fontSize="8"
                fontWeight="800"
                fill="#78350F"
                fontFamily="var(--font-mono, monospace)"
              >
                Rp
              </text>
            </g>
          )}

          {/* === NECK === */}
          <rect x="54" y="61" width="12" height="10" rx="4" fill="#E6B490" />

          {/* === HEAD GROUP === */}
          <g ref={headRef} style={{ transformOrigin: '60px 60px' }}>
            <circle cx="34" cy="48" r="5" fill="#EAC0A0" stroke="#B6805C" strokeWidth="1.2" />
            <circle cx="86" cy="48" r="5" fill="#EAC0A0" stroke="#B6805C" strokeWidth="1.2" />

            <rect x="36" y="24" width="48" height="43" rx="21" fill="#F5C9A8" stroke="#B6805C" strokeWidth="1.4" />
            <path d="M36 37 C36 28 42 25 46 25 L43 34 Z" fill="#1E293B" />
            <path d="M84 37 C84 28 78 25 74 25 L77 34 Z" fill="#1E293B" />

            {/* Modern Peci / Kopiah */}
            <path
              d="M36 31 C36 16 44 12 60 12 C76 12 84 16 84 31 L84 33 L36 33 Z"
              fill="url(#npcPeciGrad)"
              stroke="#0F172A"
              strokeWidth="1.6"
            />
            <rect x="36.5" y="28.5" width="47" height="4" rx="1.5" fill="var(--accent-bg, #10B981)" />
            <path d="M44 18 Q60 15 76 18" fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.18" strokeLinecap="round" />

            {/* Sweat Drop (saat menarik/mendorong/panik) */}
            {(isTug || isPush || isPanic) && (
              <path
                d="M84 28 C84 28 89 34 89 37 C89 39.5 86.8 41 84 41 C81.2 41 79 39.5 79 37 C79 34 84 28 84 28 Z"
                fill="#38BDF8"
                stroke="#0284C7"
                strokeWidth="1"
                className="npc-sweat"
              />
            )}

            {/* Dizzy Orbit Stars (saat Combo Poke 3x) */}
            {isDizzy && (
              <g className="npc-dizzy-orbit">
                <text x="38" y="10" fontSize="11" fill="#FACC15">★</text>
                <text x="74" y="8" fontSize="10" fill="#F59E0B">✦</text>
                <text x="58" y="2" fontSize="9" fill="#38BDF8">★</text>
              </g>
            )}

            {/* Panic Exclamation Marks */}
            {isPanic && (
              <text x="60" y="6" textAnchor="middle" fontSize="13" fontWeight="900" fill="#F43F5E">
                !!
              </text>
            )}

            <ellipse cx="44" cy="54" rx="4.2" ry="2.2" fill="#F4978E" opacity="0.38" />
            <ellipse cx="76" cy="54" rx="4.2" ry="2.2" fill="#F4978E" opacity="0.38" />

            {/* Eyebrows */}
            <path
              d={
                isPanic || isDangle
                  ? 'M43 35 Q48 32 53 35'
                  : isTug || isPush
                  ? 'M43 38 L53 41'
                  : 'M43 39 Q48 37 53 39'
              }
              fill="none"
              stroke="#1E293B"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d={
                isPanic || isDangle
                  ? 'M67 35 Q72 32 77 35'
                  : isTug || isPush
                  ? 'M67 41 L77 38'
                  : 'M67 39 Q72 37 77 39'
              }
              fill="none"
              stroke="#1E293B"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Eyes */}
            {isDizzy ? (
              <g stroke="#0F172A" strokeWidth="2" fill="none">
                <circle cx="49" cy="47" r="4.8" />
                <circle cx="49" cy="47" r="1.8" />
                <circle cx="71" cy="47" r="4.8" />
                <circle cx="71" cy="47" r="1.8" />
              </g>
            ) : isTug ? (
              <g stroke="#0F172A" strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M44 44 L53 47 L44 50" />
                <path d="M76 44 L67 47 L76 50" />
              </g>
            ) : showJoyEyes ? (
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
                <ellipse cx="49" cy="47" rx={isPanic ? 6.6 : 5.8} ry={isPanic ? 7 : 6.2} fill="#FFFFFF" stroke="#334155" strokeWidth="1.1" />
                <g ref={leftPupilRef}>
                  <circle cx="49" cy="47" r={isPanic ? 2.2 : 3.2} fill="#0F172A" />
                  <circle cx="50.3" cy="45.6" r="1.1" fill="#FFFFFF" />
                </g>

                <ellipse cx="71" cy="47" rx={isPanic ? 6.6 : 5.8} ry={isPanic ? 7 : 6.2} fill="#FFFFFF" stroke="#334155" strokeWidth="1.1" />
                <g ref={rightPupilRef}>
                  <circle cx="71" cy="47" r={isPanic ? 2.2 : 3.2} fill="#0F172A" />
                  <circle cx="72.3" cy="45.6" r="1.1" fill="#FFFFFF" />
                </g>
              </g>
            )}

            {/* Mouth */}
            {isPanic || isDangle ? (
              <ellipse cx="60" cy="58.5" rx="4.2" ry="4.8" fill="#9F1239" stroke="#7C2D12" strokeWidth="1.2" />
            ) : isTug || isPush ? (
              <path d="M53 58 Q60 55 67 58" fill="none" stroke="#7C2D12" strokeWidth="2.3" strokeLinecap="round" />
            ) : isDizzy ? (
              <path d="M53 58 Q56.5 55 60 58 T67 58" fill="none" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
            ) : isHopping ? (
              <path d="M53 56 Q60 64 67 56 Z" fill="#9F1239" stroke="#7C2D12" strokeWidth="1.2" />
            ) : isReminder ? (
              <path d="M55 58 Q60 60.5 65 58" fill="none" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M53 56.5 Q60 62.5 67 56.5" fill="none" stroke="#7C2D12" strokeWidth="2.1" strokeLinecap="round" />
            )}
          </g>

          {/* Reminder Indicator Dot */}
          {isReminder && !isDangle && !isPanic && !isRepair && !isTug && (
            <g>
              <circle cx="94" cy="24" r="9" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
              <text x="94" y="27.5" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1C1304">
                !
              </text>
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
