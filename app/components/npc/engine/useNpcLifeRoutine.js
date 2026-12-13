'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { buildCookAndEatChain, buildSleepInBedChain } from './npcActionChains';
import { npcSfx } from '../npcSfx';

export function useNpcLifeRoutine({ getCharacter, onApplyStep, onFinish }) {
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
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const chain =
        kind === 'sleep_in_bed'
          ? buildSleepInBedChain(character, vw, vh)
          : buildCookAndEatChain(character, vw, vh);

      if (!chain?.steps?.length) return false;

      setRoutineRunning(true);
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
    [cancelLifeRoutine, getCharacter, onApplyStep, onFinish]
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
