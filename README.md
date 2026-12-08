# CSE 321 Flashcards

A browser-based study site for the five announced final-exam questions. It includes 299 concept flashcards, 33 formula entries with worked examples, and five multiple-choice quizzes.

## Study

[Open the study site](https://i-am-jillian.github.io/EmbeddedSystemsLab/).

Pick **Q1–Q5** and click the card to flip it. Use Previous/Next or the arrow keys to move. Reveal the answer to mark it **Study again** or **Know it**. Star cards for a separate review pass. **All terms** supports search, and the subtopic selector narrows either view.

Choose **Formulas** in the sidebar for equations, procedures and worked calculations. The page is organized by exam question. The flashcards explain the concepts in words.

At the end of each flashcard deck, select **Take Q1 quiz** through **Take Q5 quiz**. The same link appears at the bottom of the full **All terms** list. Each quiz covers the section's subtopics. Answers are scored after submission, with explanations for missed questions and an expandable full answer review. Quiz attempts stay in the open tab.

| Question | Topic | Concept cards | Formula entries | Quiz questions |
|---|---|---:|---:|---:|
| Q1 | Whole-course short questions | 84 | 8 | 17 |
| Q2 | Time-triggered architecture and static scheduling | 36 | 8 | 15 |
| Q3 | On-chip communication protocols | 44 | 4 | 15 |
| Q4 | FreeRTOS queues, inter-task communication and memory | 88 | 5 | 15 |
| Q5 | CPU scheduling algorithms | 47 | 8 | 17 |

Stars, ratings, and the last card in each full deck are saved in this browser. Compatible ratings from the former site carry forward when no new flashcard progress exists. Older study records stay in their original storage key.

## Run locally

This is a static site using HTML, CSS and JavaScript modules. No runtime packages are required.

```sh
cd "$HOME/Desktop/projects/EmbeddedSystemsLab"
python3 -m http.server 8765 --bind 127.0.0.1 --directory docs
```

Open [the local site](http://127.0.0.1:8765/). GitHub Pages publishes the same `docs/` directory from `main`.

## Sources

The primary course files are in `~/Desktop/321 material/`. The local `SOURCE_INVENTORY.md` lists inspected files, pagination, and duplicate hashes. [Course coverage](COURSE_COVERAGE.md) lists card subtopics and source ranges. Each card has a lecture or handout reference on the definition side. The site includes original card text and examples based on the course material.

## Verification

```sh
node tools/test-cards.mjs
node tools/test-browser.cjs
```

The first command checks card and quiz counts, topic coverage, formula separation, grading, and progress compatibility. The second uses Playwright and Chrome or Chromium to check the site interactions, formula route, all five complete quizzes, and narrow layout. It accepts `CSE321_URL`, `CSE321_PLAYWRIGHT`, and `CSE321_CHROME` for a custom URL or existing tool installation. Run the local HTTP server first when verifying the local site.
