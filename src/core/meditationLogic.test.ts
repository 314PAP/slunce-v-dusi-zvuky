import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPresetMix,
  BREATH_CYCLE_SECONDS,
  calculateRemainingMs,
  calculateTimerProgress,
  clampCustomMinutes,
  createInitialMixerState,
  formatTimerClock,
  getBreathingSnapshot,
  getMatchingPresetId,
  PRESET_MIXES,
} from './meditationLogic';

test('4-4-6 breathing cycle transitions accurately across phases', () => {
  assert.equal(BREATH_CYCLE_SECONDS, 14);

  const idle = getBreathingSnapshot(3, false);
  assert.equal(idle.phase, 'idle');
  assert.equal(idle.orbScale, 1);

  const inhaleStart = getBreathingSnapshot(0, true);
  assert.equal(inhaleStart.phase, 'inhale');
  assert.equal(inhaleStart.secondsInPhase, 4);
  assert.ok(inhaleStart.orbScale < 0.9);

  const holdMid = getBreathingSnapshot(5.5, true);
  assert.equal(holdMid.phase, 'hold');
  assert.equal(holdMid.orbScale, 1.16);

  const exhaleStart = getBreathingSnapshot(8.1, true);
  assert.equal(exhaleStart.phase, 'exhale');

  const wrappedCycle = getBreathingSnapshot(14.5, true);
  assert.equal(wrappedCycle.phase, 'inhale');
});

test('timestamp-based timer math stays accurate when backgrounded', () => {
  const startMs = 1_000_000;
  const durationMs = 10 * 60 * 1000;
  const endMs = startMs + durationMs;

  // Simulate tab backgrounded for 4 minutes 15 seconds
  const laterMs = startMs + 255_000;
  const remaining = calculateRemainingMs(endMs, laterMs);
  assert.equal(remaining, 345_000);
  assert.equal(formatTimerClock(remaining), '05:45');

  const progress = calculateTimerProgress(durationMs, remaining);
  assert.ok(Math.abs(progress - 0.425) < 0.0001);

  // Overshooting end time clamps cleanly to 00:00 and 1.0 progress
  const afterEnd = calculateRemainingMs(endMs, endMs + 12_000);
  assert.equal(afterEnd, 0);
  assert.equal(formatTimerClock(afterEnd), '00:00');
  assert.equal(calculateTimerProgress(durationMs, afterEnd), 1);
});

test('preset mixes activate exact channels and detect active preset', () => {
  const initial = createInitialMixerState();
  const rainForest = PRESET_MIXES.find((p) => p.id === 'rain_forest')!;
  const updated = applyPresetMix(initial, rainForest);

  assert.equal(updated.rain.active, true);
  assert.equal(updated.forest.active, true);
  assert.equal(updated.breath.active, false);
  assert.equal(updated.sea.active, false);
  assert.equal(updated.bells.active, false);
  assert.equal(getMatchingPresetId(updated), 'rain_forest');

  // Modifying active set clears exact preset match
  updated.bells = { ...updated.bells, active: true };
  assert.equal(getMatchingPresetId(updated), null);
});

test('custom minutes validation clamps safely between 1 and 180', () => {
  assert.equal(clampCustomMinutes('0'), null);
  assert.equal(clampCustomMinutes('-5'), null);
  assert.equal(clampCustomMinutes('abc'), null);
  assert.equal(clampCustomMinutes('12'), 12);
  assert.equal(clampCustomMinutes('240'), 180);
});
