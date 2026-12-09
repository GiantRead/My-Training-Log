# Cut Phase v29 — freestyle-first training log

## User feedback addressed
The original prescribed exercise grid was too busy and required too much input to record workouts that depart from the planned exercises. This release makes **Fast / freestyle log** the default within the workout log, while retaining a **Show full programme** toggle and all existing exercise editors, history and artwork.

## Changes
- Type or select any movement and enter only the actual load, repetitions and optional RIR; tap **Log completed set**. Previous logged load/reps are reused for that movement, with RIR cleared.
- Optional **Warm-up** checkbox marks lighter sets so they are excluded from working-set progression calculations.
- Optional **Superset with previous movement** annotation allows real supersets to be captured rather than buried in session feedback.
- One-tap undo in the active draft, compact actual sets listing, exercise suggestions from history and a **same movement again** shortcut.
- Freestyle reports omit unperformed prescribed exercises and show new ad hoc movements without misleading 1–30 rep targets.
- Short daily power/athletic challenge hints aligned with strength + hypertrophy + explosive power + half-marathon goals.
- Existing **Show full programme** restores the detailed tracker and planned prescriptions.
- No shift/relabeling of weekday workouts. No migration or deletion of any localStorage history.
- Cloudflare build + offline service worker include the new script.

## Important use
- On the first screen, use **Fast / freestyle log** or **Show full programme** to choose between simple free-form logging and the old detailed experience.
- **Save workout** remains at the bottom. The app autosaves your active draft locally; saved History is preserved.
- Existing sets in the browser are not moved, but from now on ad hoc exercises can be recorded as actual sets, and correctly exported.
- Export a JSON backup before clearing browser data.

## Checks
The original inline JS, v28 addon and v29 addon passed JavaScript parsing; script order, offline cache and build asset inclusion were verified. No authenticated Cloudflare end-to-end browser test was performed.
