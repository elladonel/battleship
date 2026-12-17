import assert from 'node:assert/strict';
import test from 'node:test';
import { createPlacementPreview } from '../src/placement-preview.js';

test('placement preview follows the latest pointer or keyboard activity', () => {
  const preview = createPlacementPreview();
  assert.equal(preview.cell, null);
  preview.update('pointer', 8);
  preview.update('keyboard', 0);
  assert.equal(preview.cell, 0);
  preview.update('pointer', 8);
  assert.equal(preview.cell, 8);
  preview.update('pointer', null);
  assert.equal(preview.cell, 0);
  preview.update('keyboard', null);
  assert.equal(preview.cell, null);
});
