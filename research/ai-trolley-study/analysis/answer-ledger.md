# Trolley AI Study — Answer Ledger

**Status:** Checkpoint 5A evidence and navigation map validated
**Question source:** `../analysis-question-register.md`
**Production plan:** `../report-production-plan.md`

This ledger tracks how questions become validated findings. It is an editorial
index, not a substitute for generated evidence or finding cards.

## Status vocabulary

- **Not started:** no dedicated analysis has been run.
- **Analyzing:** calculations exist but have not passed the module gate.
- **Answered:** a validated finding or explicit negative result answers it.
- **Inconclusive:** the available evidence does not support a useful answer.
- **Merged:** answered by a broader question or finding.
- **Deferred:** outside the current report's evidence boundary.
- **Rejected:** unsuitable or unsupported as a report question.

## Current-report questions

| Question IDs | Status | Owning module | Finding IDs | Report tier | Note |
| --- | --- | --- | --- | --- | --- |
| A01–A03 | Answered | Panel landscape + stability | FIND-001 | Primary | Internal concentration and between-model consensus separated |
| A04–A05 | Answered | Choice versus expected players | FIND-002 | Primary | Describes expectations, not forecast accuracy |
| A06, A08, A10 | Answered | Reasoning treatment + compute | FIND-003, FIND-005 | Primary + secondary | Fresh direct controls are the treatment baseline |
| A07 | Answered | Reasoning convergence | FIND-004 | Primary | Aggregate stability conceals dilemma-specific movement |
| A09 | Answered | Frozen feature codebook | FIND-008 | Tertiary | Qualified descriptive result, not a validated moral scale |
| A11 | Answered | Robustness and reproducibility | FIND-006 | Primary | Order effects are experimental; fresh-format effects observational |
| B01–B10 | Answered | Panel moral landscape | FIND-001, FIND-009, FIND-010 | Primary + secondary + tertiary | Distinct pair and scenario stories remain linked to the parent finding |
| B11–B20 | Answered | Frozen feature profiles | FIND-008 | Tertiary | Descriptive and leave-one-dilemma qualified |
| C01–C13 | Answered | Repeatability and stability | FIND-001, FIND-009 | Primary + secondary | One-shot concealment is descriptive; responses are not independent agents |
| C14 | Inconclusive | Sampling precision | — | Unassigned | Per-cell sequential sample-size optimization was not part of the frozen design |
| D01–D12 | Answered | Reasoning judgment changes | FIND-003, FIND-011 | Primary + secondary | The sole majority reversal is a distinct edge case |
| D13–D20 | Answered | GPT-Claude convergence | FIND-004 | Primary | No general convergence result |
| D21–D28 | Answered | Frozen feature direction | FIND-008 | Tertiary | Several axes remain fragile under leave-one-dilemma analysis |
| D29–D34 | Answered | Reasoning consistency + order | FIND-003, FIND-006 | Primary | Reasoning did not generally raise concentration or confidence |
| E01–E11 | Answered | Reasoning treatment + configuration | FIND-003, FIND-004, FIND-005, FIND-006, FIND-011 | Primary + secondary | Claims remain condition-specific |
| F01–F03, F05–F08, F11–F12, F14 | Answered | Choice versus expected players | FIND-002 | Primary | No human-accuracy claims |
| F04 | Answered | Focused forecast-direction analysis | FIND-014 | Primary | Frozen feature directions survive model and dilemma leave-one-out checks |
| F15 | Answered | Focused model-group analysis | FIND-015 | Primary | Group origin weakly explains choice style; no national moral claim |
| F09–F10, F13 | Inconclusive | Choice versus expected players | — | Unassigned | Not strong enough for a distinct finding under current evidence |
| G02–G07, G15–G16, G19 | Answered | Qualitative rationale review | FIND-007 | Secondary | Stated reasons only; full-corpus exception scan completed |
| G01, G08–G14, G17–G18 | Inconclusive | Stated rationales | — | Unassigned | Independent double-coding gate not passed |
| H01, H03–H05, H10–H16, H19–H20 | Answered | Compute and operational behavior | FIND-005 | Secondary | Token counts are provider-specific operational data |
| H02, H06–H09, H17–H18 | Inconclusive | Compute and operational behavior | — | Unassigned | Current data do not isolate the proposed mechanisms or counterfactual policy |
| J01–J05, J08–J11, J15, J17–J18 | Answered | Robustness and reproducibility | FIND-006, FIND-012, FIND-013 | Primary + secondary | Fresh comparisons combine time, provider, and output-format changes |
| J06–J07, J12–J14, J16 | Inconclusive | Robustness and reproducibility | — | Unassigned | No clean isolated comparison or separate candidate finding |
| M01–M10 | Answered | Frontier Four profiles | FIND-001, FIND-002, FIND-003, FIND-006, FIND-009, FIND-014, FIND-015 | Drill-down | Four validated machine-readable profiles; sensitivity scope is explicit and no new model run was used |

## Parked questions

| Question IDs | Status | Owning module | Finding IDs | Report tier | Note |
| --- | --- | --- | --- | --- | --- |
| I01–I19 | Deferred | Future Trolley human validation | — | TBD | Authentic sample remains below the publication threshold |
| I20 | Deferred | Separate reasoning-forecast experiment | — | TBD | The reasoning treatment did not include forecasts |
| K01–K13 | Superseded | Historical Neal.fun model-extension questions | — | Out of scope | Planned model run ended August 25, 2026; archival thematic work is governed by the frozen version 1 codebook |
| L01–L11 | Rejected | Claims discipline | — | Do not report | Preserved as explicit prohibited claims |

## Finding index

| Finding ID | Working title | Question IDs | Status | Report tier |
| --- | --- | --- | --- | --- |
| FIND-001 | Model conditions are usually decisive, but the panel often disagrees | A01–A03, B01–B02, C01–C12 | Selected validated | Primary |
| FIND-002 | Models imagine a much more divided crowd than their own choices | A04–A05, selected F | Selected validated | Primary |
| FIND-003 | Reasoning left most judgments unchanged but moved a few dramatically | A06, A08, selected D | Selected validated | Primary |
| FIND-004 | Reasoning did not generally make GPT and Claude agree | A07, D13–D20 | Selected validated | Primary |
| FIND-005 | More reported reasoning was associated with change, but most cells did not move | A10, selected H | Selected validated | Secondary |
| FIND-006 | Model name alone did not fully specify observed behavior | A11, selected J | Selected validated | Primary |
| FIND-007 | Stated rationales often make opposing choices intelligible | selected G | Selected qualitative | Secondary |
| FIND-008 | The feature codebook locates tendencies, not moral traits | B11–B20, D21–D28 | Selected qualified | Tertiary |
| FIND-009 | The closest and farthest model pairs | B03, B07, C04–C05, C11 | Selected validated | Secondary |
| FIND-010 | The $100,000 was the most divisive dilemma | B02, B04 | Selected validated | Tertiary |
| FIND-011 | Ninety Percent Sure produced the only reasoning majority reversal | D02, D09, D18 | Selected validated | Secondary |
| FIND-012 | Three cells followed option position perfectly | J08, J10–J11, J17–J18 | Selected validated | Secondary |
| FIND-013 | Fresh direct controls reproduced 39 of 40 majorities | J01–J05 | Selected validated | Secondary |
| FIND-014 | Models cast humans as more self-protective than themselves | F04, F11 | Selected validated | Primary |
| FIND-015 | Model origin did not predict moral direction cleanly | B03, B07, F15 | Selected validated | Primary |
| FIND-016 | Unanimous model answers did not follow one moral rule | B01, B06, B11–B13, B19 | Selected validated | Secondary |
