'use client';

export default function NpcSkitOverlay({ effect }) {
  if (!effect) return null;

  return (
    <svg
      className="fixed inset-0 z-[35] pointer-events-none w-screen h-screen overflow-visible"
      aria-hidden="true"
    >
      {/* 1. Tarik Garis Grafik Elastis (Chart Tug) */}
      {effect.kind === 'chart_tug' && (
        <g>
          {/* Titik jangkar di dalam grafik */}
          <circle cx={effect.ax} cy={effect.ay} r="6" fill="var(--accent-bg, #10B981)" opacity="0.25" />
          <circle cx={effect.ax} cy={effect.ay} r="3.5" fill="var(--accent-bg, #10B981)" />

          {/* Garis grafik yang ditarik melengkung elastis ke tangan Faruq */}
          <path
            d={`M ${effect.startX} ${effect.startY} Q ${effect.ax} ${effect.ay} ${effect.hx} ${effect.hy}`}
            fill="none"
            stroke="var(--accent-bg, #10B981)"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="npc-elastic-line"
          />
          <path
            d={`M ${effect.endX} ${effect.endY} Q ${effect.ax + 12} ${effect.ay + 14} ${effect.hx} ${effect.hy}`}
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="6 4"
            opacity="0.85"
          />
          <circle cx={effect.hx} cy={effect.hy} r="5" fill="#FDE68A" stroke="#B45309" strokeWidth="1.5" />
        </g>
      )}

      {/* 2. Garis Grafik Putus + Percikan Listrik (Chart Snap/Break) */}
      {effect.kind === 'chart_broken' && (
        <g>
          {/* Ujung kiri putus */}
          <path
            d={`M ${effect.startX} ${effect.startY} Q ${effect.bx - 30} ${effect.by - 20} ${effect.bx - 16} ${effect.by + 6}`}
            fill="none"
            stroke="#FB7185"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Ujung kanan putus */}
          <path
            d={`M ${effect.endX} ${effect.endY} Q ${effect.bx + 26} ${effect.by + 16} ${effect.bx + 18} ${effect.by - 10}`}
            fill="none"
            stroke="#FB7185"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Percikan listrik & petir di titik putus */}
          <g className="npc-snap-flash" style={{ transformOrigin: `${effect.bx}px ${effect.by}px` }}>
            <path
              d={`M ${effect.bx - 12} ${effect.by - 16} L ${effect.bx - 2} ${effect.by - 4} L ${effect.bx - 8} ${effect.by + 2} L ${effect.bx + 6} ${effect.by + 16}`}
              fill="none"
              stroke="#FACC15"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx={effect.bx - 16} cy={effect.by - 12} r="3" fill="#F43F5E" />
            <circle cx={effect.bx + 18} cy={effect.by - 14} r="3.5" fill="#FACC15" />
            <circle cx={effect.bx + 14} cy={effect.by + 14} r="2.8" fill="#38BDF8" />
            <text
              x={effect.bx}
              y={effect.by - 22}
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill="#FACC15"
              stroke="#0F172A"
              strokeWidth="0.6"
            >
              CKRAAK!
            </text>
          </g>
        </g>
      )}

      {/* 3. Animasi Menyambung & Mengelas Kembali (Chart Repair) */}
      {effect.kind === 'chart_repair' && (
        <g>
          <path
            d={`M ${effect.startX} ${effect.startY} Q ${effect.bx} ${effect.by - 8} ${effect.endX} ${effect.endY}`}
            fill="none"
            stroke="#10B981"
            strokeWidth="3.8"
            strokeLinecap="round"
            className="npc-repair-line"
          />
          <circle
            cx={effect.bx}
            cy={effect.by}
            r="14"
            fill="none"
            stroke="#34D399"
            strokeWidth="2.5"
            className="npc-repair-ring"
            style={{ transformOrigin: `${effect.bx}px ${effect.by}px` }}
          />
          <circle cx={effect.bx} cy={effect.by} r="5.5" fill="#A7F3D0" stroke="#059669" strokeWidth="2" />
          <text
            x={effect.bx}
            y={effect.by - 18}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill="#34D399"
            stroke="#0F172A"
            strokeWidth="0.5"
          >
            TINK! SAMBUNG!
          </text>
        </g>
      )}

      {/* 4. Gelombang Lonceng Notifikasi (Bell Ring) */}
      {effect.kind === 'bell_ring' && (
        <g className="npc-repair-ring" style={{ transformOrigin: `${effect.cx}px ${effect.cy}px` }}>
          <path
            d={`M ${effect.cx - 26} ${effect.cy - 10} Q ${effect.cx - 34} ${effect.cy} ${effect.cx - 26} ${effect.cy + 10}`}
            fill="none"
            stroke="#FBBF24"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d={`M ${effect.cx + 26} ${effect.cy - 10} Q ${effect.cx + 34} ${effect.cy} ${effect.cx + 26} ${effect.cy + 10}`}
            fill="none"
            stroke="#FBBF24"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <text x={effect.cx} y={effect.cy - 22} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#FBBF24">
            KRING!
          </text>
        </g>
      )}

      {/* 5. Koin Emas Melambung (Coin Juggle) */}
      {effect.kind === 'coin_toss' && (
        <g className="npc-coin-toss" style={{ '--tx': `${effect.cx}px`, '--ty': `${effect.cy}px` }}>
          <circle cx={effect.cx} cy={effect.cy} r="11" fill="#F59E0B" stroke="#78350F" strokeWidth="1.8" />
          <circle cx={effect.cx} cy={effect.cy} r="7.5" fill="none" stroke="#FEF3C7" strokeWidth="1.2" strokeDasharray="2 1.5" />
          <text
            x={effect.cx}
            y={effect.cy + 3.5}
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="800"
            fill="#78350F"
            fontFamily="var(--font-mono, monospace)"
          >
            Rp
          </text>
        </g>
      )}
    </svg>
  );
}
