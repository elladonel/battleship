# Cal vs Devin Battleship

Command Cal’s blue-and-gold fleet against Devin’s purple fleet. This is a single-player browser game with no accounts, backend, or official team logos.

**Play:** [Cal vs Devin Battleship](https://elladonel.github.io/battleship/)

## How to play

1. Place Cal’s five ships on its 10×10 grid (A–J, 1–10). Click or tap the first cell; ships extend right or down. Use **Rotate** or **R** to switch orientation. **Randomize** places the whole fleet, and **Clear** lets you start over.
2. Select **Easy**, **Normal** (default), or **Hard**, then choose **Start game**. Devin places its ships without showing them to you.
3. When the status says **Your commit**, fire once in Devin waters. A white dot means **Tests passing** (miss), a red × means **Bug found** (hit), and a dark outlined × means **PR merged** (sunk). Each board’s log shows the shot coordinate and names any ship that sank.
4. Sink the entire opposing fleet first to win. Choose **New game** at any time, or **Play again** after the match, to reset both fleets, shots, and AI memory without changing the selected difficulty.

| Cells | Cal fleet | Devin fleet |
| --- | --- | --- |
| 5 | Devin Cloud | Legacy COBOL |
| 4 | Devin Desktop | Dead Code |
| 3 | Devin Bots | Merge Conflict |
| 3 | Devin Security | Flaky Test |
| 2 | Devin Review | Null Pointer |

Ships can touch but cannot overlap or extend beyond an edge. No cell can be targeted twice. For keyboard play, Tab to a board, use the arrow keys to navigate, then press Enter or Space to place a ship or fire.

## How it’s built

- `src/board.js` owns fleet placement and hit/sink rules.
- `src/game.js` controls setup, alternating turns, and game over. The winner is determined before another turn can begin.
- `src/ai.js` sees only its own shots. Easy randomly picks untried cells. Normal hunts with a pattern based on the smallest ship still afloat. It often keeps hunting after a hit instead of following up immediately. When it does follow up, it favors the ends of a line; a sink clears only that ship’s hits.
- Hard scores each untried cell by how many placements of the remaining ships could cover it. It rules out known misses and sunk ships, gives extra weight to placements through unresolved hits, and randomly breaks ties.
- `src/ui.js`, `index.html`, and `styles.css` provide the boards, placement preview, shot reports, and responsive layout. The AI takes its turn after a half-second pause.

Run locally with Node.js 22+ and Python 3 (no dependencies to install):

```sh
node --test
python3 -m http.server 8000
```

Open <http://localhost:8000>. The automated tests cover placement, repeated shots, sinking, both win paths, clean game state, and AI targeting. GitHub Actions runs the same suite on PRs and deploys passing builds on pushes to `main`. Configure **Settings → Pages → Build and deployment → Source → GitHub Actions** before the first deployment.

## Playtesting and fixes

Try edge placements and overlaps; rotate near a boundary; click a target twice or during Devin’s turn; verify the named ships when they sink; win, lose, and restart; and try the touch layout on a narrow screen.

Report the steps, expected result, actual result, and browser or device. For each reproducible bug, we’ll fix it, add a regression test where possible, redeploy, and record the cause, fix, and commit in [BUGS.md](./BUGS.md).
