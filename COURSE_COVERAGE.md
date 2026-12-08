# CSE 321 study coverage

The five sets follow the final announcement. Concept cards, calculation reference and quizzes cover the same exam areas.

## Q1 · Whole-course review

Lectures 2–15, 17–20, 24, 29–30 and 34–36, plus the final sample sheet and Q1 checklist. Includes the six firmware layers and the BSP.

| Subtopic | Concept cards | Quiz questions |
|---|---:|---:|
| Embedded systems and hardware | 19 | 5 |
| Embedded C and I/O | 23 | 4 |
| RTOS and timing | 27 | 4 |
| Power, boot and integration | 15 | 4 |

Formula entries include Address space, Bit masks and shifts, Period, frequency and PWM, Instruction execution time, Electrical power and energy, Average power across operating modes, Dynamic switching power, Power ratios and dBm.

## Q2 · Time-triggered architecture & static scheduling

Lectures 17–20, the TTA static scheduler handout and the Q2 concept checklist. Frame divisibility follows the aligned model in the handout.

| Subtopic | Concept cards | Quiz questions |
|---|---:|---:|
| How the scheduler works | 8 | 3 |
| Reading the timeline | 8 | 4 |
| What keeps it on time | 13 | 5 |
| Frame checks | 7 | 3 |

Formula entries include Major cycle or hyperperiod, Frame count and alignment, Execution fit and frame budget, Deadline-alignment check, Static release and dispatch table, Absolute deadline and finish check, Prescaler, timer count and compare TOP, Latency, observed jitter and drift.

## Q3 · On-chip communication protocols

Lectures 21–23 and the Q3 checklist. Includes wiring, timing, device selection, framing and sharing a peripheral from FreeRTOS.

| Subtopic | Concept cards | Quiz questions |
|---|---:|---:|
| UART | 12 | 4 |
| I²C | 15 | 5 |
| SPI and comparison | 12 | 4 |
| Sharing a peripheral | 5 | 2 |

Formula entries include UART bits per frame, UART bit time, frame time and effective throughput, I²C address byte and clock count, SPI transfer time.

## Q4 · FreeRTOS queues, ITC & memory

Lectures 24–28 and the Q4 checklist, with prerequisites from Lectures 9, 12–15.

| Subtopic | Concept cards | Quiz questions |
|---|---:|---:|
| Queues | 28 | 5 |
| ITC and synchronization | 31 | 5 |
| Memory management | 29 | 5 |

Formula entries include Queue payload storage, Queue rates, capacity and overload, Wait times and RTOS ticks, Stack depth and high-water mark, Heap fragmentation and the largest free block.

## Q5 · CPU scheduling algorithms

Lectures 31–33 and the Q5 checklist, with prerequisites from Lectures 9–10. LLF and MLFQ are overview terms. The cards distinguish first response in L31 from release to completion in L33.

| Subtopic | Concept cards | Quiz questions |
|---|---:|---:|
| How the CPU switches tasks | 9 | 3 |
| General-purpose algorithms | 12 | 4 |
| Real-time algorithms | 7 | 3 |
| Metrics and schedulability | 19 | 7 |

Formula entries include Read a CPU timeline, Scheduling metrics for a CPU-only job, Throughput and busy fraction, Deadline ranking and laxity, Periodic workload utilization, RMS Liu–Layland utilization bound, EDF utilization test, Fixed-priority response-time analysis.

The original course files are the reference for full diagrams, detailed register fields, and instructor-provided examples. The local source inventory records the inspected files.
