'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildCookAndEatChain,
  buildSleepInBedChain,
  buildWorkAtDeskChain,
  buildHobbyChain,
} from './npcActionChains';
import { npcSfx } from '../npcSfx';

export function useNpcLifeRoutine({ getCharacter, getContext, onApplyStep, onFinish }) {
  const timersRef = useRef([]);
  const [lifeStation, setLifeStation] = useState(null);
  const [routineRunning, setRoutineRunning] = useState(false);

  const cancelLifeRoutine = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
    setLifeStation(null);
    setRoutineRunning(false);
  }, []);

  const startLifeRoutine = useCallback(
    (kind = 'cook_and_eat') => {
      if (typeof window === 'undefined') return false;
      cancelLifeRoutine();

      const character = getCharacter();
      const ctx = getContext ? getContext() : {};
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      let chain = null;
      if (kind === 'sleep_in_bed') {
        chain = buildSleepInBedChain(character, vw, vh);
      } else if (kind === 'work_at_desk') {
        chain = buildWorkAtDeskChain(character, vw, vh);
      } else if (kind === 'hobby') {
        chain = buildHobbyChain(character, vw, vh, ctx);
      } else {
        chain = buildCookAndEatChain(character, vw, vh);
      }

      if (!chain?.steps?.length) return false;

      setRoutineRunning(true);

      // Broadcast event sosial ke Partner Duo agar ikut bereaksi hidup!
      window.dispatchEvent(
        new CustomEvent('cashmoney:npc-routine', {
          detail: {
            kind: chain.id,
            stationType: chain.stationType,
            actorName: character.name,
            stationPos: chain.stationPos,
          },
        })
      );

      let elapsed = 0;

      chain.steps.forEach((step, idx) => {
        const tid = setTimeout(() => {
          setLifeStation(
            step.stationStage
              ? {
                  type: chain.stationType,
                  stage: step.stationStage,
                  pos: chain.stationPos,
                  hideCharacter: Boolean(step.hideCharacter),
                  foodLabel: character.favFood,
                  allocationTotal: chain.allocationTotal || ctx.allocationTotal || 0,
                }
              : null
          );

          onApplyStep?.(step, idx === 0);

          if (step.sfx && typeof npcSfx[step.sfx] === 'function') {
            npcSfx[step.sfx]();
          }
        }, elapsed);

        timersRef.current.push(tid);
        elapsed += step.duration;
      });

      const endTid = setTimeout(() => {
        setLifeStation(null);
        setRoutineRunning(false);
        onFinish?.();
      }, elapsed + 100);
      timersRef.current.push(endTid);

      return true;
    },
    [cancelLifeRoutine, getCharacter, getContext, onApplyStep, onFinish]
  );

  useEffect(() => {
    return () => cancelLifeRoutine();
  }, [cancelLifeRoutine]);

  return {
    lifeStation,
    routineRunning,
    startLifeRoutine,
    cancelLifeRoutine,
  };
}
