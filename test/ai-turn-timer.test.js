import assert from 'node:assert/strict';
import test from 'node:test';
import { createAiTurnTimer } from '../src/ai-turn-timer.js';

test('canceling a pending Devin turn lets a new game schedule its own response', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const timer = createAiTurnTimer();
  const calls = [];
  timer.schedule(() => calls.push('old game'));
  t.mock.timers.tick(250);
  timer.cancel();
  timer.schedule(() => calls.push('new game'));
  t.mock.timers.tick(250);
  assert.deepEqual(calls, []);
  t.mock.timers.tick(250);
  assert.deepEqual(calls, ['new game']);
});
