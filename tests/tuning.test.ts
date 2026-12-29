import { readAt, Tuner, writeAt } from '@qcfailed/kit/tuning';
import { describe, expect, it } from 'vitest';
import { step } from '../src/core/state';
import { loadGameData, parseGameData, rawGameData } from '../src/data';

describe('live tuning', () => {
  it('leaves the game working at either end of every dial', () => {
    for (const dial of loadGameData().tuning.groups.flatMap((g) => g.dials))
      for (const end of [dial.min, dial.max]) {
        const raw = structuredClone(rawGameData);
        writeAt(raw, dial.id, end / dial.times);
        expect(() => parseGameData(raw), dial.id).not.toThrow();
      }
  });

  it('fails loudly on a dial for a number that is not there', () => {
    const raw = structuredClone(rawGameData);
    const [group] = raw.tuning.groups;
    if (group?.dials[0]) group.dials[0].id = 'cube.wobble';
    expect(() => parseGameData(raw)).toThrow(/cube\.wobble is not a number in the data/);
  });

  it('changes what the rules do while it is on, and nothing once it is off', () => {
    const data = loadGameData();
    const tuner = new Tuner(data, data.tuning.groups, data.tuning.keep);
    const turnedIn = (dt: number): number => step({ angle: 0, elapsedS: 0 }, dt, data).angle;
    const shipped = turnedIn(0.1);
    tuner.on = true;
    tuner.set({ 'cube.spinRadPerS': 180 }, 'away');
    expect(turnedIn(0.1)).toBeCloseTo(Math.PI / 10);
    tuner.on = false;
    expect(turnedIn(0.1)).toBe(shipped);
    expect(readAt(data, 'cube.spinRadPerS')).toBe(rawGameData.cube.spinRadPerS);
  });
});
