'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const NEEDS_STORAGE_KEY = 'cashmoney:npc_needs_v1';

export const EMOTION_META = {
  happy: { id: 'happy', label: 'Ceria', badgeBg: 'rgba(16, 185, 129, 0.16)', badgeFg: '#34D399' },
  excited: { id: 'excited', label: 'Semangat', badgeBg: 'rgba(245, 158, 11, 0.18)', badgeFg: '#FBBF24' },
  focused: { id: 'focused', label: 'Fokus', badgeBg: 'rgba(56, 189, 248, 0.18)', badgeFg: '#38BDF8' },
  calm: { id: 'calm', label: 'Tenang', badgeBg: 'rgba(45, 212, 191, 0.16)', badgeFg: '#2DD4BF' },
  hungry: { id: 'hungry', label: 'Mulai Lapar', badgeBg: 'rgba(251, 146, 60, 0.2)', badgeFg: '#FB923C' },
  sleepy: { id: 'sleepy', label: 'Mengantuk', badgeBg: 'rgba(167, 139, 250, 0.2)', badgeFg: '#C4B5FD' },
  panic: { id: 'panic', label: 'Kaget!', badgeBg: 'rgba(244, 63, 94, 0.2)', badgeFg: '#FB7185' },
  dizzy: { id: 'dizzy', label: 'Pusing~', badgeBg: 'rgba(250, 204, 21, 0.2)', badgeFg: '#FACC15' },
};

const DEFAULT_NEEDS = {
  hunger: 82,
  energy: 86,
  mood: 88,
  focus: 80,
};

function clampNeed(val) {
  return Math.max(5, Math.min(100, Math.round(Number(val || 0))));
}

export function deriveEmotionFromState({
  needs = DEFAULT_NEEDS,
  pose = 'idle',
  activeView = 'dashboard',
  hasUrgentAlert = false,
  forcedEmotion = null,
}) {
  if (pose === 'panic') return 'panic';
  if (pose === 'dizzy') return 'dizzy';
  if (pose === 'tug' || pose === 'push' || pose === 'repair') return 'focused';
  if (forcedEmotion && EMOTION_META[forcedEmotion]) return forcedEmotion;

  if (needs.hunger <= 36) return 'hungry';
  if (needs.energy <= 30) return 'sleepy';
  if (activeView === 'zakat-sedekah' && !hasUrgentAlert) return 'calm';
  if (activeView === 'incomes' || activeView === 'reports') {
    if (needs.focus >= 72 && needs.mood >= 75) return 'focused';
  }
  if (needs.mood >= 88 && needs.energy >= 75) return 'excited';
  return 'happy';
}

export function useNpcNeedsAi({ activeView = 'dashboard', pose = 'idle', snapshot = {} }) {
  const [needs, setNeeds] = useState(DEFAULT_NEEDS);
  const [forcedEmotion, setForcedEmotionState] = useState(null);
  const forcedTimerRef = useRef(null);

  // Load saved needs on mount + apply time-of-day realism
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(NEEDS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setNeeds({
          hunger: clampNeed(parsed.hunger ?? 82),
          energy: clampNeed(parsed.energy ?? 86),
          mood: clampNeed(parsed.mood ?? 88),
          focus: clampNeed(parsed.focus ?? 80),
        });
        return;
      }
    } catch (_) {}

    const hour = new Date().getHours();
    setNeeds({
      hunger: hour === 12 || hour === 18 || hour === 19 ? 42 : 82,
      energy: hour >= 22 || hour <= 4 ? 34 : 86,
      mood: 88,
      focus: hour >= 8 && hour <= 16 ? 88 : 74,
    });
  }, []);

  // Gentle life-sim decay every 25s (auto-pauses when tab is hidden to save battery!)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const tick = () => {
      if (document.hidden) return;
      const hour = new Date().getHours();
      const isLateNight = hour >= 22 || hour <= 4;
      const isMealHour = (hour >= 11 && hour <= 13) || (hour >= 18 && hour <= 19);

      setNeeds((prev) => {
        const next = {
          hunger: clampNeed(prev.hunger - (isMealHour ? 3 : 1.5)),
          energy: clampNeed(prev.energy - (isLateNight ? 3 : 1)),
          mood: clampNeed(prev.mood - 0.8),
          focus: clampNeed(prev.focus - 1),
        };
        try {
          localStorage.setItem(NEEDS_STORAGE_KEY, JSON.stringify(next));
        } catch (_) {}
        return next;
      });
    };

    const interval = setInterval(tick, 25000);
    return () => clearInterval(interval);
  }, []);

  // Boost mood slightly when financial snapshot shows healthy surplus
  useEffect(() => {
    const balance =
      (snapshot?.totalIncome || 0) -
      (snapshot?.totalExpense || 0) -
      (snapshot?.totalAllocation || 0) -
      (snapshot?.totalCharity || 0);
    if (balance > 0 && (snapshot?.totalIncome || 0) > 0) {
      setNeeds((prev) => ({ ...prev, mood: clampNeed(Math.max(prev.mood, 84)) }));
    }
  }, [snapshot?.totalIncome, snapshot?.totalExpense, snapshot?.totalAllocation, snapshot?.totalCharity]);

  const setForcedEmotion = useCallback((emotionId, durationMs = 4500) => {
    if (forcedTimerRef.current) clearTimeout(forcedTimerRef.current);
    setForcedEmotionState(emotionId);
    if (emotionId && durationMs > 0) {
      forcedTimerRef.current = setTimeout(() => {
        setForcedEmotionState(null);
      }, durationMs);
    }
  }, []);

  const boostNeeds = useCallback((deltas = {}, tempEmotion = null) => {
    setNeeds((prev) => {
      const next = {
        hunger: clampNeed(prev.hunger + (deltas.hunger || 0)),
        energy: clampNeed(prev.energy + (deltas.energy || 0)),
        mood: clampNeed(prev.mood + (deltas.mood || 0)),
        focus: clampNeed(prev.focus + (deltas.focus || 0)),
      };
      try {
        localStorage.setItem(NEEDS_STORAGE_KEY, JSON.stringify(next));
      } catch (_) {}
      return next;
    });
    if (tempEmotion) {
      setForcedEmotion(tempEmotion, 4000);
    }
  }, [setForcedEmotion]);

  useEffect(() => {
    return () => {
      if (forcedTimerRef.current) clearTimeout(forcedTimerRef.current);
    };
  }, []);

  const hasUrgentAlert =
    (snapshot?.unpaidCount || 0) > 0 ||
    Boolean(snapshot?.charityData?.zakat_penghasilan?.is_wajib && snapshot?.charityData?.zakat_penghasilan?.remaining_amount > 0);

  const emotion = deriveEmotionFromState({
    needs,
    pose,
    activeView,
    hasUrgentAlert,
    forcedEmotion,
  });

  return {
    needs,
    emotion,
    emotionMeta: EMOTION_META[emotion] || EMOTION_META.happy,
    boostNeeds,
    setForcedEmotion,
  };
}
