import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('forced-colors gives the board contrasting fills and keeps its markers', () => {
  const forced = css.split('@media (forced-colors: active) {')[1];
  assert.ok(forced);
  assert.match(forced, /\.cell, \.swatch\s*\{[^}]*forced-color-adjust: none;[^}]*background: Canvas;/);
  assert.match(forced, /\[data-state="ship"\][^{]+\{[^}]*background: CanvasText;/);
  assert.match(forced, /\.cell\[data-state="hit"\]\s*\{[^}]*background: Canvas;/);
  assert.match(forced, /\[data-state="hit"\]::after,[^{]*\[data-state="sunk"\]::after[^{]+\{[^}]*color: currentColor;/);
  assert.match(forced, /\[data-state="miss"\]::after[^{]+\{[^}]*background: CanvasText;/);
  assert.match(forced, /\.cell\.preview-ok\s*\{[^}]*border:[^;]*dashed/);
  assert.match(forced, /\.cell\.preview-bad\s*\{[^}]*border:[^;]*dotted currentColor;/);
});

test('ignored-shot status stays in the viewport without blocking the board', () => {
  assert.match(html, /<p\b[^>]*id="shot-hint"[^>]*role="status"[^>]*><\/p>/);
  assert.match(css, /\.shot-hint\s*\{[^}]*position: fixed;[^}]*bottom:[^;]+;[^}]*pointer-events: none;/);
});
