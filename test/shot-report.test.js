import assert from 'node:assert/strict';
import test from 'node:test';
import { describeShot } from '../src/shot-report.js';

test('shot reports retain coordinates and use review-themed results', () => {
  assert.equal(describeShot({ cell: 31, kind: 'miss' }, true), 'Cal · B4 · ✅ Tests passing.');
  assert.equal(describeShot({ cell: 44, kind: 'hit' }, false), 'Devin · E5 · 🐛 Bug found!');
  assert.equal(describeShot({ cell: 4, kind: 'sunk', name: 'Legacy COBOL' }, true),
    "Cal · E1 · 🔀 PR merged. Devin's Legacy COBOL is gone.");
  assert.equal(describeShot({ cell: 0, kind: 'sunk', name: 'Devin Cloud' }, false),
    'Devin · A1 · 🔀 PR merged. Your Devin Cloud is gone.');
});
