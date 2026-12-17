# Bug log

## Playtest notes

The Cal vs Devin release (`1a659f0`) was checked on GitHub Pages in Chrome:
one Cal win on Easy and one Devin win each on Easy and Hard. Both end banners
matched the winner. Each sinking report named the correct ship and side, and
only that ship's tag was crossed out on its final hit. Play again reset both
boards, all ten tags, and both shot reports after each game. No gameplay bugs
were reproduced in these checks.

## Bugs

### BUG-001 — Missing favicon on GitHub Pages

- **Status:** Fixed (pending GitHub Pages deployment)
- **Observed:** Chrome logs a 404 for `/favicon.ico`. Gameplay is unaffected.
- **Steps to reproduce:** Open Chrome DevTools, then hard-refresh the
  [live game](https://elladonel.github.io/battleship/) with the cache disabled.
  Look for the failed `/favicon.ico` request in Network.
- **Root cause:** The game does not declare a favicon, so Chrome requests the
  default `/favicon.ico` at the site root. GitHub Pages returns HTTP 404 for it.
- **Fix:** Declare an inline SVG favicon in `index.html` so Chrome can display
  the icon without requesting the missing root favicon.
- **PR/commit:** Fixed in the round-one bug-fix commit that updates this entry.
