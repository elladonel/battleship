import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

class Element extends EventTarget {
  dataset = {};
  children = [];
  classList = { toggle() {} };
  textContent = '';

  append(element) { this.children.push(element); }
  setAttribute() {}
  removeAttribute(name) { delete this[name]; }
  focus() {}
}

test('an early Randomize click is honored when the UI initializes', async t => {
  const elements = new Map();
  const document = Object.assign(new EventTarget(), {
    createElement: () => new Element(),
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, new Element());
      return elements.get(id);
    },
  });
  globalThis.document = document;
  t.after(() => { delete globalThis.document; });

  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const [, handler] = html.match(/<button id="randomize"[^>]*onclick="([^"]+)"/) ?? [];
  assert.ok(handler);
  const randomize = document.getElementById('randomize');
  randomize.onclick = new Function(handler);
  randomize.onclick();
  assert.equal(randomize.textContent, 'Randomize queued…');
  const grid = document.getElementById('player-grid');
  assert.equal(grid.children.length, 0);

  await import('../src/ui.js');

  const occupied = () => grid.children.filter(cell => cell.dataset.state === 'ship').length;
  assert.equal(occupied(), 17);
  assert.equal(document.getElementById('start').disabled, false);
  assert.equal(randomize.textContent, 'Randomize');
  assert.equal(randomize.onclick, undefined);
  assert.equal(Object.prototype.hasOwnProperty.call(randomize.dataset, 'randomizeQueued'), false);
  document.getElementById('clear').dispatchEvent(new Event('click'));
  assert.equal(occupied(), 0);
  randomize.dispatchEvent(new Event('click'));
  assert.equal(occupied(), 17);
});
