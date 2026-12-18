# Display-only field guidance: no pretend controls

UI/UX first; labs second. These are catalog placeholders, not saved record values.

## Change
React FieldControl is now static semantic dl/dt/dd text, not a mixture of inert select/upload buttons and readonly placeholder inputs. Blazor's base field zone uses the same semantic description pairs, without fake select chevrons/input boxes. Required-entry markers are omitted in this display-only context. Original catalog guidance is retained, including “—” for missing guidance. A persistent note says `راهنمای فیلدها؛ دادهٔ ثبت‌شده نیست` even on mobile. Text is selectable and can wrap; no new editing/upload/save behavior is implied.

## Evidence
48 Chromium contexts: both stacks × eight base forms × widths 390/700/1440 at height 900. Actual form code and expected rendered field count asserted. Before observations: 168 input/button elements across React contexts (56 fields × 3 widths), zero actual field controls in Blazor. This count includes readonly inputs; it is NOT a count of 168 broken buttons. After: zero pretend controls/tabindex attributes inside the target zones, all fields have nonempty dl/dt/dd pairs and the scope note is visible. Synthetic DOM-only long guidance (20 Persian sentences plus a 150-character unbroken token) wraps without internal width/height clipping in all 48 contexts. Original text restored after each injection. This does not prove all fields are manually reachable or unoccluded.

Initial regression failed because the new note was put inside a pre-existing mobile-hidden hint. Moved the note into a separate persistent paragraph and reran all 48 successfully. Mobile screenshots reviewed. Previous suites rerun: tools/status 36 pass, title counts 16 pass, title demo status 48 pass. Both builds and source-contract checks pass; no GitHub CI claim.

## Run
Start React 5175 and Blazor 5281 (Development for non-published output), install Playwright/Chromium, run `node quality/accounting-responsive/web-field-display-tests.cjs`. GACC_EVIDENCE_DIR selects an existing output directory (default cwd); GACC_REACT_PORT/GACC_BLAZOR_PORT override ports. BEFORE=1 is observational, not acceptance.

## Limits
Only base catalog fields in the fields zone are changed; extra-field/doc/workflow tabs still need separate review. Genuine form editing remains unimplemented. Native WPF, financial data, storefronts and shared models are untouched. Nested scroll/handoff, keyboard navigation of scroll regions, manual accessibility tasks, screen readers, zoom/DPI and long real data are not certified by this synthetic fit test. The earlier web-title-status.md backlog item for base select/upload field controls is resolved only on these web render paths. Audit2 remains ongoing; audit3 not started.
