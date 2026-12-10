# Cut Phase v33 — performance training update
Updated December 2026. Based on the user's actual gym and run reports rather than generic starter weights.

## Principles
- **Goal:** superhero physique (muscle + fat loss), maximal strength maintenance/progression, explosive athleticism, sub-two-hour half marathon in February 2027.
- Five weekday sessions in a **60-minute** target; Saturday recovery; weekend long run.
- Explosive quality on each weekday (fast push-ups Monday/Thursday, Tuesday athletic circuit, Wednesday vertical jumps, Friday box jumps). Avoid all-out impact work every day.
- Heavy working sets and denser upper-body supersets, not unnecessary warm-up or duplicate accessory volume.
- **No compulsory RIR entry.** Log weights and reps. Easy-to-understand workout prescriptions; no new UI modes.
- Keep busy CityFitness practical: use one equipment area; no bands, trap bar or SkiErg.
- Performance-led progression, while running volume increases deliberately rather than abruptly.

## Revised workouts

| Day | Key programming |
|---|---|
| Monday | Explosive push-ups 2×4–5. Bench 150 kg×2–3 top; 135–140 kg×4–6×2 back-off. BW pull-ups 3×8–10. 46 kg/hand incline DB 3×12–15, 40 kg rows 3×8–12, 12–14 kg lateral raises 3×15–20. Weekly battle-rope intervals. |
| Tuesday | Quality 30–35-minute run: 5 min easy; 3×6 min ~5:20–5:35/km with 2-min easy recovery; 5 min easy. 12-min rotating functional circuit, 3 full rounds logged with existing +1 timer. Abs 3 cable crunch + 2 hanging knee-raise sets. |
| Wednesday | Hip/face-pull preparation, vertical jumps 3×3. Preferred wide-stance, narrow-grip straight-bar deadlift ramp 60×5, 100×3, 120×2 then 140×3×3; build reps toward 3×5. Chest-supported row ~80–90 kg 3×6–8; pulldown ~70–75 kg 3×12–15. Cable rear-delt fly 7.5 kg/side and rope curls 30 kg ×8–10 for three rounds. Cable crunch 2×12–15. |
| Thursday | Explosive push-ups 2×4–5 (fast push press alternative). DB OHP 34 kg/hand 4×8–10, weighted pull-ups +12–16 kg 3×6–8 or BW, lateral raises 3×15–20, close-grip push-ups 2×8–15. **20 min easy, conversational run** retained. |
| Friday | Box jumps 3×3 only with stable landing and safe way down; 102 cm benchmark optional (not a working prescription). Angled leg press around 360 kg 3×6–10. Rotating AMRAP/EMOM/Tabata remains. Bulgarian split squats, standing calf raises and reverse crunches. |
| Weekend | Saturday easy/recovery. Long run starts with consolidating completed **11 km** rather than old 8–9 km beginner target; progression through 12, 13, lighter 10–11, 14, 15, 16, lighter 12–13, 17, 18 and taper. Race distance only if the race is scheduled and athlete is ready. |

## Time + history protections
- Main programme `D` updated using original exercise names whenever possible so historic records and suggested loads continue to match. `Straight-bar deadlift` retains its identifier; only its planned technique is now the preferred wider stance.
- `stepSource` and exercise group labels updated to match new scheduled exercise blocks.
- Old **empty** exercise rows (e.g. now-optional leg curl / Thursday DB row) are hidden in the active workout, not deleted. Old rows containing logged sets/comments remain accessible as previous-programme material.
- Original saved `S.history`, workout dates, active set logs, backup, graphical theme, collapsible workout overview, run tracker, all timers, Tuesday +1 counter, Friday rotations and service worker behavior are retained.
- 12-week `BLOCK_RUNS` is manually selected using the app's existing week picker, **not automatically advanced**. Actual race date and recovery may require adjusting the taper.
- Offline cache updated to `mtl-v33-performance-block` so the revised plan can refresh on devices.
- If changing an existing workout, export the backup before clearing the browser's data.

## Integration tests
Static validation covers JavaScript parsing of main and three existing addons; presence of mapped exercises, weekly running targets and existing interval interfaces, no destructive data reset, and preservation of approved artwork, dropdown overview and running log. Password-protected Cloudflare build and live iPhone rendering were not independently accessible in this session.
