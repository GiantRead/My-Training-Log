# Cut Phase v32 — decluttered workout cards

User-led visual cleanup based on Thursday's actual iPhone screenshot.

### Removed from the normal workout interface
- Redundant run-time input explanation about mm:ss and tapping Use elapsed time.
- Warm-up checkbox and its lengthy explanation on every logged set.
- Generic repeated progression paragraphs on exercise cards.
- Swap exercise/equipment dropdown, which duplicated the existing Add exercise function.
- The nested Notes dropdown, repeated "Target guidance" box, and redundant "Weight · reps · done" subtitle.

### Kept
- Thursday run heading **20 min · conversational effort**, and prescribed workout targets.
- Exercise names, target sets/reps, previous result, weight/reps entry, Log set, Mark done, Undo.
- One collapsed **Notes / edit sets** section per exercise. Opening it shows only a notes textarea and a compact optional **Edit sets** dropdown; existing saved comments remain.
- Full collapsible workout Mission Briefing overview, approved artwork, history and backup functions.
- Tuesday round counter, Friday conditioning rotations, exercise additions and running controls.
- No change to stored exercise history or training-day labels.

### Small text changes
- "Use elapsed time as running duration" → "Use timer time".
- "Record actual sets · N rows" → "Edit sets".
- Set count display simply says "N sets logged" instead of exposing old warm-up flags.

### Data compatibility
Historical warm-up flags, RIR entries and substituted movement names remain in existing records; new quick-log sets no longer ask for warm-up or RIR. No migrations or deletions to localStorage.

### Verification
Original and additive JS scripts parse; expected critical elements remain. Live authenticated Cloudflare rendering and iPhone visual appearance cannot be verified through the connected GitHub tools.
