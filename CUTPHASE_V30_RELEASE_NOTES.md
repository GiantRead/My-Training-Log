# Cut Phase v30 — One-screen usability cleanup

## Intent
Restore the established Cut Phase workflow. The user did **not** request a Freestyle mode. Keep the existing six-day programme, collapsible mission overview, approved original art, timer, rotating weekly conditioning, and local workout history. Make the existing log extremely quick and less busy.

## Visible UI
- **Freestyle mode removed** completely from the compiled app. The obsolete `cutphase-freestyle-v29.js` source file is deleted; it is not loaded or cached.
- Exactly **one workout log**: planned exercise cards, with optional user-added movements in the same list.
- Each card shows name/target, simple last-session benchmark, **Weight**, **Reps**, a **Log set** button, consistent **Mark done**, and **Undo** only after a set exists.
- Actual set records are created by tapping **Log set**. Weight and reps are reused when available. The list auto-marks an exercise complete when its prescribed number of working sets is recorded, but manual completion remains possible.
- **No RIR entry required**. RIR remains available only in the collapsed detailed set editor.
- **Notes · swap · edit sets** are grouped under one collapsed disclosure for each exercise; original editing, previous records and notes are retained.
- **Jump to exercise** and **+ Add exercise** appear at the top of the list. Add can accept any typed movement or suggestions based on recent history; it does not open a separate logging mode.
- Run tracker shows primary running distance/time/pace/effort, with walking, terrain, recovery and prior-run chart collapsed until needed.
- The large 60-minute clock is visually compact, retaining all controls and background timer behaviour.
- Exercise colours are muted emerald/neutral for visual hierarchy. Existing artwork remains unchanged. Collapsible **Mission Briefing** is retained.

## Data integrity and operation
- **No migration, deletion or rewrite** of saved history, workout day offset, or timers.
- Existing exercises entered through the old Freestyle interface are still present as normal optional exercises in the active workout and History.
- Copied reports omit empty/unperformed exercises once the session contains actual training or notes; they retain recorded sets and free-text feedback.
- Cloudflare build assets and offline service worker updated; caching version changed.
- Export a JSON backup from the app before clearing any browser data.

## Verification
Static JavaScript syntax, script loading order, required DOM IDs/functions, asset build inclusion, offline cache references, and preservation of old data schema should be checked before merge. The app is password-protected; authenticated Cloudflare/browser testing may require the user to verify after deployment.
