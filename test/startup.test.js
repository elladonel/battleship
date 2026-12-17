import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

class Element extends EventTarget {
  dataset = {};
  children = [];
  classList = { toggle() {} };
  textContent = '';

  append(element) { this.children.push(element); }
  setAttribute() {}
  removeAttribute(name) { delete this[name]; }
  focus() {}
  closest() { return this.tag === 'button' && !this.disabled ? this : null; }
  click() {
    if (!this.disabled) this.dispatchEvent(new Event('click'));
  }
}

function setupDocument(t) {
  const elements = new Map();
  const document = Object.assign(new EventTarget(), {
    createElement: () => new Element(),
    getElementById(id) {
      if (!elements.has(id)) {
        const [, tag, attributes] = html.match(new RegExp('<(button|select) id="' + id + '"([^>]*)>')) ?? [];
        elements.set(id, Object.assign(new Element(), { id, tag, disabled: /\bdisabled\b/.test(attributes ?? '') }));
      }
      return elements.get(id);
    },
  });
  globalThis.document = document;
  t.after(() => { delete globalThis.document; });

  const find = id => document.getElementById(id);
  const [, handler] = html.match(/<section id="game-controls"[^>]*onclick="([^"]+)"/) ?? [];
  assert.ok(handler);
  const command = find('game-controls');
  command.querySelector = selector => find(selector.slice(1));
  command.onclick = new Function('event', handler);
  return { find, command, earlyClick: id => command.onclick({ target: find(id) }) };
}

test('startup queues Rotate and Randomize and guards unavailable controls', async t => {
  const { find, command, earlyClick } = setupDocument(t);
  for (const id of ['clear', 'start', 'difficulty']) {
    assert.equal(find(id).disabled, true);
    earlyClick(id);
  }
  assert.equal(command.dataset.queuedActions, undefined);
  earlyClick('rotate');
  earlyClick('randomize');
  assert.equal(find('instruction').textContent, 'Setup action queued.');
  const grid = find('player-grid');
  assert.equal(grid.children.length, 0);

  await import('../src/ui.js');

  const occupied = () => grid.children.filter(cell => cell.dataset.state === 'ship').length;
  assert.equal(occupied(), 17);
  assert.equal(find('rotate').textContent, 'Rotate: Vertical');
  for (const id of ['clear', 'start', 'difficulty']) assert.equal(find(id).disabled, false);
  assert.equal(command.onclick, undefined);
  assert.equal(command.dataset.queuedActions, undefined);
  find('clear').click();
  assert.equal(occupied(), 0);
  find('randomize').click();
  assert.equal(occupied(), 17);
});

test('queued Rotate after Randomize still applies to manual placement after Clear', async t => {
  const { find, earlyClick } = setupDocument(t);
  earlyClick('randomize');
  earlyClick('rotate');
  await import('../src/ui.js?randomize-then-rotate');

  const rotate = find('rotate');
  assert.equal(rotate.disabled, true);
  assert.equal(rotate.textContent, 'Rotate: Vertical');
  find('clear').click();
  const cells = find('player-grid').children.filter(cell => cell.dataset.cell !== undefined);
  cells[0].click();
  assert.deepEqual(cells.filter(cell => cell.dataset.state === 'ship').map(cell => cell.dataset.cell),
    [0, 10, 20, 30, 40]);
});

test('queued New game resets in order, and placement updates the atomic live region', async t => {
  const { find, earlyClick } = setupDocument(t);
  assert.match(html, /<div role="status" aria-live="polite" aria-atomic="true">\s*<h2 id="status"[^>]*>[^<]*<\/h2>\s*<p id="instruction">/);
  earlyClick('rotate');
  earlyClick('randomize');
  earlyClick('restart');
  await import('../src/ui.js?manual-placement');

  assert.equal(find('rotate').textContent, 'Rotate: Horizontal');
  const cells = find('player-grid').children.filter(cell => cell.dataset.cell !== undefined);
  assert.equal(cells.filter(cell => cell.dataset.state === 'ship').length, 0);
  assert.match(find('instruction').textContent, /Devin Cloud \(5\)/);
  cells[0].click();
  assert.match(find('instruction').textContent, /Devin Desktop \(4\)/);
});

test('New game preserves the selected difficulty, including when queued', async t => {
  const { find, earlyClick } = setupDocument(t);
  const difficulty = find('difficulty');
  difficulty.value = 'hard';
  earlyClick('restart');
  await import('../src/ui.js?restart-difficulty');
  assert.equal(difficulty.value, 'hard');

  for (const value of ['hard', 'easy']) {
    difficulty.value = value;
    find('randomize').click();
    find('start').click();
    assert.equal(find('setup-controls').hidden, true);
    find('restart').click();
    assert.equal(find('setup-controls').hidden, false);
    assert.equal(difficulty.value, value);
  }
});
