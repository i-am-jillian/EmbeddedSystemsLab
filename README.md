# CSE 321 Flashcards

A compact, browser-based study site for the five announced final-exam questions. There are 281 flashcards with plain-language explanations and worked examples where helpful.

## Study

[Open the flashcards](https://i-am-jillian.github.io/EmbeddedSystemsLab/).

Pick Q1–Q5, then click the card to flip it. Use Previous/Next or the arrow keys to move. Reveal the answer to mark it **Study again** or **Know it**. Star cards for a separate review pass. The **All terms** view supports search and can open any term directly as a flashcard. The subtopic selector narrows either view.

| Question | Topic | Cards |
|---|---|---:|
| Q1 | Whole-course short questions | 68 |
| Q2 | Time-triggered architecture and static scheduling | 44 |
| Q3 | On-chip communication protocols | 34 |
| Q4 | FreeRTOS queues, inter-task communication and memory | 89 |
| Q5 | CPU scheduling algorithms | 46 |

Card marks, stars, and the last card in each full deck are saved in this browser. Compatible ratings from the former site are carried forward when no new flashcard progress exists. The old study records stay in their original storage key.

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

The first command checks card counts, IDs, references, and progress compatibility. The second uses Playwright and Chrome or Chromium to check the site interactions and narrow layout. It accepts `CSE321_URL`, `CSE321_PLAYWRIGHT`, and `CSE321_CHROME` for a custom URL or existing tool installation. Run the local HTTP server first when verifying the local site.
