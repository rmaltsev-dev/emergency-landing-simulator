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
