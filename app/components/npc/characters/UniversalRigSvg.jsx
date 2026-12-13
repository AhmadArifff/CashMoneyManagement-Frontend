'use client';

import { getCharacterById } from './characterRegistry';

function CatCharacterSvg({
  character,
  headRef,
  leftPupilRef,
  rightPupilRef,
  emotion,
  pose,
  isHovered,
  isBlinking,
  isHopping,
}) {
  const isWalking = pose === 'walk_left' || pose === 'walk_right';
  const isPerch = pose === 'perch';
  const isDangle = pose === 'dangle';
  const isPanic = emotion === 'panic' || pose === 'panic';
  const isDizzy = emotion === 'dizzy' || pose === 'dizzy';
  const isSleepy = emotion === 'sleepy';
  const isHungry = emotion === 'hungry';
  const isExcited = emotion === 'excited' || isHopping;

  return (
    <g>
      {!isDangle && !isPerch && <ellipse cx="60" cy="131" rx="24" ry="4.2" fill="rgba(15, 23, 42, 0.25)" />}

      {/* Ekor Kucing Bergoyang */}
      <path
        d="M82 108 C98 106 104 92 97 82"
        fill="none"
        stroke={character.palette.furPatch}
        strokeWidth="7"
        strokeLinecap="round"
        className="npc-arm-wave"
      />

      {/* Kaki Kucing */}
      <g className={isWalking ? 'npc-leg-l' : isPerch ? 'npc-perch-swing-l' : ''}>
        <ellipse cx="47" cy="123" rx="6.5" ry="5.5" fill={character.palette.furMain} stroke={character.palette.furStroke} strokeWidth="1.4" />
      </g>
      <g className={isWalking ? 'npc-leg-r' : isPerch ? 'npc-perch-swing-r' : ''}>
        <ellipse cx="73" cy="123" rx="6.5" ry="5.5" fill={character.palette.furMain} stroke={character.palette.furStroke} strokeWidth="1.4" />
      </g>

      {/* Badan Gembul Mochi */}
      <ellipse
        cx="60"
        cy="101"
        rx="24"
        ry="21"
        fill={character.palette.furMain}
        stroke={character.palette.furStroke}
        strokeWidth="1.8"
      />
      <ellipse cx="60" cy="104" rx="14" ry="13" fill="#FFFFFF" opacity="0.85" />

      {/* Kalung Aksen Tema + Lonceng Koin Rp */}
      <path d="M41 86 Q60 93 79 86" fill="none" stroke="var(--accent-bg, #10B981)" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="60" cy="92" r="6" fill="url(#npcCoinGrad)" stroke="#78350F" strokeWidth="1.2" />
      <text x="60" y="94.5" textAnchor="middle" fontSize="6" fontWeight="800" fill="#78350F">
        Rp
      </text>

      {/* Tangan/Cakar Depan */}
      <ellipse
        cx="38"
        cy={isHovered || isHopping ? 86 : 98}
        rx="5.5"
        ry="5"
        fill={character.palette.furMain}
        stroke={character.palette.furStroke}
        strokeWidth="1.4"
      />
      <ellipse
        cx={isHovered || isHopping ? 87 : 82}
        cy={isHovered || isHopping ? 82 : 98}
        rx="5.5"
        ry="5"
        fill={character.palette.furPatch}
        stroke={character.palette.furStroke}
        strokeWidth="1.4"
        className={isHovered || isHopping ? 'npc-arm-wave' : ''}
      />

      {/* Kepala Kucing (Rigged Cursor Tracking) */}
      <g ref={headRef} style={{ transformOrigin: '60px 64px' }}>
        {/* Telinga Segitiga */}
        <polygon points="37,45 33,22 51,35" fill={character.palette.furPatch} stroke={character.palette.furStroke} strokeWidth="1.6" />
        <polygon points="39,42 36,27 48,36" fill="#FDA4AF" opacity="0.65" />
        <polygon points="83,45 87,22 69,35" fill={character.palette.furMain} stroke={character.palette.furStroke} strokeWidth="1.6" />
        <polygon points="81,42 84,27 72,36" fill="#FDA4AF" opacity="0.65" />

        {/* Wajah Kucing */}
        <ellipse cx="60" cy="57" rx="25" ry="22" fill={character.palette.furMain} stroke={character.palette.furStroke} strokeWidth="1.7" />
        <path d="M44 37 Q60 46 74 37 C70 35 50 35 44 37 Z" fill={character.palette.furPatch} opacity="0.85" />

        {/* Kumis Kucing */}
        <g stroke={character.palette.furStroke} strokeWidth="1.2" strokeLinecap="round" opacity="0.7">
          <line x1="30" y1="56" x2="40" y2="58" />
          <line x1="29" y1="62" x2="40" y2="62" />
          <line x1="80" y1="58" x2="90" y2="56" />
          <line x1="80" y1="62" x2="91" y2="62" />
        </g>

        {/* Pipi Merona */}
        <ellipse cx="43" cy="63" rx="4" ry="2.2" fill="#FB7185" opacity="0.35" />
        <ellipse cx="77" cy="63" rx="4" ry="2.2" fill="#FB7185" opacity="0.35" />

        {/* Mata Kucing */}
        {isDizzy ? (
          <g stroke="#0F172A" strokeWidth="2" fill="none">
            <circle cx="49" cy="55" r="4.5" />
            <circle cx="71" cy="55" r="4.5" />
          </g>
        ) : isExcited && isHopping ? (
          <g>
            <path d="M44 56 Q49 50 54 56" fill="none" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M66 56 Q71 50 76 56" fill="none" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        ) : (
          <g
            style={{
              transformOrigin: '60px 55px',
              transform: isBlinking ? 'scaleY(0.1)' : isSleepy ? 'scaleY(0.48)' : 'scaleY(1)',
              transition: 'transform 90ms ease',
            }}
          >
            <ellipse cx="49" cy="55" rx="5.8" ry="6.2" fill="#FFFFFF" stroke="#334155" strokeWidth="1.1" />
            <g ref={leftPupilRef}>
              <circle cx="49" cy="55" r={isPanic ? 2.2 : 3.4} fill="#0F172A" />
              <circle cx="50.4" cy="53.5" r="1.2" fill="#FFFFFF" />
            </g>

            <ellipse cx="71" cy="55" rx="5.8" ry="6.2" fill="#FFFFFF" stroke="#334155" strokeWidth="1.1" />
            <g ref={rightPupilRef}>
              <circle cx="71" cy="55" r={isPanic ? 2.2 : 3.4} fill="#0F172A" />
              <circle cx="72.4" cy="53.5" r="1.2" fill="#FFFFFF" />
            </g>
          </g>
        )}

        {/* Hidung & Mulut Kucing ":3" */}
        <polygon points="58,61 62,61 60,64" fill="#F43F5E" />
        {isPanic ? (
          <ellipse cx="60" cy="68" rx="3.5" ry="4" fill="#9F1239" />
        ) : (
          <path d="M54 66 Q57 69.5 60 66 Q63 69.5 66 66" fill="none" stroke="#7C2D12" strokeWidth="1.8" strokeLinecap="round" />
        )}

        {isHungry && (
          <text x="92" y="34" fontSize="13">
            🐟
          </text>
        )}
        {isSleepy && (
          <text x="90" y="32" fontSize="11" fontWeight="800" fill="var(--accent-bg, #10B981)">
            zZ
          </text>
        )}
      </g>
    </g>
  );
}

export default function UniversalRigSvg({
  characterId = 'faruq',
  headRef,
  leftPupilRef,
  rightPupilRef,
  mood = 'idle',
  emotion = 'happy',
  pose = 'idle',
  facing = 'right',
  isHovered = false,
  isBlinking = false,
  isHopping = false,
  sparkleTick = 0,
}) {
  const character = getCharacterById(characterId);

  const isWalking = pose === 'walk_left' || pose === 'walk_right';
  const isPerch = pose === 'perch';
  const isClingLeft = pose === 'cling_left';
  const isClingRight = pose === 'cling_right';
  const isClinging = isClingLeft || isClingRight;
  const isPointUp = pose === 'point_up';
  const isDangle = pose === 'dangle';
  const isTug = pose === 'tug';
  const isPanic = pose === 'panic' || emotion === 'panic';
  const isRepair = pose === 'repair';
  const isPush = pose === 'push';
  const isDizzy = pose === 'dizzy' || emotion === 'dizzy';
  const isCookPrep = pose === 'cook_prep';
  const isCookStir = pose === 'cook_stir';
  const isEatBite = pose === 'eat_bite';
  const isWorkType = pose === 'work_type';
  const isHobbyWater = pose === 'hobby_water';
  const isHobbyBook = pose === 'hobby_book';
  const isHobbyLift = pose === 'hobby_lift';

  const isSleepy = emotion === 'sleepy';
  const isHungry = emotion === 'hungry';
  const isFocused = emotion === 'focused';
  const isExcited = emotion === 'excited';
  const isCalm = emotion === 'calm';
  const isReminder = mood === 'reminder';

  const showJoyEyes = (isHopping || isExcited) && !isDangle && !isPanic && !isDizzy && !isTug && !isSleepy;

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
    ((isWalking || isTug || isPush || isRepair || isPanic || isCookPrep || isCookStir || isEatBite || isWorkType || isHobbyWater || isHobbyBook || isHobbyLift) && facing === 'left');

  const skin = character.palette.skin || '#F5C9A8';
  const skinStroke = character.palette.skinStroke || '#B6805C';
  const headwear = character.palette.headwear;

  return (
    <div className={`relative select-none ${bodyAnimClass}`}>
      {sparkleTick > 0 && (
        <div key={sparkleTick} className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden="true">
          <span className="npc-sparkle absolute left-3 top-2 text-xs font-bold" style={{ '--sx': '-12px', '--sy': '-14px', color: '#F59E0B' }}>
            ✦
          </span>
          <span className="npc-sparkle absolute right-2 top-1 text-sm font-bold" style={{ '--sx': '14px', '--sy': '-16px', color: 'var(--accent-bg, #10B981)' }}>
            ✦
          </span>
          <span className="npc-sparkle absolute left-1/2 -top-1 text-[11px] font-bold" style={{ '--sx': '2px', '--sy': '-18px', color: '#FBBF24' }}>
            ★
          </span>
        </div>
      )}

      <svg
        viewBox="0 0 120 140"
        className="w-[82px] h-[94px] sm:w-[90px] sm:h-[104px] drop-shadow-lg overflow-visible"
        role="img"
        aria-label={`${character.name} - ${character.role}`}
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
          {character.kind === 'cat' ? (
            <CatCharacterSvg
              character={character}
              headRef={headRef}
              leftPupilRef={leftPupilRef}
              rightPupilRef={rightPupilRef}
              emotion={emotion}
              pose={pose}
              isHovered={isHovered}
              isBlinking={isBlinking}
              isHopping={isHopping}
            />
          ) : (
            <>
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

              {/* === TORSO & OUTFIT PER CHARACTER === */}
              <g>
                <path
                  d="M34 86 C34 74 44 68 60 68 C76 68 86 74 86 86 L89 115 C89 119 85 121 80 121 L40 121 C35 121 31 119 31 115 Z"
                  fill="var(--bg-surface, #0F172A)"
                  stroke="var(--border-strong, #334155)"
                  strokeWidth="2.2"
                />
                {headwear === 'hijab' ? (
                  /* Alya: Hijab drape menutup dada + pin bros emas */
                  <g>
                    <path
                      d="M38 69 C42 91 78 91 82 69 L76 66 L44 66 Z"
                      fill="var(--accent-bg, #10B981)"
                      stroke="var(--border-strong, #334155)"
                      strokeWidth="1.3"
                    />
                    <circle cx="60" cy="79" r="2.8" fill="#FDE68A" stroke="#92400E" strokeWidth="1" />
                  </g>
                ) : headwear === 'glasses' ? (
                  /* Raka: Hoodie modern bertali */
                  <g>
                    <path d="M44 70 Q60 82 76 70" fill="var(--accent-bg, #10B981)" opacity="0.9" />
                    <line x1="55" y1="75" x2="55" y2="90" stroke="var(--text-primary, #FFF)" strokeWidth="1.6" strokeLinecap="round" />
                    <line x1="65" y1="75" x2="65" y2="90" stroke="var(--text-primary, #FFF)" strokeWidth="1.6" strokeLinecap="round" />
                    <rect x="45" y="98" width="30" height="14" rx="5" fill="var(--bg-elevated, #1E293B)" stroke="var(--border-color, #334155)" strokeWidth="1" />
                  </g>
                ) : (
                  /* Faruq: Baju koko modern */
                  <g>
                    <path d="M47 71 L60 88 L73 71 Z" fill="var(--accent-bg, #10B981)" opacity="0.92" />
                    <path d="M48 70 Q60 76 72 70" fill="none" stroke="var(--accent-fg, #FFFFFF)" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
                    <circle cx="60" cy="94" r="1.7" fill="var(--accent-bg, #10B981)" />
                    <circle cx="60" cy="103" r="1.7" fill="var(--accent-bg, #10B981)" />
                    <circle cx="60" cy="112" r="1.7" fill="var(--accent-bg, #10B981)" />
                  </g>
                )}
              </g>

              {/* === LEFT ARM & CHARACTER PROP === */}
              {isClingRight ? (
                <g>
                  <path d="M35 82 C22 80 12 78 6 76" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="9" strokeLinecap="round" />
                  <path d="M35 82 C22 80 12 78 6 76" fill="none" stroke="var(--border-strong, #334155)" strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="6" cy="76" r="5.4" fill={skin} stroke={skinStroke} strokeWidth="1.3" />
                  <circle cx="10" cy="96" r="4.8" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                </g>
              ) : isPanic || isDangle ? (
                <g>
                  <path d="M35 81 C23 70 18 58 20 48" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8.5" strokeLinecap="round" />
                  <circle cx="20" cy="47" r="5" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                </g>
              ) : isTug || isPush ? (
                <g>
                  <path d="M38 83 C56 80 76 80 96 80" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8" strokeLinecap="round" />
                  <circle cx="96" cy="80" r="5" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                </g>
              ) : (
                <g>
                  <path d="M35 83 C26 87 24 97 30 104" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="9" strokeLinecap="round" />
                  <path d="M35 83 C26 87 24 97 30 104" fill="none" stroke="var(--border-strong, #334155)" strokeWidth="1.8" strokeLinecap="round" />
                  {/* Prop Khas Karakter */}
                  {character.palette.prop === 'clipboard' ? (
                    <g transform="translate(14, 90) rotate(-8)">
                      <rect x="0" y="2" width="21" height="25" rx="3" fill="#F8FAFC" stroke="#334155" strokeWidth="1.6" />
                      <rect x="6" y="0" width="9" height="4" rx="1.5" fill="var(--accent-bg, #10B981)" />
                      <line x1="4" y1="10" x2="16" y2="10" stroke="#0F766E" strokeWidth="1.6" strokeLinecap="round" />
                      <line x1="4" y1="15" x2="14" y2="15" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round" />
                      <path d="M5 21 L8 23.5 L15 18" fill="none" stroke="#10B981" strokeWidth="1.8" strokeLinecap="round" />
                    </g>
                  ) : character.palette.prop === 'tablet' ? (
                    <g transform="translate(13, 91) rotate(-10)">
                      <rect x="0" y="0" width="23" height="24" rx="3.5" fill="#0F172A" stroke="#475569" strokeWidth="1.6" />
                      <polyline points="4,17 9,12 13,15 19,7" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  ) : (
                    <g transform="translate(15, 92) rotate(-10)">
                      <rect x="0" y="0" width="21" height="24" rx="3.5" fill="var(--accent-bg, #10B981)" stroke="#0F172A" strokeWidth="1.6" />
                      <line x1="4.5" y1="2" x2="4.5" y2="22" stroke="#0F172A" strokeWidth="1.2" opacity="0.35" />
                      <line x1="8" y1="8" x2="17" y2="8" stroke="var(--accent-fg, #FFFFFF)" strokeWidth="1.6" strokeLinecap="round" />
                      <line x1="8" y1="13" x2="15" y2="13" stroke="var(--accent-fg, #FFFFFF)" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
                      <circle cx="12.5" cy="18.5" r="2.2" fill="#FDE68A" />
                    </g>
                  )}
                  <circle cx="33" cy="105" r="4.8" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                </g>
              )}

              {/* === RIGHT ARM === */}
              {isWorkType ? (
                /* Mengetik cepat di keyboard laptop */
                <g className="npc-walk-bob">
                  <path d="M84 82 C95 83 102 82 108 79" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8.5" strokeLinecap="round" />
                  <circle cx="108" cy="79" r="4.8" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                </g>
              ) : isHobbyWater ? (
                /* Memegang gembor penyiram tanaman tabungan */
                <g className="npc-wrench-swing">
                  <path d="M84 82 C96 79 103 74 107 69" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8.5" strokeLinecap="round" />
                  <circle cx="107" cy="69" r="4.8" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                  <g transform="translate(105, 58) rotate(16)">
                    <rect x="0" y="0" width="12" height="10" rx="2.5" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.2" />
                    <line x1="12" y1="3" x2="18" y2="-2" stroke="#0369A1" strokeWidth="2.2" strokeLinecap="round" />
                  </g>
                </g>
              ) : isHobbyBook ? (
                /* Memegang buku jurnal syukur terbuka */
                <g className="npc-breathe">
                  <path d="M84 82 C94 82 98 76 95 70" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8.5" strokeLinecap="round" />
                  <g transform="translate(82, 64) rotate(-8)">
                    <rect x="0" y="0" width="18" height="14" rx="2" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.3" />
                    <line x1="9" y1="1" x2="9" y2="13" stroke="#B45309" strokeWidth="1" />
                  </g>
                  <circle cx="96" cy="72" r="4.5" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                </g>
              ) : isHobbyLift ? (
                /* Mengangkat dumbel olahraga mini */
                <g className="npc-arm-wave">
                  <path d="M84 82 C96 74 101 62 98 50" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8.5" strokeLinecap="round" />
                  <circle cx="98" cy="50" r="4.8" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                  <line x1="90" y1="48" x2="106" y2="48" stroke="#94A3B8" strokeWidth="2.8" />
                  <rect x="88" y="43.5" width="4" height="9" rx="1.5" fill="#0F172A" />
                  <rect x="104" y="43.5" width="4" height="9" rx="1.5" fill="#0F172A" />
                </g>
              ) : isCookPrep ? (
                /* Memotong bahan dengan pisau dapur mini */
                <g className="npc-wrench-swing">
                  <path d="M84 82 C95 80 104 76 108 70" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8.5" strokeLinecap="round" />
                  <circle cx="108" cy="70" r="5" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                  <g transform="translate(107, 56) rotate(28)">
                    <rect x="0" y="10" width="4.5" height="9" rx="1.5" fill="#78350F" />
                    <path d="M-1 10 L5 10 L4 -5 C1 -3 -1 3 -1 10 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="1.1" />
                  </g>
                </g>
              ) : isCookStir ? (
                /* Mengaduk masakan dengan spatula kayu */
                <g className="npc-wrench-swing">
                  <path d="M84 82 C95 79 104 74 109 68" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8.5" strokeLinecap="round" />
                  <circle cx="109" cy="68" r="5" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                  <g transform="translate(108, 46) rotate(22)">
                    <rect x="1" y="8" width="3.5" height="20" rx="1.5" fill="#B45309" stroke="#451A03" strokeWidth="1" />
                    <rect x="-1.5" y="0" width="8.5" height="9" rx="2" fill="#D97706" stroke="#451A03" strokeWidth="1.1" />
                  </g>
                </g>
              ) : isEatBite ? (
                /* Menyuap makanan ke mulut pakai sendok */
                <g className="npc-arm-wave">
                  <path d="M84 82 C94 74 90 62 76 58" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8.5" strokeLinecap="round" />
                  <circle cx="76" cy="58" r="4.8" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                  <line x1="76" y1="58" x2="65" y2="57" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
                  <ellipse cx="64" cy="57" rx="3.5" ry="2.2" fill="#F59E0B" stroke="#94A3B8" strokeWidth="0.9" />
                </g>
              ) : isRepair ? (
                <g className="npc-wrench-swing">
                  <path d="M84 82 C96 78 104 72 108 64" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8.5" strokeLinecap="round" />
                  <circle cx="108" cy="64" r="5" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                  <g transform="translate(106, 42) rotate(18)">
                    <rect x="0" y="6" width="5.5" height="22" rx="2.5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.3" />
                    <path d="M-3 7 C-3 0 8.5 0 8.5 7 L6 7 L6 3.5 L-0.5 3.5 L-0.5 7 Z" fill="#FDE68A" stroke="#78350F" strokeWidth="1.3" />
                  </g>
                </g>
              ) : isTug || isPush ? (
                <g>
                  <path d="M84 82 C94 82 104 81 112 78" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="9" strokeLinecap="round" />
                  <path d="M84 82 C94 82 104 81 112 78" fill="none" stroke="var(--border-strong, #334155)" strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="112" cy="78" r="5.5" fill={skin} stroke={skinStroke} strokeWidth="1.3" />
                </g>
              ) : isClingLeft ? (
                <g>
                  <path d="M85 82 C98 80 108 78 114 76" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="9" strokeLinecap="round" />
                  <path d="M85 82 C98 80 108 78 114 76" fill="none" stroke="var(--border-strong, #334155)" strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="114" cy="76" r="5.4" fill={skin} stroke={skinStroke} strokeWidth="1.3" />
                  <circle cx="110" cy="96" r="4.8" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                </g>
              ) : isPointUp ? (
                <g>
                  <path d="M84 82 C94 72 98 56 96 40" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8.5" strokeLinecap="round" />
                  <path d="M84 82 C94 72 98 56 96 40" fill="none" stroke="var(--border-strong, #334155)" strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="96" cy="39" r="4.8" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                  <path d="M96 34 L96 27" stroke={skin} strokeWidth="3.2" strokeLinecap="round" />
                </g>
              ) : isPanic || isDangle ? (
                <g>
                  <path d="M85 81 C97 70 102 58 100 48" fill="none" stroke="var(--bg-surface, #0F172A)" strokeWidth="8.5" strokeLinecap="round" />
                  <circle cx="100" cy="47" r="5" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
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
                    fill={skin}
                    stroke={skinStroke}
                    strokeWidth="1.2"
                  />
                </g>
              )}

              {/* Floating Gold Coin */}
              {!isClingLeft && !isTug && !isPush && !isRepair && !isPanic && !isCookPrep && !isCookStir && !isEatBite && !isWorkType && !isHobbyWater && !isHobbyBook && !isHobbyLift && (
                <g className="npc-coin-float">
                  <circle cx="104" cy="76" r="9.5" fill="url(#npcCoinGrad)" stroke="#78350F" strokeWidth="1.5" />
                  <circle cx="104" cy="76" r="6.5" fill="none" stroke="#FEF3C7" strokeWidth="1" strokeDasharray="2 1.5" />
                  <text x="104" y="79.3" textAnchor="middle" fontSize="8" fontWeight="800" fill="#78350F" fontFamily="var(--font-mono, monospace)">
                    Rp
                  </text>
                </g>
              )}

              {/* === NECK === */}
              <rect x="54" y="61" width="12" height="10" rx="4" fill={skin} />

              {/* === HEAD & HEADWEAR PER CHARACTER === */}
              <g ref={headRef} style={{ transformOrigin: '60px 60px' }}>
                {headwear === 'hijab' && (
                  /* Siluet kerudung luar Alya membingkai wajah */
                  <path
                    d="M31 48 C31 20 43 13 60 13 C77 13 89 20 89 48 C89 63 83 71 75 72 L45 72 C37 71 31 63 31 48 Z"
                    fill="var(--accent-bg, #10B981)"
                    stroke="var(--border-strong, #0F172A)"
                    strokeWidth="1.6"
                  />
                )}

                {headwear !== 'hijab' && (
                  <>
                    <circle cx="34" cy="48" r="5" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                    <circle cx="86" cy="48" r="5" fill={skin} stroke={skinStroke} strokeWidth="1.2" />
                  </>
                )}

                {/* Wajah */}
                <rect x="36" y="24" width="48" height="43" rx="21" fill={skin} stroke={skinStroke} strokeWidth="1.4" />

                {headwear === 'peci' && (
                  <>
                    <path d="M36 37 C36 28 42 25 46 25 L43 34 Z" fill="#1E293B" />
                    <path d="M84 37 C84 28 78 25 74 25 L77 34 Z" fill="#1E293B" />
                    <path
                      d="M36 31 C36 16 44 12 60 12 C76 12 84 16 84 31 L84 33 L36 33 Z"
                      fill="url(#npcPeciGrad)"
                      stroke="#0F172A"
                      strokeWidth="1.6"
                    />
                    <rect x="36.5" y="28.5" width="47" height="4" rx="1.5" fill="var(--accent-bg, #10B981)" />
                  </>
                )}

                {headwear === 'hijab' && (
                  /* Ciput & lipatan atas hijab Alya */
                  <path
                    d="M36 35 C40 22 50 19 60 19 C70 19 80 22 84 35 C76 28 44 28 36 35 Z"
                    fill="var(--accent-bg, #10B981)"
                  />
                )}

                {headwear === 'glasses' && (
                  /* Rambut modern Raka */
                  <path
                    d="M34 36 C33 20 44 13 61 13 C75 13 86 20 86 36 C80 27 71 26 60 27 C49 26 40 28 34 36 Z"
                    fill="#0F172A"
                  />
                )}

                {/* Tetes Keringat */}
                {(isTug || isPush || isPanic) && (
                  <path
                    d="M84 28 C84 28 89 34 89 37 C89 39.5 86.8 41 84 41 C81.2 41 79 39.5 79 37 C79 34 84 28 84 28 Z"
                    fill="#38BDF8"
                    stroke="#0284C7"
                    strokeWidth="1"
                    className="npc-sweat"
                  />
                )}

                {/* Bintang Pusing */}
                {isDizzy && (
                  <g className="npc-dizzy-orbit">
                    <text x="38" y="10" fontSize="11" fill="#FACC15">★</text>
                    <text x="74" y="8" fontSize="10" fill="#F59E0B">✦</text>
                    <text x="58" y="2" fontSize="9" fill="#38BDF8">★</text>
                  </g>
                )}

                {/* Indikator Emosi Lapar / Mengantuk / Panik */}
                {isPanic && (
                  <text x="60" y="6" textAnchor="middle" fontSize="13" fontWeight="900" fill="#F43F5E">
                    !!
                  </text>
                )}
                {isHungry && !isPanic && !isDizzy && (
                  <g>
                    <circle cx="95" cy="24" r="10" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.4" />
                    <text x="95" y="28" textAnchor="middle" fontSize="11">🍜</text>
                  </g>
                )}
                {isSleepy && !isPanic && !isDizzy && (
                  <text x="90" y="24" fontSize="11" fontWeight="800" fill="var(--accent-bg, #10B981)">
                    zZz
                  </text>
                )}

                {/* Pipi Merona */}
                <ellipse cx="44" cy="54" rx="4.2" ry="2.2" fill="#F4978E" opacity={isExcited || isCalm ? '0.52' : '0.35'} />
                <ellipse cx="76" cy="54" rx="4.2" ry="2.2" fill="#F4978E" opacity={isExcited || isCalm ? '0.52' : '0.35'} />

                {/* Alis (8 Emosi) */}
                <path
                  d={
                    isPanic || isDangle
                      ? 'M43 35 Q48 32 53 35'
                      : isTug || isPush || isFocused
                      ? 'M43 38 L53 40.5'
                      : isSleepy
                      ? 'M43 40 Q48 41 53 39.5'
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
                      : isTug || isPush || isFocused
                      ? 'M67 40.5 L77 38'
                      : isSleepy
                      ? 'M67 39.5 Q72 41 77 40'
                      : 'M67 39 Q72 37 77 39'
                  }
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth="2"
                  strokeLinecap="round"
                />

                {/* Mata (8 Emosi + Cursor Tracking) */}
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
                ) : isCalm && isBlinking ? (
                  <g stroke="#1E293B" strokeWidth="2.1" fill="none" strokeLinecap="round">
                    <path d="M44 47 Q49 50 54 47" />
                    <path d="M66 47 Q71 50 76 47" />
                  </g>
                ) : showJoyEyes ? (
                  <g>
                    <path d="M44 47 Q49 41.5 54 47" fill="none" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
                    <path d="M66 47 Q71 41.5 76 47" fill="none" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
                  </g>
                ) : (
                  <g
                    style={{
                      transformOrigin: '60px 47px',
                      transform: isBlinking ? 'scaleY(0.1)' : isSleepy ? 'scaleY(0.46)' : 'scaleY(1)',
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

                {/* Kacamata Raka */}
                {headwear === 'glasses' && (
                  <g fill="none" stroke="var(--accent-bg, #38BDF8)" strokeWidth="1.7">
                    <circle cx="49" cy="47" r="7.4" />
                    <circle cx="71" cy="47" r="7.4" />
                    <line x1="56.4" y1="47" x2="63.6" y2="47" />
                  </g>
                )}

                {/* Mulut (8 Emosi + Mengunyah Makan) */}
                {isEatBite ? (
                  <ellipse cx="60" cy="58" rx="3.8" ry="3.2" fill="#9F1239" stroke="#7C2D12" strokeWidth="1.2" />
                ) : isPanic || isDangle ? (
                  <ellipse cx="60" cy="58.5" rx="4.2" ry="4.8" fill="#9F1239" stroke="#7C2D12" strokeWidth="1.2" />
                ) : isSleepy ? (
                  <ellipse cx="60" cy="58.5" rx="2.6" ry="3.2" fill="#9F1239" opacity="0.75" />
                ) : isHungry ? (
                  <path d="M55 59 Q60 55.5 65 59" fill="none" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
                ) : isTug || isPush || isFocused ? (
                  <path d="M55 57.5 L65 57.5" fill="none" stroke="#7C2D12" strokeWidth="2.2" strokeLinecap="round" />
                ) : isDizzy ? (
                  <path d="M53 58 Q56.5 55 60 58 T67 58" fill="none" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
                ) : isHopping || isExcited ? (
                  <path d="M53 56 Q60 64 67 56 Z" fill="#9F1239" stroke="#7C2D12" strokeWidth="1.2" />
                ) : (
                  <path d="M53 56.5 Q60 62.5 67 56.5" fill="none" stroke="#7C2D12" strokeWidth="2.1" strokeLinecap="round" />
                )}
              </g>

              {isReminder && !isDangle && !isPanic && !isRepair && !isTug && !isHungry && (
                <g>
                  <circle cx="94" cy="24" r="9" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
                  <text x="94" y="27.5" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1C1304">
                    !
                  </text>
                </g>
              )}
            </>
          )}
        </g>
      </svg>
    </div>
  );
}
