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

test('a touch click after pointer leave clears the preview without restoring the tapped cell', () => {
  const preview = createPlacementPreview();
  preview.update('pointer', 7);
  preview.update('pointer', null);
  preview.update('keyboard', 7);
  preview.activate({ detail: 1, pointerType: 'touch' }, 7);
  assert.equal(preview.cell, null);
  preview.activate({ detail: 1, pointerType: 'mouse' }, 2);
  assert.equal(preview.cell, 2);
  preview.activate({ detail: 0, pointerType: '' }, 4);
  assert.equal(preview.cell, 4);
});

test('leaving a mouse-activated placement cell does not restore a keyboard preview', () => {
  const preview = createPlacementPreview();
  preview.update('keyboard', 0);
  preview.activate({ detail: 1, pointerType: 'mouse' }, 0);
  assert.equal(preview.cell, 0);
  preview.update('pointer', null);
  assert.equal(preview.cell, null);
});
