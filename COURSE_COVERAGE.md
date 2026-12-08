# CSE 321 flashcard coverage

Five sets follow the final announcement, with one set for each 20-point question. Cards target technical concepts, calculations and comparisons.

## Q1 · Whole-course review

The key terms and quick calculations for the short-answer question.

| Subtopic | Cards | Representative terms |
|---|---:|---|
| Embedded systems and hardware | 15 | Embedded system, Real-time system, Hard deadline, Firm deadline |
| Embedded C and I/O | 19 | GPIO, DDRx, PORTx and PINx, Uno R3 D13, Set a bit |
| RTOS and timing | 22 | Super-loop, Concurrency on one core, Ready vs. Running, Blocked vs. Suspended |
| Power, boot and integration | 12 | Power and energy, Average power, Loop execution time, Tickless idle |

Lectures 2–15, 17–20, 24, 29–30 and 34–36, plus the final sample sheet. Q2–Q5 also cover technical material that can appear in cumulative short responses.

## Q2 · Time-triggered architecture & static scheduling

Start with the three concept groups, then use the calculation cards to work through frame and timer problems.

| Subtopic | Cards | Representative terms |
|---|---:|---|
| How the scheduler works | 8 | TTA, cyclic executive, dispatch, determinism |
| Reading the timeline | 8 | Release vs. start, relative and absolute deadlines, hyperperiod, slack |
| What keeps it on time | 13 | Timer ISR, prescaler, CTC, latency, jitter, drift, guard band, watchdog |
| Frame checks and calculations | 15 | Hyperperiod calculation, deadline alignment, dispatch table, compare TOP |

Lectures 17–20, the TTA static scheduler handout, and Jill’s Q2 concept checklist. The frame divisibility checks follow the aligned model in the handout.

## Q3 · On-chip communication protocols

UART, I²C and SPI, from wires to frames and timing.

| Subtopic | Cards | Representative terms |
|---|---:|---|
| UART | 11 | UART, UART wiring, Asynchronous vs. synchronous serial, UART idle and start bit |
| I²C | 12 | I²C signals, Open-drain and pull-ups, I²C address and direction, I²C START and STOP |
| SPI and comparison | 11 | SPI signals, SPI full duplex, SPI chip select, CPOL |

Lectures 21–23. Includes UART timing, I²C framing and SPI clock modes plus shared-peripheral coordination.

## Q4 · FreeRTOS queues, ITC & memory

Message passing, notifications, synchronization, and memory behavior.

| Subtopic | Cards | Representative terms |
|---|---:|---|
| Queues | 29 | Inter-task communication (ITC), FreeRTOS queue, xQueueCreate(length, itemSize), What does a queue copy? |
| ITC and synchronization | 31 | Direct-to-task notification, Notification storage, Notification as a count, Notification as bit flags |
| Memory management | 29 | .text and .rodata, .data vs. .bss, Stack vs. heap, Per-task stack |

Lectures 24–28, with task and synchronization prerequisites from Lectures 9, 12–15. Includes Jill’s complete Q4 checklist, with queue APIs and timeouts, notification modes, synchronization and ISR calls, heap schemes, and stack and memory fault checks.

## Q5 · CPU scheduling algorithms

Review which job each policy chooses, then practice reading timelines and checking response times.

| Subtopic | Cards | Representative terms |
|---|---:|---|
| How the CPU switches tasks | 9 | Ready, Running and Blocked, context switch, preemption, fixed vs. dynamic priority |
| General-purpose algorithms | 12 | FCFS, SJF, SRTF, round robin, priority scheduling, time slices |
| Real-time algorithms | 7 | RMS, DMS, EDF, LLF, relative and absolute deadlines |
| Metrics and schedulability | 18 | Waiting, turnaround and response time, critical instant, interference, RMS bound and RTA |
| Worked scheduling practice | 11 | Timeline tracing, CPU utilization, deadline checks, response-time iteration |

Lectures 31–33 and Jill's Q5 checklist, with prerequisites from Lectures 9–10. LLF and MLFQ are overview terms. The worked real-time examples focus on RMS, DMS and EDF. The cards distinguish first-response timing in L31 from release-to-completion timing in L33.

## Scope

These cards cover the main announced technical topics using simple explanations. The course files remain the reference for full lecture examples, secondary diagrams, specific register fields and any details the instructor may ask about. Course logistics are excluded.
