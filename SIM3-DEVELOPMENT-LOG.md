# SIM3 development log

## 2026-12-02 — Preview 27 beta baseline

Source checkpoint: `aff90faed2399a1026c0906b70598bea98d76bbd` (Preview 27: consistent landing commands for all packages).

### Confirmed commit history
- Preview 24: clean trials and improved parachute controls and graphics.
- Preview 25: independent expandable trial history records.
- Preview 26: fixed destination environments and centralized landing controls.
- Preview 27: consistent landing commands for all packages.

### Design constraints
- Keep SIM1 and SIM2 separate and unchanged.
- Maintain scientifically defensible landing outcomes and useful evidence for student engineering proposals.
- Preserve current trial state when inspecting prior trials.

### Outstanding verification
- Teacher is testing Preview 27 in browser; results pending.
- Verify all six equipment packages, destination environments, fuel exhaustion, equipment failure, crew outcomes, and trial history.
- Confirm public beta URL and whether it is version-pinned before distributing.
- Record browser/device, destination, equipment, steps, expected versus actual behavior, and reproducibility for each bug.
- Verify teacher reference manual against current implementation.

### Change tracking
For each subsequent preview, record source commit, changes, test evidence, known issues, and next steps. Distinguish reported behavior from independently verified results. Keep beta baseline available while development proceeds.

## 2026-12-02 — Preview 28

- Teacher reported that adjusting parachute altitude by single increments was too slow.
- Added explicit minus/plus buttons and retained editable numeric fields for parachute, airbag and sky crane altitudes. Added range guidance and empty-field checks for airbag and crane.
- Source checkpoint: `d2e3aaeec13c8b06a8135e1ceddf49d98888e472`.
- Preview 27 HTML unchanged; Preview 28 is a separate file.
- Pending browser test: select existing altitude, type 100, verify increment/decrement, run mission, confirm recorded deployment command. Check range and empty values.

## 2026-12-02 — Preview 29

- Teacher confirmed altitude entry improvement; reported confusing optional parachute checkbox and deceptively gentle-looking final approach.
- Removed parachute checkbox and references; deployment automatic at selected altitude for chute-equipped packages with usable atmosphere.
- Canopy drawing explicitly recognizes inflating/open/damaged/torn states.
- Added fixed-scale 150 m approach inset with live vertical speed and capped proportional velocity arrow; retains existing touchdown severity graphics and physics.
- Source checkpoint: `48f3bfbbed93542cc8c85a7f3acecf652accacc1`.
- Pending live browser verification: package F Earth, early/late deployment, vacuum destination, torn canopy, final approach at different replay speeds, hard versus safe touchdown. Preview 27 and 28 unchanged.

## 2026-12-02 — Preview 30

- Teacher reported duplicate A menu option and missing parachute package; requested Earth as initial control destination.
- Source inspection confirmed all six package definitions intact and previous startup explicitly selected Mars. Duplicate menu symptom not reproduced independently.
- Clear both select elements before populating; explicitly populate A–F from existing package definitions. Default to Earth (index 0) and package A.
- Source checkpoint: `c66350a533f6d13e53c9ab4ad7b3b7aabd6dda0c`.
- Pending live browser verification: fresh load Earth, exactly six unique package options, select B and F and verify parachute commands. Earlier previews unchanged.

## 2026-12-07 — Classroom beta release

- Teacher authorized publication ahead of Tuesday classroom use. Informal beta feedback: 2 of 10 testers landed successfully; one advanced student remained engaged despite unsuccessful landing. Attempt counts, destinations and success criteria not documented.
- Created `sim3-classroom.html` from Preview 30 with classroom beta labeling only; source commit `810f2c8a71fb8487f45a2e3341d31a88a3ada546`.
- Student URL: https://rmaltsev-dev.github.io/emergency-landing-simulator/sim3-classroom.html
- Monday priorities: verify live deployment, reproduce successful Earth and assigned-destination landing plans, document equipment limitations, check history and exports, and fix only classroom-blocking bugs. Keep teacher solutions separate from public student-facing materials.
- Classroom beta is not a claim of completed physics validation. Earlier previews preserved.

### Classroom beta UI refinement
- Hide native number-input spinner arrows on altitude selectors; retain direct typing and explicit minus/plus buttons. CSS-only change, no physics changes.
- Source commit `3a616047140e45e2140a0278cbef9825cef8baba`. Student URL unchanged. Live browser verification pending.

### Classroom beta — persistent lander detail
- Teacher requested permanent close-up rather than transient trajectory overlay; praised existing graphs.
- Separate synchronized canvas shows lander equipment and velocity throughout descent, switches to 150 m approach scale and retains touchdown rendering. Removed overlapping inset. Existing replay speeds, graphs and physics unchanged.
- Altitude fields changed to text with decimal keyboard hint, retaining explicit +/- buttons and mission-time validation to eliminate native hover spinners.
- Source commit `c1b14062f073227c50314b9b1c5ab91a735c994a`. Live browser verification pending, including narrow screens, touchdown rendering and numeric entry.

### Classroom release — final results presentation
- Added default vertical velocity versus time graph with shared event markers; retained flight g-load and contact-stage graphs.
- Added measured/modelled touchdown load comparison against existing 4 g and 8 g thresholds. No suggested touchdown speed or burn plan added, per teacher direction.
- Suppressed duplicate impact banner in detail canvas to preserve telemetry readability; main canvas retains outcome banner.
- Source commit `82f94b45084e621ef7b4de248775b56931a638a6`. No physics changes. Live browser and systematic landing validation remain pending; student URL unchanged.

- Classroom results panel now independently scrolls vertically, with maximum height 720 px or 75% of viewport height, whichever is smaller; keyboard focus supported. Graphs and physics unchanged. Commit `3ab019fcfff143fedb0e7a9c617362b0180c2619`. Browser verification pending.

- Detailed Mission Analysis graph now has horizontal scrolling and duration-dependent canvas width (commit `57014f149986df4a62e30d63fdf2ee0ff3ec6f85`).
- Moved Mission Analysis directly below landing controls, expanded by default; flight crew load also open by default, other outcome sections independently collapsible. Removed outer vertical scroll limit to avoid nested scrolling. Commit `8680d576e1f5ebe57be8ef3682f25e06fe84872e`. Physics unchanged; browser verification pending.
