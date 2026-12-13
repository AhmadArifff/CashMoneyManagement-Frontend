'use client';

export default function WorkHobbyStationSvg({
  stationType = 'work_laptop',
  stage = 'active',
  allocationTotal = 0,
}) {
  // Pertumbuhan Pohon Tabungan mengikuti total Dana Alokasi riil pengguna!
  const treeTier =
    allocationTotal >= 5000000 ? 3 : allocationTotal >= 500000 ? 2 : 1;

  return (
    <div className="npc-bubble-in pointer-events-none select-none">
      <svg
        viewBox="0 0 124 98"
        className="w-[112px] h-[88px] sm:w-[122px] sm:h-[96px] drop-shadow-lg overflow-visible"
        aria-label={`Stasiun aktivitas ${stationType}`}
      >
        <ellipse cx="62" cy="91" rx="48" ry="4.5" fill="rgba(15, 23, 42, 0.28)" />

        {/* === 1. STASIUN KERJA: MEJA + LAPTOP + KOPI === */}
        {stationType === 'work_laptop' && (
          <g>
            {/* Kaki & Daun Meja Kerja Modern */}
            <rect x="18" y="56" width="6" height="34" rx="2" fill="#475569" />
            <rect x="100" y="56" width="6" height="34" rx="2" fill="#475569" />
            <rect x="10" y="49" width="104" height="9" rx="3.5" fill="#1E293B" stroke="var(--border-strong, #475569)" strokeWidth="1.5" />

            {/* Cangkir Kopi Hangat di Kiri Meja */}
            <rect x="18" y="37" width="12" height="12" rx="2.5" fill="var(--accent-bg, #10B981)" stroke="#0F172A" strokeWidth="1.2" />
            <path d="M30 40 C34 40 34 46 30 46" fill="none" stroke="#0F172A" strokeWidth="1.3" />
            <path d="M22 33 Q20 28 23 24 M27 33 Q29 28 26 24" fill="none" stroke="var(--text-muted, #CBD5E1)" strokeWidth="1.3" strokeLinecap="round" className="npc-breathe" />

            {/* Laptop Terbuka */}
            <polygon points="44,49 88,49 93,52 39,52" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
            <rect x="46" y="21" width="42" height="28" rx="3.5" fill="#0F172A" stroke="var(--accent-bg, #38BDF8)" strokeWidth="1.6" />
            {/* Isi Layar Laptop: Grafik & Baris Kode */}
            <rect x="50" y="25" width="14" height="2.5" rx="1" fill="#38BDF8" opacity="0.85" />
            <rect x="50" y="30" width="20" height="2" rx="1" fill="#94A3B8" opacity="0.6" />
            <polyline
              points={stage === 'profit' ? '50,43 59,39 68,41 82,27' : '50,43 60,40 70,41 80,34'}
              fill="none"
              stroke="#34D399"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {stage === 'profit' && (
              <text x="67" y="14" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#34D399">
                ✦ Produktif! +Fokus
              </text>
            )}
          </g>
        )}

        {/* === 2. STASIUN HOBI: POHON TABUNGAN (DATA-DRIVEN DANA ALOKASI!) === */}
        {stationType === 'hobby_plant' && (
          <g>
            {/* Pot Keramik Aksen Tema */}
            <polygon points="42,62 82,62 76,89 48,89" fill="var(--accent-bg, #10B981)" stroke="#0F172A" strokeWidth="1.6" />
            <rect x="39" y="57" width="46" height="7" rx="3" fill="var(--accent-bg, #10B981)" stroke="#0F172A" strokeWidth="1.6" />
            <ellipse cx="62" cy="61" rx="18" ry="2.5" fill="#451A03" />

            {/* Batang Pohon */}
            <path
              d={treeTier >= 2 ? 'M62 60 Q60 44 62 28' : 'M62 60 Q61 50 62 43'}
              fill="none"
              stroke="#78350F"
              strokeWidth={treeTier === 3 ? '6' : '4'}
              strokeLinecap="round"
            />

            {/* Daun Berdasarkan Tier Tabungan Riil */}
            {treeTier === 1 && (
              <g className="npc-breathe">
                <ellipse cx="55" cy="43" rx="8" ry="4.5" transform="rotate(-24 55 43)" fill="#22C55E" stroke="#14532D" strokeWidth="1.2" />
                <ellipse cx="69" cy="43" rx="8" ry="4.5" transform="rotate(24 69 43)" fill="#4ADE80" stroke="#14532D" strokeWidth="1.2" />
              </g>
            )}

            {treeTier === 2 && (
              <g className="npc-breathe">
                <circle cx="52" cy="34" r="11" fill="#16A34A" stroke="#14532D" strokeWidth="1.3" />
                <circle cx="72" cy="35" r="10.5" fill="#22C55E" stroke="#14532D" strokeWidth="1.3" />
                <circle cx="62" cy="25" r="12" fill="#4ADE80" stroke="#14532D" strokeWidth="1.3" />
              </g>
            )}

            {treeTier === 3 && (
              <g className="npc-breathe">
                <circle cx="48" cy="34" r="13" fill="#15803D" stroke="#14532D" strokeWidth="1.3" />
                <circle cx="76" cy="34" r="13" fill="#16A34A" stroke="#14532D" strokeWidth="1.3" />
                <circle cx="62" cy="22" r="15" fill="#22C55E" stroke="#14532D" strokeWidth="1.4" />
                {/* Buah Koin Emas karena Dana Alokasi >= 5 Juta! */}
                <circle cx="51" cy="31" r="4" fill="#FACC15" stroke="#92400E" strokeWidth="1" />
                <circle cx="73" cy="32" r="4" fill="#FACC15" stroke="#92400E" strokeWidth="1" />
                <circle cx="62" cy="18" r="4.5" fill="#FDE047" stroke="#92400E" strokeWidth="1" />
              </g>
            )}

            {/* Tetes Air Saat Menyiram */}
            {stage === 'water' && (
              <g fill="#38BDF8" className="npc-sweat">
                <circle cx="76" cy="24" r="2.4" />
                <circle cx="70" cy="30" r="2.2" />
                <circle cx="81" cy="33" r="2" />
              </g>
            )}

            {stage === 'bloom' && (
              <text x="62" y="9" textAnchor="middle" fontSize="10" fontWeight="800" fill="#34D399">
                ✦ Tumbuh Subur!
              </text>
            )}
          </g>
        )}

        {/* === 3. STASIUN HOBI: REHAL / MEJA BACA & LENTERA TENANG === */}
        {stationType === 'hobby_read' && (
          <g>
            {/* Karpet Duduk Hangat */}
            <ellipse cx="62" cy="84" rx="44" ry="8" fill="var(--accent-bg, #10B981)" opacity="0.32" stroke="var(--accent-bg, #10B981)" strokeWidth="1.4" />

            {/* Rehal Kayu Silang + Buku Terbuka */}
            <line x1="40" y1="84" x2="72" y2="58" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
            <line x1="76" y1="84" x2="44" y2="58" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
            <path d="M36 58 Q48 53 58 60 Q68 53 80 58 L77 67 Q67 62 58 68 Q49 62 39 67 Z" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.4" />

            {/* Lentera Hangat di Samping */}
            <rect x="18" y="64" width="12" height="18" rx="3" fill="#1E293B" stroke="#F59E0B" strokeWidth="1.3" />
            <circle cx="24" cy="73" r="3.5" fill="#FDE047" />
            <circle cx="24" cy="73" r="11" fill="#FDE047" opacity="0.18" className="npc-breathe" />

            {stage === 'inspired' && (
              <text x="58" y="42" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="var(--accent-bg, #2DD4BF)">
                ✦ Hati Tenang &amp; Bersyukur
              </text>
            )}
          </g>
        )}

        {/* === 4. STASIUN HOBI: MATRAS OLAHRAGA & DUMBEL === */}
        {stationType === 'hobby_workout' && (
          <g>
            {/* Matras Gym */}
            <polygon points="18,76 106,76 114,89 10,89" fill="var(--accent-bg, #38BDF8)" opacity="0.85" stroke="#0F172A" strokeWidth="1.5" />
            {/* Botol Minum */}
            <rect x="20" y="58" width="9" height="18" rx="3" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.2" />
            <rect x="22" y="54" width="5" height="4" rx="1" fill="#0F172A" />
            {/* Dumbel Cadangan di Lantai */}
            <line x1="40" y1="82" x2="58" y2="82" stroke="#94A3B8" strokeWidth="3" />
            <rect x="37" y="77" width="5" height="10" rx="2" fill="#1E293B" />
            <rect x="56" y="77" width="5" height="10" rx="2" fill="#1E293B" />

            {stage === 'strong' && (
              <text x="64" y="48" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#F59E0B">
                ✦ Bugar! +Stamina
              </text>
            )}
          </g>
        )}

        {/* === 5. STASIUN HOBI KUCING MOCHI: BANTAL & BOLA BENANG KOIN === */}
        {stationType === 'hobby_catplay' && (
          <g>
            <ellipse cx="62" cy="83" rx="42" ry="8.5" fill="var(--accent-soft-bg, rgba(16,185,129,0.2))" stroke="var(--accent-bg, #10B981)" strokeWidth="1.5" />
            {/* Bola Benang Menggelinding */}
            <g className="npc-walk-bob">
              <circle cx="48" cy="73" r="10" fill="var(--accent-bg, #F59E0B)" stroke="#0F172A" strokeWidth="1.4" />
              <path d="M41 69 Q48 75 55 69 M42 77 Q49 71 54 78" fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.7" />
            </g>
            <path d="M58 79 Q68 84 78 78" fill="none" stroke="var(--accent-bg, #F59E0B)" strokeWidth="2" strokeLinecap="round" />
            {stage === 'joy' && (
              <text x="58" y="52" textAnchor="middle" fontSize="11" fontWeight="800" fill="#F59E0B">
                ✦ Purrr~ Senang!
              </text>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
