# Embedded Systems Lab

A local-first CSE 321 study site for Real Time and Embedded Operating Systems. It contains 197 original questions, 60 tracked concepts, nine interactive labs, and a 34-question diagnostic on the technical lectures.

## Run locally

The website uses HTML, CSS, JavaScript modules, Canvas and browser local storage. Python 3 serves the static files. You do not need to install packages to use the site.

```sh
cd "$HOME/Desktop/projects/EmbeddedSystemsLab"
python3 -m http.server 8765 --bind 127.0.0.1 --directory docs
```

Open [the local app](http://127.0.0.1:8765/). Keep the terminal running while studying.

GitHub Pages serves the same static `docs/` directory. The repository uses `main` and the `/docs` publishing source. The `.nojekyll` marker lets Pages serve the static files directly.

## Sources and lecture coverage

The primary sources are under `~/Desktop/321 material/`. The Desktop corpus contains 38 files. An additional read-only synced corpus contains 19 entries, including 16 byte-identical duplicates, the Lecture 1 deck, the syllabus, and the tentative schedule image. PDF, PPTX, DOCX and the supplemental schedule image were inspected locally. Office files were converted to PDF for layout review, and relevant diagrams, tables, code and equations were checked against rendered pages as well as extracted text.

The local source inventory (`SOURCE_INVENTORY.md`) lists every inspected file by location, SHA-256, page or slide count, and duplicate status. It is kept outside Git. The [lecture coverage matrix](COURSE_COVERAGE.md) records source references, vocabulary, formulas, figures, and assessment applications.

The app focuses on technical topics from Lectures 2–15 and 17–36. The course logistics deck and the intentionally absent Lecture 16 are excluded from study. No source in the primary folder failed to render. The visual review covered representative pages and relevant assessment material. Some secondary visuals and fine annotations remain unverified.

## Study sections

| Section | Use |
|---|---|
| Evaluation | Check independent recall and transfer. Pick the full course diagnostic, a lecture, a topic, hardware identification, FreeRTOS, numerical calculation, Embedded C and code, weak concepts, random mixed topics, or custom topics, difficulty and count. |
| Flashcards | Choose an exam-topic deck and move through its cards with Previous and Next. Retrieve the answer, reveal and rate it to advance automatically. Again, Hard and Known schedule the next review. Again returns in ten minutes. Hard starts at one day and grows by a factor of about 1.25. Known starts at two days and grows by about 2.4. |
| Practice Problems | Open an exam topic and work through a guided set with two progressive hints and feedback after submission. These attempts appear in concept evidence. |
| Mock Final | Take the five-question, 100-point mock aligned with the announced final. Choose a practice duration. Time and drafts persist through reload. Feedback unlocks after submission or expiry. Score written answers after the exam. |
| Simulations | Change inputs and compare the outputs used in study questions. See the model list below. |
| Progress | Inspect concept-level attempts, confidence, format, flashcard familiarity, evaluation history and recent misconceptions. Export or import your history. |

The home page lists the five exam questions in order. Each topic links to its deck, guided practice, an independent evaluation, and relevant simulations. Use the full-course diagnostic to identify gaps and finish with the timed mock.

### Announced final format

| Question | Topic | Points |
|---|---|---:|
| Q1 | Short questions across the whole course | 20 |
| Q2 | Time-triggered architecture and static schedulers | 20 |
| Q3 | On-chip communication protocols | 20 |
| Q4 | FreeRTOS queues, inter-task communication and memory management | 20 |
| Q5 | CPU scheduling algorithms | 20 |

The mock uses four 5-point practice parts per question and defaults to 45 minutes. These are app settings. After submission, the results show each question out of 20 and a total out of 100. Pending rubric parts are marked as unscored and the total updates when you mark them. Older mock exams remain in history with their original accuracy dashboard.

### Models and simulations

- Tilt and inspect three CSS 3D teaching views: an Uno R4 cutaway, an Uno R3 cutaway, and an abstract MCU package. The blocks show CPU, Flash, SRAM, timers and GPIO. Their positions are schematic.
- GPIO register bench with eight visible bits, direction and latch controls, and a selected-pin readout.
- Timer and waveform bench with adjustable period and pulse width, plus frequency and duty-cycle readouts.
- Static schedule explorer with a repeating frame table, adjustable task period and major-cycle readout.
- Single-core preemptive scheduler with adjustable job release and priority.
- Context-switch walkthrough from outgoing register stack to saved stack pointer and incoming frame.
- UART, I²C and SPI timing diagrams with step controls.
- Sensor-to-actuator event path with GPIO, ISR, task notification and dispatch.
- Interleaved counter race with a protected increment comparison.

### Question types and scoring

The question bank supports multiple choice, multiple select, true/false with justification, short-answer definitions, conceptual explanations, comparisons, numerical calculations, blanks, code tracing, code writing, code debugging, hardware identification, register/memory-map interpretation, scheduling timelines, waveforms, process ordering, prediction, troubleshooting, diagram labeling and matching.

Objective questions score through exact choice or allowed normalized aliases. Numerical questions accept decimals and appropriate unit suffixes where supported, with per-question tolerances for rounding. Select-all scores reward required choices and deduct for distractors, with a floor of zero. Ordering, matching, labeling and timeline questions award one part per correct slot. Small structured C mask exercises recognize the requested compound assignment with equivalent supported literal and shift forms. The app does not execute arbitrary C.

Open responses and general C programs use local self-scoring after submission. Compare your written reasoning with the model solution, equivalent alternatives and common-mistake notes. Check each rubric criterion your response meets. Score is the fraction checked. Unscored written responses remain visible and are excluded from the accuracy denominator until you score them. Skipped questions count as zero and do not count as attempts demonstrating concept mastery.

Confidence and hint use are recorded separately from score. Answered evaluation items require a confidence selection. The mock lets you record confidence as you go. The results show scored counts, accuracy by lecture and topic, hardware/software and conceptual/math/programming splits, confidence versus accuracy, missed or hinted responses, and recommended study links.

### How mastery works

Only scored evaluation and mock attempts are mastery evidence. A fully correct unhinted response is an independent success. The level uses the last six eligible attempts for each concept.

- **Not evaluated** means there are no eligible attempts.
- **Weak** means the latest attempt is below full credit with no recent independent success or with at least two recent below-full-credit results.
- **Developing** covers remaining early or inconsistent evidence.
- **Proficient** requires independent success on at least two distinct questions across two formats, including an applied response and an independent success on the latest attempt.
- **Mastered** requires three distinct independent successes across at least two formats including application, recall on attempts at least 24 hours apart, and an independent success on the latest attempt.

The weak-concept selector prioritizes repeated high-confidence misses, then recent misses and due concepts. Retries prefer previously unseen questions. Flashcard ratings schedule review independently.

### Persistence and portability

Open **Progress → Export progress** for a versioned JSON snapshot. **Import progress** replaces browser data after confirmation. Use export/import to move between the localhost and Pages origins or between browsers. Saved evaluations, flashcard progress and active timed exams are browser-local. Other active sets can be resumed while the tab is open. The app makes no account or telemetry requests.

## Verification and remaining work

- The Node engine test passed bank integrity, coverage of all 34 technical lectures, all 20 formats, the five-question mock and its point totals, numerical and structured C grading, simulator scheduling, targeted retry, mastery and progress validation.
- The Chrome browser test exercised every evaluation setup, rubric and objective scoring, hints, targeted retry, simulator controls, deck selection and navigation, topic practice, mock section navigation, scoring and partial credit, rubric review, reload and automatic expiry, export/import and a narrow viewport. Desktop and mobile layouts were visually reviewed.
- Lab scope is behavioral. Full register emulation, firmware execution, cycle-accurate peripherals, CAD-grade board geometry and exhaustive assessment coverage are outside this release. Rubric-scored accuracy depends on honest self-review. The mock follows the announced section topics and point totals. The practice subpart count and timer are app settings. Browser storage can be cleared or unavailable in private browsing.

Run the engine checks with Node.js 22 or newer.

```sh
node tools/test-engine.mjs
```

Run the browser tests with Playwright, Chrome or Playwright Chromium, and the local server running. The test runner accepts `CSE321_PLAYWRIGHT` as an absolute path to an existing Playwright installation, `CSE321_CHROME` as the browser executable, and `CSE321_URL` to test another served URL.

```sh
node tools/test-browser.cjs
```
