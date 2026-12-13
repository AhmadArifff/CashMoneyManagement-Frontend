'use client';

export default function KitchenStationSvg({ stage = 'prep', foodLabel = 'Masakan Hangat' }) {
  const isPrep = stage === 'prep';
  const isCook = stage === 'cook';
  const isEating = stage === 'eat_1' || stage === 'eat_2' || stage === 'eat_3';
  const isDone = stage === 'done';

  // Porsi makanan di piring berkurang bertahap setiap suapan!
  const foodScale =
    stage === 'eat_1'
      ? 1
      : stage === 'eat_2'
      ? 0.62
      : stage === 'eat_3'
      ? 0.28
      : 0;

  return (
    <div className="npc-bubble-in pointer-events-none select-none">
      <svg
        viewBox="0 0 116 92"
        className="w-[104px] h-[82px] sm:w-[114px] sm:h-[90px] drop-shadow-lg overflow-visible"
        aria-label={`Meja dapur dan makan (${foodLabel})`}
      >
        {/* Bayangan Lantai Meja */}
        <ellipse cx="58" cy="86" rx="46" ry="4.5" fill="rgba(15, 23, 42, 0.28)" />

        {/* Kaki Meja Kayu */}
        <rect x="18" y="54" width="7" height="31" rx="2.5" fill="#78350F" stroke="#451A03" strokeWidth="1.3" />
        <rect x="91" y="54" width="7" height="31" rx="2.5" fill="#78350F" stroke="#451A03" strokeWidth="1.3" />

        {/* Badan & Permukaan Meja */}
        <rect
          x="10"
          y="46"
          width="96"
          height="13"
          rx="4"
          fill="#B45309"
          stroke="#451A03"
          strokeWidth="1.6"
        />
        {/* Taplak Meja Warna Aksen Tema */}
        <path
          d="M24 46 L92 46 L88 57 L28 57 Z"
          fill="var(--accent-bg, #10B981)"
          opacity="0.9"
        />

        {/* === TAHAP 1: TALENAN & BAHAN MASAKAN === */}
        {isPrep && (
          <g>
            {/* Talenan Kayu */}
            <rect x="24" y="38" width="46" height="8" rx="3" fill="#FDE68A" stroke="#92400E" strokeWidth="1.4" />
            {/* Sayur hijau, wortel & telur */}
            <circle cx="36" cy="35" r="5" fill="#22C55E" stroke="#14532D" strokeWidth="1.2" />
            <rect x="44" y="33" width="13" height="5.5" rx="2.5" fill="#F97316" stroke="#9A3412" strokeWidth="1.1" />
            <ellipse cx="64" cy="35.5" rx="5" ry="4" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.1" />
            <circle cx="64" cy="35.5" r="2" fill="#F59E0B" />
            {/* Mangkuk Bumbu */}
            <path d="M77 37 L93 37 L90 45 L80 45 Z" fill="var(--bg-surface, #1E293B)" stroke="var(--border-strong, #475569)" strokeWidth="1.3" />
            <text x="58" y="20" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="var(--text-primary, #FFF)">
              Siapkan Bahan...
            </text>
          </g>
        )}

        {/* === TAHAP 2: KOMPOR MENYALA & WAJAN BERASAP === */}
        {isCook && (
          <g>
            {/* Kompor Portable Mini */}
            <rect x="28" y="39" width="54" height="7" rx="2.5" fill="#334155" stroke="#0F172A" strokeWidth="1.4" />
            {/* Api Kompor Biru-Oranye */}
            <path d="M42 39 Q46 33 50 39 Q55 32 60 39 Q65 33 69 39" fill="#38BDF8" />
            <path d="M46 39 Q55 34 64 39" fill="#F59E0B" />

            {/* Wajan / Skillet */}
            <path d="M30 28 L80 28 L74 38 L36 38 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="1.6" />
            {/* Gagang Wajan */}
            <line x1="80" y1="30" x2="98" y2="25" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />

            {/* Isi Masakan Berlompatan di Wajan */}
            <g className="npc-walk-bob">
              <circle cx="46" cy="26" r="3.5" fill="#F59E0B" />
              <circle cx="55" cy="24.5" r="3.2" fill="#22C55E" />
              <circle cx="64" cy="26" r="3.5" fill="#FB923C" />
              <circle cx="59" cy="27" r="2.5" fill="#FEF08A" />
            </g>

            {/* Kepulan Uap Harum */}
            <g className="npc-breathe" stroke="var(--text-muted, #CBD5E1)" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.8">
              <path d="M45 19 Q42 13 46 8" />
              <path d="M56 17 Q59 11 55 5" />
              <path d="M67 19 Q64 13 68 8" />
            </g>
          </g>
        )}

        {/* === TAHAP 3 & 4: PIRING SAJI DI MEJA MAKAN (BERKURANG BERTAHAP!) === */}
        {(isEating || isDone) && (
          <g>
            {/* Gelas Minum Hangat */}
            <rect x="80" y="32" width="12" height="14" rx="2.5" fill="#E2E8F0" stroke="#475569" strokeWidth="1.3" />
            <path d="M92 35 C96 35 96 42 92 42" fill="none" stroke="#475569" strokeWidth="1.4" />

            {/* Piring Makan Keramik */}
            <ellipse cx="50" cy="43" rx="24" ry="6.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.6" />
            <ellipse cx="50" cy="43" rx="17" ry="4" fill="#F1F5F9" />

            {/* Makanan di Atas Piring (menyusut setiap suapan!) */}
            {foodScale > 0 && (
              <g
                style={{
                  transformOrigin: '50px 41px',
                  transform: `scale(${foodScale})`,
                  transition: 'transform 280ms ease',
                }}
              >
                <ellipse cx="50" cy="39" rx="15" ry="7.5" fill="#F59E0B" stroke="#B45309" strokeWidth="1.2" />
                <circle cx="45" cy="37" r="2.6" fill="#22C55E" />
                <circle cx="54" cy="36" r="2.8" fill="#EF4444" />
                <circle cx="51" cy="40" r="2.3" fill="#FEF08A" />
              </g>
            )}

            {/* Kilau Piring Bersih saat Habis */}
            {isDone && (
              <g>
                <text x="50" y="27" textAnchor="middle" fontSize="12" fontWeight="800" fill="#10B981">
                  ✦ Habis Bersih!
                </text>
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
