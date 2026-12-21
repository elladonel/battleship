# Bug log

## Summary

All 15 bugs below are fixed and live on [GitHub Pages](https://elladonel.github.io/battleship/).

| Bug | Problem | Fix |
| --- | --- | --- |
| [BUG-001](#bug-001--missing-favicon-on-github-pages) | Missing favicon (404) | [PR #3](https://github.com/elladonel/battleship/pull/3) |
| [BUG-002](#bug-002--shot-on-i1-not-recalled) | Unintended shots from keyboard or mid-turn input | [PR #4](https://github.com/elladonel/battleship/pull/4) |
| [BUG-003](#bug-003--no-restart-during-play) | No restart during play | [PR #4](https://github.com/elladonel/battleship/pull/4) |
| [BUG-004](#bug-004--arrow-keys-do-not-navigate-until-a-board-cell-has-focus) | Arrow keys ignored until a cell has focus | [PR #4](https://github.com/elladonel/battleship/pull/4) |
| [BUG-005](#bug-005--ignored-target-clicks-have-no-explanation) | Ignored clicks give no feedback | [PR #4](https://github.com/elladonel/battleship/pull/4) |
| [BUG-006](#bug-006--clicking-cals-board-traps-arrow-navigation-during-battle) | Arrow navigation trapped on Cal's board | [PR #6](https://github.com/elladonel/battleship/pull/6) |
| [BUG-007](#bug-007--placement-preview-stays-visible-after-the-pointer-leaves-a-cell) | Stale placement preview | [PR #6](https://github.com/elladonel/battleship/pull/6) |
| [BUG-008](#bug-008--ships-disappear-in-forced-colors-mode) | Ships invisible in forced-colors mode | [PR #7](https://github.com/elladonel/battleship/pull/7) |
| [BUG-009](#bug-009--ignored-shot-hint-appears-below-the-viewport-on-landscape-phones) | Hint off-screen on landscape phones | [PR #7](https://github.com/elladonel/battleship/pull/7) |
| [BUG-010](#bug-010--randomize-drops-clicks-while-the-page-loads) | Randomize click lost while loading | [PR #10](https://github.com/elladonel/battleship/pull/10) |
| [BUG-011](#bug-011--the-next-ship-is-not-announced-during-manual-placement) | Next ship not announced to screen readers | [PR #12](https://github.com/elladonel/battleship/pull/12) |
| [BUG-012](#bug-012--setup-controls-can-lose-input-before-the-game-loads) | Setup clicks lost while loading | [PR #12](https://github.com/elladonel/battleship/pull/12) |
| [BUG-013](#bug-013--restarting-a-match-resets-the-selected-difficulty) | Restart resets difficulty | [PR #14](https://github.com/elladonel/battleship/pull/14) |
| [BUG-014](#bug-014--status-and-shot-log-emoji-appear-blank-in-safari) | Blank emoji in Safari | [PR #17](https://github.com/elladonel/battleship/pull/17) |
| [BUG-015](#bug-015--two-digit-shot-log-numbers-are-clipped-in-safari) | Clipped shot-log numbers in Safari | [PR #17](https://github.com/elladonel/battleship/pull/17) |

## Playtest notes

The first Cal vs Devin release (`1a659f0`, [PR #2](https://github.com/elladonel/battleship/pull/2)) was checked on GitHub Pages in Chrome:
one Cal win on Easy and one Devin win each on Easy and Hard. Both end banners
matched the winner. Each sinking report named the correct ship and side, and
only that ship's tag was crossed out on its final hit. Play again reset both
boards, all ten tags, and both shot reports after each game. No gameplay bugs
were reproduced in these checks.

## Bugs

### BUG-001 — Missing favicon on GitHub Pages

- **Status:** Fixed — live (deployed 2026-12-17, verified on https://elladonel.github.io/battleship/)
- **Observed:** Chrome logs a 404 for `/favicon.ico`. Gameplay is unaffected.
- **Steps to reproduce:** Open Chrome DevTools, then hard-refresh the
  [live game](https://elladonel.github.io/battleship/) with the cache disabled.
  Look for the failed `/favicon.ico` request in Network.
- **Root cause:** The game does not declare a favicon, so Chrome requests the
  default `/favicon.ico` at the site root. GitHub Pages returns HTTP 404 for it.
- **Fix:** Declare an inline SVG favicon in `index.html` so Chrome can display
  the icon without requesting the missing root favicon.
- **PR/commit:** [PR #3](https://github.com/elladonel/battleship/pull/3).

### BUG-002 — Shot on I1 not recalled

- **Status:** Fixed for the reproduced input paths; the input behind the
  reported I1 shot is unknown.
- **Observed:** The player saw a hit marker at I1 on Devin’s board but did not
  remember clicking that square. The screenshot shows board state, not which
  input fired the shot. The game does not record that input.
- **Steps to reproduce:** Before the fix, start a game and press Enter or
  Space without tabbing to the target board: the game fires at A1. To fire at
  I1 without clicking it, focus I1 with the arrow keys and press Enter or
  Space. In Chrome, an Enter repeat could fire on a different focused cell,
  and pressing Space or the pointer on a fresh cell during Devin’s turn and
  releasing after that turn could fire. R and the arrows alone, a double-click
  on the same cell, and a completed click during Devin’s turn did not fire an
  extra shot. A touch tap fired once.
- **Root cause:** Start automatically focused A1, and the browser’s native
  button activation sent keyboard input through the same click handler as
  pointer input. That handler checked the turn only when the click arrived,
  not when the press began. These paths cannot tell us how the reported I1
  shot was fired.
- **Fix:** Focus the turn heading after Start, so keyboard players Tab to
  the target board before firing. Ignore key repeats and activations that
  start during Devin’s turn, while preserving intentional keyboard, mouse,
  and touch shots. The visible shot logs let players review both sides’
  coordinates and outcomes, newest first, and clear on Play again. They do
  not record input method or recover earlier games.
- **PR/commit:** [PR #4](https://github.com/elladonel/battleship/pull/4).

### BUG-003 — No restart during play

- **Status:** Fixed — live (deployed 2026-12-17, verified on https://elladonel.github.io/battleship/)
- **Observed:** The player could not restart until the match ended.
- **Steps to reproduce:** Start a match and look for a restart control on
  either turn. Before the fix it appears only after the match ends.
- **Root cause:** The UI hid the restart button in every phase except game over.
- **Fix:** Show **New game** throughout setup and play, including during
  Devin’s turn, and keep **Play again** at game over. Restart cancels the
  pending Devin response and resets the boards, trackers, AI, logs, and messages.
- **PR/commit:** [PR #4](https://github.com/elladonel/battleship/pull/4).

### BUG-004 — Arrow keys do not navigate until a board cell has focus

- **Status:** Fixed — live (deployed 2026-12-17, verified on https://elladonel.github.io/battleship/)
- **Observed:** The player reported that arrow keys did not move around the board.
- **Steps to reproduce:** In Chrome, hover over Cal’s board during setup
  without clicking or tabbing to it, then press an arrow key. On the BUG-002
  branch before this fix, the same happened immediately after clicking
  **Start game**. After clicking a board cell, arrows worked and focus
  stayed on the board while Devin took its turn.
- **Root cause:** The arrow handler listened only on the board, so key
  events from a focused control or the turn heading did not reach it.
  Hovering alone did not focus a cell. We did not observe focus being lost
  during a turn.
- **Fix:** Route arrows to the active board from a focused cell, from the
  turn heading, or from a hovered cell when focus remains on the page or
  on a setup button. Moving shows a focus ring and does not fire.
- **PR/commit:** [PR #4](https://github.com/elladonel/battleship/pull/4).

### BUG-005 — Ignored target clicks have no explanation

- **Status:** Fixed — live (deployed 2026-12-17, verified on https://elladonel.github.io/battleship/)
- **Observed:** The player reported that sometimes clicking a square appeared
  to highlight only its outline.
- **Steps to reproduce:** Fire, then click another target during Devin’s turn.
  Once your turn returns, click an already-shot target. Neither click fires.
- **Root cause:** Unavailable target cells were still focusable and ignored
  clicks without feedback. Chrome reproduced focus without firing, but did
  not show an outline after a mouse-only click; it showed the focus ring
  after keyboard navigation. The exact visual the player saw is unverified.
- **Fix:** Show a brief hint by the target board when a shot is ignored,
  use a not-allowed cursor on unavailable cells, and keep the focus ring
  tied to `:focus-visible` so keyboard navigation remains visible.
- **PR/commit:** [PR #4](https://github.com/elladonel/battleship/pull/4).

### BUG-006 — Clicking Cal’s board traps arrow navigation during battle

- **Status:** Fixed — live (deployed 2026-12-17, verified on https://elladonel.github.io/battleship/)
- **Observed:** Playtest PT-01 (session `devin-9c8d17578cee447fae0b9c5b5cabe653`).
  Right focuses Cal’s unavailable G3; Enter fires no shot.
- **Steps to reproduce:** Randomize, start the game, click Cal’s F3, then
  press Right and Enter.
- **Root cause:** A click could focus a Cal cell and give it a tab stop
  during battle. Its local arrow handler then kept focus on that board.
- **Fix:** Cal cells do not retain click focus or gain a tab stop during
  battle. Arrows from a focused Cal cell redirect to Devin’s last focused
  square. Placement and post-game inspection still use local navigation.
- **PR/commit:** [PR #6](https://github.com/elladonel/battleship/pull/6).

### BUG-007 — Placement preview stays visible after the pointer leaves a cell

- **Status:** Fixed — live (deployed 2026-12-17, verified on https://elladonel.github.io/battleship/)
- **Observed:** Playtest PT-02 (session `devin-9c8d17578cee447fae0b9c5b5cabe653`).
  A green preview stays on the column label, or a red preview stays
  after mouse placement when pointing at Randomize.
- **Steps to reproduce:** Hover Cal’s A1, then move onto the A column heading.
  Separately, click A1 to place Devin Cloud and move to Randomize without clicking.
- **Root cause:** The pointer preview cleared only when leaving the grid,
  not a cell. After a mouse placement, the preview could fall back to the
  clicked cell’s recorded focus as if it were keyboard focus.
- **Fix:** Clear the pointer preview on cell exit and keep keyboard previews
  separate from mouse placement.
- **PR/commit:** [PR #6](https://github.com/elladonel/battleship/pull/6).

### BUG-008 — Ships disappear in forced-colors mode

- **Status:** Fixed — live (deployed 2026-12-17, verified on https://elladonel.github.io/battleship/)
- **Observed:** Playtest PT-03 (session `devin-9c8d17578cee447fae0b9c5b5cabe653`).
  Cal’s fleet looked empty after Randomize in forced-colors mode.
- **Steps to reproduce:** Randomize, then emulate `forced-colors: active` in
  Chrome’s Rendering panel. Compare an occupied square with an empty one.
- **Root cause:** Forced-colors mapped both button backgrounds to the same
  system color; the game relied on those backgrounds to distinguish ships.
- **Fix:** Use contrasting system colors for board states and the legend.
  Keep visible hit, miss and sink markers and give valid and invalid
  placement previews different borders.
- **PR/commit:** [PR #7](https://github.com/elladonel/battleship/pull/7).

### BUG-009 — Ignored-shot hint appears below the viewport on landscape phones

- **Status:** Fixed — live (deployed 2026-12-17, verified on https://elladonel.github.io/battleship/)
- **Observed:** Playtest PT-04 (session `devin-9c8d17578cee447fae0b9c5b5cabe653`).
  “Already shot there.” appeared below the viewport and expired before the
  player could scroll to it.
- **Steps to reproduce:** At 667 × 375, start a game, scroll to the top of
  Devin’s grid, tap A1, wait for Devin’s turn, then tap A1 again.
- **Root cause:** The hint was in normal page flow below all ten grid rows,
  and it cleared after 2.2 seconds.
- **Fix:** Keep the live status message in a viewport-fixed, non-interactive
  toast for 4.5 seconds.
- **PR/commit:** [PR #7](https://github.com/elladonel/battleship/pull/7).

### BUG-010 — Randomize drops clicks while the page loads

- **Status:** Fixed — live (deployed 2026-12-17, verified on https://elladonel.github.io/battleship/)
- **Observed:** Round-three playtest PT-05. Randomize looked enabled but an
  early click left Cal’s fleet empty once the grids appeared.
- **Steps to reproduce:** Disable cache, throttle to 500 kbps and 2,000 ms
  latency, hard-refresh, and click Randomize before the grids appear.
- **Root cause:** HTML showed an enabled Randomize button before the deferred
  UI module built the grids and registered the click handler.
- **Fix:** Queue the click on the button immediately, show “Randomize queued…”,
  then place the fleet once initialization finishes.
- **PR/commit:** [PR #10](https://github.com/elladonel/battleship/pull/10).

### BUG-011 — The next ship is not announced during manual placement

- **Status:** Fixed — live (deployed 2026-12-17, verified on https://elladonel.github.io/battleship/)
- **Observed:** Round-four playtest PT-06. Tab to Cal’s A1 and press Enter to
  place Devin Cloud. “Devin Desktop (4)” appears only in the instruction text.
- **Root cause:** The live region contained the setup heading, which stayed
  unchanged, but not the instruction, which identifies the next ship.
- **Fix:** Put the heading and instruction in one atomic, polite status region
  so changes include the next ship’s name and length. Verified in Chrome’s
  accessibility tree, not with a screen reader.
- **PR/commit:** [PR #12](https://github.com/elladonel/battleship/pull/12).

### BUG-012 — Setup controls can lose input before the game loads

- **Status:** Fixed — live (deployed 2026-12-17, verified on https://elladonel.github.io/battleship/)
- **Observed:** Round-four playtest PT-07. Disable cache, throttle to 500 kbps
  and 2,000 ms latency, hard-refresh, and click Rotate before the grids
  appear. The click reaches the button but rotation stays Horizontal.
- **Root cause:** The HTML controls appeared before the deferred UI module
  registered their handlers; only Randomize had startup handling.
- **Fix:** Show “Loading game…” and use one startup handler to queue enabled
  setup buttons with visible feedback. Replay them in order once the boards
  and listeners are ready. Controls that cannot be used yet are disabled.
- **Controls checked:** Rotate queued and the first ship placed vertically;
  Randomize queued and placed all five ships without a second click; New
  game queued and reset earlier actions; Clear and Start game stayed disabled
  while loading and became available after fleet placement; difficulty
  stayed disabled while loading and was selectable once the boards appeared.
- **PR/commit:** [PR #12](https://github.com/elladonel/battleship/pull/12).

### BUG-013 — Restarting a match resets the selected difficulty

- **Status:** Fixed — live (deployed 2026-12-17, verified on https://elladonel.github.io/battleship/)
- **Observed:** Round-five playtest. Pick Hard or Easy and start a match.
  Choose New game mid-match or Play again at game over. Both revert to Normal.
- **Root cause:** The shared restart handler reset the difficulty selector
  along with the boards and AI state; Start game reads the selector.
- **Fix:** Leave the selected difficulty unchanged on restart. The next match
  creates a fresh AI at that difficulty.
- **PR/commit:** [PR #14](https://github.com/elladonel/battleship/pull/14).

### BUG-014 — Status and shot-log emoji appear blank in Safari

- **Status:** Fixed — live (deployed 2026-12-20, verified on https://elladonel.github.io/battleship/)
- **Observed:** Reported in Safari 26.6.2 on macOS 26.6.2. Fresh load,
  Randomize, Start game, then fire once and wait for Devin’s reply. The
  emoji are blank even though the adjoining text is visible.
- **Finding:** The messages contain the emoji, but CSS preferred a bundled
  COLRv1 font over the system fonts even without a color-font capability
  check. The blank rendering was not reproduced in Playwright WebKit on Linux.
- **Fix:** Prefer native emoji fonts, including Apple Color Emoji, and use
  the bundled font only when the browser declares COLRv1 support.
- **PR/commit:** [PR #17](https://github.com/elladonel/battleship/pull/17).

### BUG-015 — Two-digit shot-log numbers are clipped in Safari

- **Status:** Fixed — live (deployed 2026-12-20, verified on https://elladonel.github.io/battleship/)
- **Observed:** Reported in Safari 26.6.2 on macOS 26.6.2. After 12 or more
  shots, scroll either log past row 9. Only part of the marker is visible.
- **Root cause:** The scrollable lists put markers outside each item and
  allowed only a fixed indent. Playwright WebKit also clipped the leading
  digits in rows 10 and up.
- **Fix:** Use inside markers in both ordered lists so their full width is
  part of the scrollable content.
- **PR/commit:** [PR #17](https://github.com/elladonel/battleship/pull/17).

## Changes

### CHANGE-001 — Made default Normal difficulty more approachable

- **Status:** Adjusted — live (deployed 2026-12-20, verified on https://elladonel.github.io/battleship/)
- **Observed:** The owner chose to make Normal more approachable while
  keeping it as the default and leaving Easy and Hard unchanged.
- **Change:** When a hit follow-up is available, Normal returns to its usual
  hunt pattern 70% of the time. It keeps the hit for future turns and still
  uses only its own shot results and the lengths of remaining ships.
- **Verification:** Across 128 identical seeded fleet layouts, Normal went
  from 49.52 to 61.04 shots on average. Hard remained at 43.20 and Easy at 95.80.
- **PR/commit:** [PR #16](https://github.com/elladonel/battleship/pull/16).
