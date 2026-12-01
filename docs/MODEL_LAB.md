# Model Lab

Live entry: https://patrickpetscavage.github.io/apex-formula-lab-AI/#model-lab . The framework route is `/model-lab`; GitHub Pages uses the hash route.

Model Lab explains the included, frozen `apex-pace-validated-3` model. It does not silently replace that model with a newly trained or imported model from another workspace. The five stages are Data, Model, Testing, Prediction, and Ghost comparison. Presentation mode increases teaching text and table sizes and reduces navigation chrome; it does not change data or calculations.

## A class walkthrough

1. **Data:** show the chronological race cards, source-linked dataset counts and provider-specific filtering rules. There are 14 races, 12,561 recorded laps and 10,480 eligible laps. Explain why splitting laps randomly across the same race would be misleading. Expand the seven development folds to distinguish estimator comparison from the three final 2024 test events.
2. **Model:** explain the log-lap-time equation, encoded features, intercept and ridge penalty. Switch between numeric, driver, circuit and compound coefficient plots. The validation table shows the actual candidate regularization values and validation errors, followed by the final train-plus-validation fit. The full coefficient table retains precision. Coefficients are associations, not causal effects or universally comparable importance scores.
3. **Testing:** start with observed versus predicted laps and its perfect-prediction reference. Switch to residuals, a residual histogram, a race/driver lap trace, method errors, and accuracy groups. Missing/excluded trace laps remain gaps. The saved regression loses to the circuit-median baseline: 3.571 versus 2.045 s MAE on 2,452 eligible laps across three held-out races. The corresponding RMSE values are 3.917 and 2.495 s. Do not present the old single-race error as this broader model's accuracy. The rerun button recalculates held-out predictions using the shared code; it does not refit or tune on test data.
4. **Prediction:** choose supported categories and inspect the transformed inputs and active one-hot columns. Change tire age and progress, then follow each coefficient-times-feature contribution into the sum and exponentiation. Values in the table are rounded for display; calculations use full precision. Future years use the same 2024 cap as ghost predictions and are explicitly labeled hypothetical. Inputs beyond fitting support produce warnings.
5. **Ghost comparison:** distinguish the regression from the selectable baseline and from pit-loss/pace/weather assumptions. The baseline has no driver or tire response. Race totals are sums, not separately learned race outcomes. Open Predict & compare for actual browser-based fitting or ghost runs. Independent ghost motion uses approximate geometry, not measured telemetry or validated vehicle dynamics.

The baseline is the product's default after the frozen evaluation showed it was stronger. This product choice is not another independent test of model selection. No calibrated probability intervals or finishing-order accuracy are asserted.

## Evidence and shared calculations

- `public/data/fastf1/model-lab.json` summarizes each original archive's provider, source URL, rights, content hash, split, recorded count and eligible count. `scripts/build-model-lab.mjs` reads the actual archives through `validateArchive` and `collectPredictionRows`; it does not retrain or invent observations.
- Model coefficients and validation scores come from `starter-model.json`. All test plots and baseline metrics come from `starter-evaluation.json`. Regression comparisons and development folds come from `model-benchmark.json`.
- The client verifies manifest/model identities, dataset hashes and dates, split membership, counts, duplicate lap keys, reported metrics and every saved predicted value. A mismatch hides the evidence and offers retry, rather than showing stale-looking results.
- `predictLapPace` is used by both `predictRace` and Model Lab. `explainLapPrediction` uses the same `linearEstimate`/feature vector. No independent approximation of the prediction formula is maintained in the UI. Held-out evaluation still permits unknown categories as zero indicators, as the original model did; the interactive demonstration offers supported category labels only.
- `lib/modelLab.ts` owns chart binning, grouped accuracy, evidence validation and test recomputation. Every group and histogram includes the full eligible test cohort. Candidate selection used development folds, not the plotted final test results. Historical car-era changes, only three circuits and provider quality differences limit generalization.

## Checks

Run `node scripts/build-model-lab.mjs`, `node tests/run-typescript.mjs verify-model-lab verify-workflow`, the TypeScript check, and the static Pages build/checks. CI generates the manifest and runs the new unit checks before packaging and deployment.

The Model Lab test reconciles original/eligible counts, all metric groups, histogram totals, baseline metrics, 81 exact prediction/contribution combinations, year caps, pit-age changes and scenario penalties. It rejects mismatched hashes, duplicate observations and altered prediction artifacts. Existing training, model import and cutoff/leakage tests remain in place.

Browser verification covers all five stages, the 2,452 plotted test dots, all six testing graph types, trace and accuracy selectors, input-sensitive predictions, presentation mode, a 390 px mobile viewport, invalid-artifact recovery and exports/navigation. Screenshots and the browser report are in `docs/model-lab/`. The authored charts use Recharts accessibility layers, native controls and descriptive labels; exact aggregate values remain in tables or exported evidence. Charts are not a claim of causality or uncertainty calibration.

## Data rights

The existing pre-2025 sources and rights remain unchanged. OpenF1 and contributors' snapshots and combined derived artifacts retain CC BY-NC-SA 4.0 terms. TracingInsights/FastF1 exports retain their original repository notice and underlying timing-rights caveat. Original source URLs and rights are visible in the historical archives and notice, linked from Model Lab. Retrieval/model-creation dates after 2024 are not observation dates.
