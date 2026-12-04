# Final motion and presentation pass — 3 December 2026

This release changes display motion and rendering work, not the trained model or numerical lap solver. Public site: https://patrickpetscavage.github.io/apex-formula-lab-AI/ .

## Reproduction and causes

The original physics replay used straight segments for position but interpolated heading. A probe at solver knots found a maximum travel-direction discontinuity of 0.27630 radians (15.83 degrees). The new probe reports 0.00010218 radians at the same small sampling interval; this remaining finite difference measures an actual continuous turn, not a position kink. The reference physics lap remains 108.59340246833439 s. Raw lap JSON is unchanged by render sampling.

Atlas trackside cameras jumped between station blocks. Atlas chase and prediction trackside cameras used previous-frame lerp state, so the view depended on frame history after seeking. Main track playback reconfigured the full car rig every frame. The main and experimental physics telemetry plots also rebuilt three Recharts graphs when the playback cursor changed, creating visible main-thread stalls. The SF-26 and batch replay containers lacked a stacking context for the shared negative-z canvas.

## Motion and camera changes

- A cached, periodic, non-uniform C2 cubic spline supplies render positions and analytic tangents/curvature. It passes through the original path stations, preserves vertical coordinates at those stations, and handles the closed seam. Non-uniform spacing matters on atlas circuits. Heading, pitch and signed wheel steering derive from that same render curve; the orientation matrix naturally handles the +/-180-degree representation boundary.
- Solver time, distance, speed, accelerations, predictions and lap durations remain source quantities. The render curve does not feed the lap solver. Interpolated positions between stations are approximate: the largest measured displacement from a straight solver segment was 0.8343 m across the 29 tested paths; the largest vertical difference was 0.1743 m on coarse atlas Monaco. This is display interpolation on approximate geography, not measured vehicle motion or surveyed road contact.
- Wheel spin is sampled from absolute traveled distance. Existing quasi-static suspension display remains separate from physics. Prediction pit loss still uses the existing smooth finish-line stop and hold, not a mapped pit-lane traversal.
- Automatic chase, onboard and lateral tracking cameras are direct functions of the current pose, with no delayed camera state or seek heuristics. Trackside is now labeled **Trackside tracking**, because it is a moving lateral view rather than a fixed broadcast camera. Explicit seeks and follow switches are immediate. Chase framing keeps the car above the telemetry HUD.
- Orbit damping uses elapsed time; switching views clears residual orbit input before applying the new view. Manual orbit remains user controlled.
- Lightweight maps and historical replay markers use the same absolute playback clock at display cadence. Heavy charts/tables retain their slower UI update cadence. Historical positions retain linear interpolation of genuine adjacent samples: explicit null positions and gaps over 2 s hide the marker. No spline or invented connector is applied to historical positions.

## Viewport coverage

| View | Motion / cameras checked |
| --- | --- |
| Main F2004 | Shared physics render sampler; chase, onboard-style, overhead, lateral tracking; Suzuka, Spa, Monza |
| SF-26 experimental | Same sampler and chase camera; seek, pause/resume, restart and 1x/4x |
| Batch A/B comparisons | Same sampler for both cars; all four cameras, both vehicles, seek/restart and 1x/4x |
| Physics circuit atlas | Shared sampler; chase, onboard, overview, orbit and lateral tracking; Suzuka, Spa, Monza, Monaco, and SF-26 replay |
| Predict & compare | Predicted lap durations mapped to the existing approximate racing line and illustrative speed profile; all five cameras, lightweight map, three ghosts, lap/pit boundaries and 1x/4x/16x/64x |
| Historical replay | Broadcast XY SVG; synthetic test fixture only for explicit/long gaps, source path breaks, seeking and controls |
| Retained legacy statistical map | Uses the same ghost motion sampler and display-cadence clock; total-delta label avoids implying a constant-speed arrival calculation |

The hosted historical library still contains timing/results rather than measured position telemetry. The synthetic gap fixture stays in excluded local QA work, is explicitly marked synthetic in its screenshot, and is never shipped as historical evidence. Legacy statistical predictions are retained code, not a separate public default route; their shared motion logic is covered by the ghost checks.

## Performance and focused polish

Replay rigs are assembled once and batch compatible material/animation groups. Garage rigs retain selectable components. A changed frozen setup rebuilds only the replay car, not the circuit or renderer. Textures, vertex colors, ghost opacity, shadow flags, camber, wheel pivots, steering/spin and sprung-body motion are preserved. GPU disposal deduplicates shared resources and releases shadow targets.

Telemetry plots are memoized independently of the moving station cursor. The cursor is a light overlay; readouts and seek controls still follow the solver clock. Static mini-map paths are cached and unchanged trajectory controls are memoized. The SF-26 and batch canvases have their own stacking context. Main circuit labels have dark backgrounds and camera/HUD spacing is clearer on small screens. No dependency, model variant, training observation, confidence claim, motion blur or broad redesign was added.

### Controlled rig comparison

Windows, Chrome 158.0.8127.91, Intel UHD Graphics 630 via ANGLE/D3D11. Each case: 800 x 500, one or three identical cars, no shadows, 30 warmup frames followed by 120 measured frames. These are rig-only render-submission CPU measurements, not GPU execution time or full-site FPS promises. Full values are in [rig-benchmark.json](verification/final-motion/rig-benchmark.json).

| Car / count | Draw calls before -> after | Mean render-submission CPU before -> after |
| --- | --- | --- |
| F2004 / 1 | 114 -> 45 | 4.30 -> 1.91 ms |
| F2004 / 3 | 342 -> 135 | 7.74 -> 3.42 ms |
| SF-26 / 1 | 152 -> 32 | 3.21 -> 1.08 ms |
| SF-26 / 3 | 456 -> 96 | 7.46 -> 3.21 ms |

Triangle counts are unchanged. Precise animated vertex bounds match the original rigs, including transparent ghosts. Frame intervals in this controlled comparison remained approximately 16.7 ms; reducing work does not establish a higher display refresh rate.

### Browser measurements

Desktop QA used 1440 x 1000, device scale 1, balanced graphics; mobile layout used 390 x 844. Original prediction replay was already near 16.7 ms median / 16.8-16.9 ms p95; the same short Spa/Suzuka repeat stayed there. Before separating physics chart/cursor updates, main-view recordings showed roughly 33-50 ms median and 116 ms or higher p95. Subsequent completed/warmed main replays measured 16.7 ms median and roughly 33.3 ms p95 at Suzuka, Spa and Monza. Treat these short scenario checks as indicative rather than an identical-pose CPU benchmark; see the controlled rig comparison above for the direct comparison. Integrated-GPU balanced mode still drops occasional frames. Economy remains available for lower-end presentation machines.

Atlas recordings with two cars had a 16.7 ms median. Earlier isolated checks had 16.8-16.9 ms p95; the last check during packaging/upload activity had roughly 33-50 ms p95. This variability is a remaining performance limitation, not evidence of a locked 60 fps experience. Timing records, camera screenshots and browser error logs are in [verification/final-motion](verification/final-motion). Screenshots are evidence of scene framing/containment, not proof of temporal smoothness by themselves; playback was also exercised in Chrome.

## Verification and limitations

- TypeScript, production Pages build, packaged workers, replay-rig geometry/material checks, Model Lab calculations and static-site checks.
- Continuity suite: 26 road representations plus three optimized physics lines, four-corner footprint checks at four samples per segment, all knots/seams, finite steering and heading, immutable numeric results, angle wrapping, absolute-time equivalence at simulated 30/60/144 Hz, occasional 120 ms gaps and 0.5x-64x. The smallest tested footprint clearance was 0.2239 m. This covers supported reference/optimized test paths, not every possible user-edited trajectory.
- Surface scene checks found zero intrusions or missing support samples on all 26 road representations. Spa elevation and Suzuka's separate crossing levels remain in the source geometry; no flattening or road/scenery replacement was performed.
- Browser camera and control checks cover the views above. Real display testing was on a roughly 60 Hz environment; 30/144 Hz and dropped-frame equivalence were numerical sampling checks, not physical-monitor tests.
- Model Lab: all five stages, six graph types, 2,452 test points, held-out retest, worked input contributions, presentation mode, error/retry and mobile layout. The broader baseline remains stronger: MAE 2.04466 s versus ridge 3.57095 s. No model/data results were changed.
- Rendering remains approximate vehicle animation. Circuit widths, local scenery and elevations retain their existing attribution, licensing and uncertainty. Independent ghosts do not implement traffic, collisions or overtaking physics. Prediction lap-time accuracy does not validate vehicle dynamics or finishing order. No calibrated uncertainty was added.

Before/after numerical probes: [before](verification/final-motion/before-numerical.json), [after](verification/final-motion/after-numerical.json). Continuity details: [29 paths](verification/final-motion/continuity.json). Main, atlas, ghost, batch and historical/SF-26 browser logs are stored alongside them. The portable source ZIP retains code, data, documentation and JSON reports; generated visual QA captures remain available in the GitHub evidence folder. Source packaging is rebuilt from the verified source; GitHub Pages performs its own CI build and source packaging before deployment.
