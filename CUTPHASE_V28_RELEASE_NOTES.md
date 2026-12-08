# Cut Phase v28 — input speed + rotating conditioning

## What changed
- **Quick set logging:** per-exercise weight, reps and optional RIR are visible without opening the full set editor. Values start from the latest recorded set when available; one tap logs an actual set, keeps weight/reps for the next entry and clears RIR. Optional warm-up flag is excluded from working-set progression logic. Full set editor and all previous set rows remain.
- **Running time:** accept MM:SS or MM.SS (for example 27:03 or 27.03), store decimal minutes internally, and print newly recorded times as MM:SS. Existing duration records are not reinterpreted or rewritten.
- **Workout date:** editable separately from planned training day; previously saved date is retained when re-opening the record.
- **Weekly variation:** Monday rope intervals rotate through 40/20, Tabata 20/10, and 30/30; Tuesday functional circuits rotate within one exercise area; Friday cycles through 10-minute AMRAP, 10-minute EMOM, 8-minute Tabata and a second AMRAP, with on-screen movement cues and optional pre-session swap.
- **Integrity:** original Friday AMRAP becomes a preserved legacy variant when an older active workout already contains data. New week variations attach to new workouts, not to historical records.
- **Consistency:** Weekend runs use the run tracker rather than duplicate kilometre/minute exercise rows; set-grid columns corrected; offline cache versioned.

## Continuity
- No history reset, no localStorage-key migration, no change to cloud password settings, no sign-in changes.
- Existing workout data stays on the same device/browser. Export a backup routinely, especially before clearing browser site data.
- A *new* Friday workout receives its current rotation after using **Start New Workout**; never press New Workout before saving the current session to history.

## Testing performed
- GitHub branch inspected; main inline script and addon both syntax-validated.
- Confirmed build worker includes addon, service worker pre-caches it, and 12-week strength plan remains.
- Browser-based authenticated end-to-end test and Cloudflare production deployment status must be verified after merge.
