'use client';

import { CHARACTERS, getCharacterById } from '../characters/characterRegistry';
import { EMOTION_META } from '../engine/useNpcNeedsAi';

const EMOTION_CYCLE = ['happy', 'excited', 'focused', 'calm', 'hungry', 'sleepy', 'panic', 'dizzy'];

function NeedBar({ label, value, color }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[10px] font-semibold">
        <span style={{ color: 'var(--text-muted)' }}>{label}</span>
        <span className="font-mono" style={{ color: 'var(--text-secondary)' }}>
          {value}%
        </span>
      </div>
      <div
        className="h-1.5 w-full rounded-full overflow-hidden"
        style={{ backgroundColor: 'var(--bg-elevated)' }}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${value}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

export default function NpcHudPanel({
  characterId,
  onSelectCharacter,
  duoEnabled,
  partnerId,
  onToggleDuo,
  onSelectPartner,
  needs,
  emotion,
  emotionMeta,
  onStartCookAndEat,
  onStartSleepInBed,
  onStartWorkAtDesk,
  onStartHobby,
  onCycleEmotion,
  currentMessage,
  statusCaption,
  messageIdx,
  sfxOn,
  onToggleSfx,
  npcMode,
  onChangeMode,
  onPlaySkit,
  onPrimaryAction,
  onNextMessage,
  onClose,
  isDesktop,
  placeBubbleBelow,
  alignBubbleLeft,
}) {
  const character = getCharacterById(characterId);
  const em = emotionMeta || EMOTION_META[emotion] || EMOTION_META.happy;

  function handleCycleEmotion() {
    const idx = EMOTION_CYCLE.indexOf(emotion);
    const next = EMOTION_CYCLE[(idx + 1) % EMOTION_CYCLE.length];
    onCycleEmotion(next);
  }

  return (
    <div
      className={`npc-bubble-in pointer-events-auto absolute w-[305px] sm:w-[336px] max-w-[calc(100vw-24px)] p-3.5 space-y-2.5 ${
        placeBubbleBelow ? 'top-[calc(100%+8px)]' : 'bottom-[calc(100%+8px)]'
      } ${alignBubbleLeft ? 'left-0' : 'right-0'}`}
      style={{
        backgroundColor: 'var(--bg-surface)',
        color: 'var(--text-primary)',
        border: 'var(--border-width, 1px) solid var(--border-strong)',
        borderRadius: 'var(--radius-card, 16px)',
        boxShadow: 'var(--shadow-card, 0 18px 40px -12px rgba(2, 6, 23, 0.55))',
      }}
      role="dialog"
      aria-label={`Panel interaksi ${character.name}`}
    >
      {/* Header: Karakter + Emosi + Suara + Tutup */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-display text-xs font-extrabold" style={{ color: 'var(--text-primary)' }}>
              {character.name}
            </span>
            <span
              className="rounded-full px-2 py-0.5 text-[9.5px] font-extrabold"
              style={{ backgroundColor: em.badgeBg, color: em.badgeFg }}
            >
              {em.label}
            </span>
          </div>
          <p className="text-[10.5px] truncate" style={{ color: 'var(--text-muted)' }}>
            {character.role} · Hobi: {character.hobbyLabel}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleSfx}
            title={sfxOn ? 'Matikan efek suara' : 'Aktifkan efek suara'}
            className="px-2 py-1 rounded-lg text-[10px] font-bold transition"
            style={{
              backgroundColor: sfxOn ? 'var(--accent-soft-bg)' : 'var(--bg-elevated)',
              color: sfxOn ? 'var(--accent-soft-fg)' : 'var(--text-muted)',
            }}
          >
            {sfxOn ? 'Suara ON' : 'Suara OFF'}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel NPC"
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

      {/* Pemilih Roster 4 Karakter + Mode Duo */}
      <div
        className="p-2 rounded-xl space-y-1.5"
        style={{ backgroundColor: 'var(--bg-canvas)', border: '1px solid var(--border-color)' }}
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Pilih Karakter ({CHARACTERS.length})
          </span>
          {isDesktop && (
            <button
              type="button"
              onClick={onToggleDuo}
              className="rounded-md px-2 py-0.5 text-[10px] font-extrabold transition"
              style={
                duoEnabled
                  ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-fg)' }
                  : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)' }
              }
            >
              {duoEnabled ? 'Mode Duo: ON' : 'Mode Duo: OFF'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-4 gap-1">
          {CHARACTERS.map((c) => {
            const active = c.id === characterId;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectCharacter(c.id)}
                className="py-1.5 px-1 rounded-lg text-[10.5px] font-bold truncate transition"
                style={
                  active
                    ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-fg)' }
                    : {
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-secondary)',
                        border: '1px solid var(--border-color)',
                      }
                }
              >
                {c.name}
              </button>
            );
          })}
        </div>

        {isDesktop && duoEnabled && (
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[10px] font-semibold" style={{ color: 'var(--text-muted)' }}>
              Partner Duo:
            </span>
            <div className="flex items-center gap-1">
              {CHARACTERS.filter((c) => c.id !== characterId).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectPartner(c.id)}
                  className="px-2 py-0.5 rounded-md text-[10px] font-bold transition"
                  style={
                    partnerId === c.id
                      ? { backgroundColor: 'var(--accent-soft-bg)', color: 'var(--accent-soft-fg)', border: '1px solid var(--accent-bg)' }
                      : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)' }
                  }
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4 Life-Sim Needs Meters */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 px-0.5">
        <NeedBar label="Kenyang" value={needs.hunger} color="#F59E0B" />
        <NeedBar label="Stamina" value={needs.energy} color="#38BDF8" />
        <NeedBar label="Mood" value={needs.mood} color="#10B981" />
        <NeedBar label="Fokus" value={needs.focus} color="#A78BFA" />
      </div>

      {/* Life-Sim Direct Actions: Masak->Makan, Tidur Kasur, Kerja Laptop, Hobi Unik, & Ekspresi */}
      <div className="space-y-1.5">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onStartCookAndEat}
            className="py-1.5 px-2 rounded-lg text-[10.5px] font-bold transition"
            style={{ backgroundColor: 'var(--accent-soft-bg)', color: 'var(--accent-soft-fg)', border: '1px solid var(--accent-bg)' }}
          >
            Masak &amp; Makan
          </button>
          <button
            type="button"
            onClick={onStartSleepInBed}
            className="py-1.5 px-2 rounded-lg text-[10.5px] font-bold transition"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
          >
            Tidur di Kasur
          </button>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={onStartWorkAtDesk}
            className="py-1.5 px-2 rounded-lg text-[10.5px] font-bold transition"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
          >
            Kerja Laptop
          </button>
          <button
            type="button"
            onClick={onStartHobby}
            className="py-1.5 px-2 rounded-lg text-[10.5px] font-bold transition"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
          >
            Jalankan Hobi
          </button>
          <button
            type="button"
            onClick={handleCycleEmotion}
            className="py-1.5 px-2 rounded-lg text-[10.5px] font-bold transition"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
          >
            Ekspresi
          </button>
        </div>
      </div>

      {/* Pesan Keuangan Kontekstual */}
      <div
        className="p-2.5 rounded-xl space-y-1"
        style={{ backgroundColor: 'var(--bg-canvas)', border: '1px solid var(--border-color)' }}
      >
        <span
          className="inline-block rounded-full px-2 py-0.5 text-[9.5px] font-extrabold tracking-wider"
          style={{ backgroundColor: 'var(--accent-soft-bg)', color: 'var(--accent-soft-fg)' }}
        >
          {currentMessage?.badge || 'INFO KAS'}
        </span>
        <p className="text-[11.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {messageIdx === 0 && statusCaption ? statusCaption : currentMessage?.text}
        </p>
      </div>

      {/* Tombol Ajak Main Grafik */}
      {isDesktop && (
        <button
          type="button"
          onClick={onPlaySkit}
          className="w-full min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-extrabold transition"
          style={{
            backgroundColor: 'var(--accent-soft-bg)',
            color: 'var(--accent-soft-fg)',
            border: '1px solid var(--accent-bg)',
          }}
        >
          Ajak Main Komponen / Grafik!
        </button>
      )}

      {/* Saklar 3 Mode */}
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
            onClick={() => onChangeMode(m.id)}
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

      {/* Aksi Cepat Keuangan */}
      <div className="flex flex-wrap items-center gap-2">
        {currentMessage?.primaryAction && (
          <button
            type="button"
            onClick={() => onPrimaryAction(currentMessage.primaryAction)}
            className="flex-1 min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-bold transition"
            style={{ backgroundColor: 'var(--accent-bg)', color: 'var(--accent-fg)' }}
          >
            {currentMessage.primaryAction.label}
          </button>
        )}
        <button
          type="button"
          onClick={onNextMessage}
          className="min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-semibold transition"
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
  );
}
