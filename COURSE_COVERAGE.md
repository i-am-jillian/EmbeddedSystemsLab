# CSE 321 course coverage

The application includes 60 tracked concepts and 197 original questions, covering the 34 technical lecture numbers. A full diagnostic includes each technical lecture once. Lecture 1 was course logistics and is excluded. Lecture 16 was intentionally absent. Numbering follows the actual lecture files.

## Lecture matrix

| Lecture | Source | Title | Incorporated concepts and source references | Questions |
|---|---|---|---|---:|
| 1 | Sync/Lec1.pptx | Course logistics | Excluded from the technical study content. | 0 |
| 2 | Lec2 (4).pptx | Safety critical Systems (ES + RTOS) | Hard, firm and soft deadlines (11–20)<br>Determinism and event types (11–14, 18–22) | 5 |
| 3 | Lec3 (3).pptx | Microcontroller Architecture | CPU, MCU and board (6–13)<br>Pinout and pin multiplexing (7–13) | 7 |
| 4 | Lec4 (2).pptx | (MCU): Memory Maps, Registers, Boot Seq | Memory-mapped registers (9, 13–20)<br>Reset vector and core registers (17, 21–24) | 5 |
| 5 | Lec5 (1).pptx | Embedded C Programming | GPIO register roles (9–16) | 4 |
| 6 | Lec6 (1).pptx | Embedded C Programming | Bit masks (5–9)<br>Volatile, pointers and structs (12–16) | 11 |
| 7 | Lec7 (1).pptx | Embedded Development: Compiling, Linking, Loading & Make / CMake | Compile, link and load (3–16) | 2 |
| 8 | Lec8_RTOS (1).pdf | RTOS Task Management | Super-loop versus task-based design (8–18) | 3 |
| 9 | Lec9 (1).pptx | FreeRTOS architecture, task creation and states | Ready, Running, Blocked and Suspended (4–10)<br>Task creation and stack units (8–14) | 6 |
| 10 | Lec10 (1).pptx | RTOS: Scheduling, Tasks, TCB and Context Switching | TCB and context switch (12–18) | 5 |
| 11 | Lec11 (1).pptx | RTOS: Tasks + CxtSwitch + FSM | Finite-state machines (17–26) | 2 |
| 12 | Lec12 (1).pptx | FSM + Shared Resources (concurrency & and critical sections) | Lost update and critical section (8–16) | 3 |
| 13 | Lec13 (1).pptx | Shared Resources and Synchronization | Mutexes, semaphores and inheritance (3–13) | 3 |
| 14 | Lec14 (1).pptx | Synchronization Constructs (review) + GPIO Internal Circuitry and Configs | GPIO pad, mux and button bounce (8–17)<br>Priority inversion (3–7) | 4 |
| 15 | Lec15 (1).pptx | GPIOs + Hardware polling vs Interrupt Service Routines | Interrupt and deferred work (6–21)<br>NVIC and interrupt priorities (8–14) | 5 |
| 16 | — | Missing source | Intentionally absent. ISR and driver topics appear in L15 and L36. | 0 |
| 17 | Lec17 (1).pptx | Clocks and Timers | System clock, SysTick, RTC and watchdog (2–8, 17–22)<br>Period, frequency and PWM duty (5, 9–11, 17–18; L18 slide 3) | 9 |
| 18 | Lec18.pptx | Time Triggered Architecture | Timer compare and prescalers (4, 11–16) | 6 |
| 19 | Lec19.pptx | Static Schedulers | Static cyclic schedule, major cycle, minor cycle and frame constraints, frame capacity, offline dispatch table (7–8 and TTA handout pp. 1–5) | 19 |
| 20 | Lec20.pdf | Clocks and Timers in Embedded Systems: RTJ and WDT | Latency, jitter and drift (1–7)<br>Watchdog health checks (8–9) | 9 |
| 21 | Lec21.pdf | UART | UART framing and timing (1–5, 7–12)<br>UART transmission buffers (7–12) | 9 |
| 22 | Lec22.pdf | Review: UART / Inter Integrated Circuit | I²C framing, pull-ups and arbitration (7–15) | 3 |
| 23 | Lec23.pdf | SPI: Architecture and Multitasking | SPI clock modes and chip select (1–9)<br>UART, I²C and SPI trade-offs (7–9) | 5 |
| 24 | LEC24.pdf | Memory Management: Memory Allocation | Sections, alignment and SRAM (3–5) | 2 |
| 25 | Lec25.pdf | Dynamic Memory Allocation in FreeRTOS, and Secure Coding | FreeRTOS heap schemes (1–3)<br>Stack high-water mark and overflow (4–10) | 5 |
| 26 | Lec26 (1).pdf | Memory Management: Secure Coding | Memory protection and defensive checks (1–6)<br>Stack checking methods (1–4) | 5 |
| 27 | Lec27.pdf | FreeRTOS Message Queues | Queue copy, backpressure and sizing (1–6)<br>Queue wait and full-queue policy (3–6) | 5 |
| 28 | Lec28.pdf | LightWeight ITC | Direct-to-task notification (4–10) | 2 |
| 29 | Lec29.pdf | Software Timers | Software timer service task (1–6) | 3 |
| 30 | Lec30.pdf | Low Power Operation | Power, energy and idle sleep (1–7)<br>Tickless idle and wake sources (3–7) | 9 |
| 31 | Lec31.pptx | CPU Scheduling (adopted from previous offerings) | Response, waiting and turnaround (2–5, 16–21)<br>FCFS, SJF, SRTF and round robin (6–19, 22–25) | 5 |
| 32 | Lec32.docx | CPU Scheduling | Preemptive, cooperative and round robin (1–6) | 4 |
| 33 | Lec33.pdf | CPU Scheduling and Schedulability Analysis | RMS, DMS and EDF (1–3, 6–8)<br>Utilization bound and response-time analysis (6–12)<br>Absolute deadlines under EDF (3–5) | 14 |
| 34 | Lec34.pdf | Flash Memory Mapping, ROM-Resident System Code & (Custom) BootLoaders | Code Flash, data Flash and erase sectors (2–8)<br>ROM boot versus update bootloader (9–13)<br>Flash wear and partition boundaries (5–8, 11) | 8 |
| 35 | Lec35.pdf | Direct Memory Access (DMA) | Polling, interrupts and DMA (1–6)<br>DMA buffering and ownership (3–6) | 5 |
| 36 | Lec36.pdf | Hardware Abstraction Layer (HAL) | Driver, HAL and portability (1–6)<br>Layered firmware interfaces (2–6) | 5 |

## Vocabulary, formulas and applications

| Lecture | Vocabulary | Model explanation and formulas | Interactive model |
|---|---|---|---|
| 2 | Hard, firm and soft deadlines | A hard deadline miss is unacceptable. A firm result has no value after its deadline. A soft result can still be useful when late, with reduced quality. | — |
| 2 | Determinism and event types | Real-time correctness includes when an output occurs. Predictable worst-case timing matters. Synchronous events include timer releases, while asynchronous events include external button edges. | — |
| 3 | CPU, MCU and board | The CPU executes instructions. The MCU integrates the CPU, memories and peripherals. The board exposes headers and adds support circuitry. Uno R3 uses ATmega328P at 16 MHz. Uno R4 uses RA4M1 Cortex-M4 at 48 MHz. | MCU and Uno R4 board |
| 3 | Pinout and pin multiplexing | A board header number maps through the board pinout to a particular MCU pad. That pad can have multiple functions, including GPIO and peripheral input or output. Select the pin function to match the peripheral. | MCU and Uno R4 board |
| 4 | Memory-mapped registers | A load or store at an MMIO address accesses a peripheral register. Cortex-M4 uses a unified address map. A byte-addressed n-bit bus names 2^n distinct byte positions. | MCU and Uno R4 board |
| 4 | Reset vector and core registers | On Cortex-M reset the core loads the initial main stack pointer from the vector table and the reset handler entry from the next word. R13 is SP, R14 is LR and R15 is PC. | MCU and Uno R4 board |
| 5 | GPIO register roles | On Uno R3 DDRx chooses direction, PORTx drives output data or configures pull-up in input mode, and PINx reads the pin. R4 uses different register names and pin mappings. | GPIO register bench |
| 6 | Bit masks | OR sets selected bits. AND with an inverted mask clears selected bits. XOR toggles selected bits. Shift and AND with 1 to read a bit as 0 or 1. | GPIO register bench |
| 6 | Volatile, pointers and structs | Volatile preserves required accesses to an object that can change outside normal code flow. A typed pointer interprets an address and a struct can map typed fields to register offsets. Verify alignment and layout. | GPIO register bench |
| 7 | Compile, link and load | Compilation produces object files. Linking resolves references and places sections according to the target layout. A bootloader or debug probe transfers the image. CMake generates build configuration for a backend such as Make or Ninja. | — |
| 8 | Super-loop versus task-based design | A super-loop dispatches work sequentially. A busy wait can delay later operations. Tasks that block through the RTOS let other Ready work run. | Preemptive scheduler |
| 9 | Ready, Running, Blocked and Suspended | Ready tasks can run if selected. Running tasks own the CPU. A Blocked task waits for an event or timeout. A Suspended task must be resumed explicitly. | Preemptive scheduler |
| 9 | Task creation and stack units | xTaskCreate supplies an entry function, name, stack depth in StackType_t units, parameter, priority and optional handle. Each task has a stack and TCB. | — |
| 10 | TCB and context switch | The saved execution context includes registers and the return PC. In the illustrated port registers are saved to the task stack and the saved stack pointer is kept via its TCB. The scheduler selects a Ready task and restores its saved context. | Context switch |
| 11 | Finite-state machines | A state machine has named states, events, transitions, actions and an initial state. A Moore output depends on state. A Mealy output can also depend directly on an input. | Sensor-to-actuator path |
| 12 | Lost update and critical section | A read-modify-write can be interleaved. Two tasks can read the same old value and both write the same incremented value. Protect the entire operation and keep the critical section short. | Shared counter race |
| 13 | Mutexes, semaphores and inheritance | A mutex gives a task ownership of a resource and can provide priority inheritance. A semaphore can signal an event or count permits. A task takes the mutex before the transaction and the owner releases it after use. | Shared counter race |
| 14 | GPIO pad, mux and button bounce | Pin-direction logic, input buffer, output driver, pull resistors and mux determine pin behavior. Mechanical bounce produces rapid edges. A stable sampling window or suitable hardware filter suppresses duplicate presses. | Sensor-to-actuator path |
| 14 | Priority inversion | A high-priority task can block on a lock held by a low-priority task. An unrelated medium-priority task can delay that lock release. Priority inheritance can temporarily boost the mutex owner. | Shared counter race |
| 15 | Interrupt and deferred work | A vector identifies the ISR. The ISR acknowledges the event, does bounded work, and can signal a task with a FromISR API. Request an ISR-exit switch if a higher-priority task awoke and the port requires it. | Sensor-to-actuator path |
| 15 | NVIC and interrupt priorities | The Cortex-M NVIC manages pending interrupts, selects handlers by priority, and can preempt one ISR with a sufficiently urgent interrupt. A vector table supplies handler addresses. Core exception entry saves part of the current context. | Context switch |
| 17 | System clock, SysTick, RTC and watchdog | SYSCLK drives the core. SysTick provides periodic timebase interrupts on Cortex-M. RTC tracks wall time. An independent watchdog counts toward recovery if healthy progress is not confirmed. | Timer and waveform bench |
| 17 | Period, frequency and PWM duty | Period T is the time between repeated points. Frequency f=1/T. Duty cycle is high time divided by period times 100%. With an unchanged period, changing pulse width changes the duty cycle without changing frequency. | Timer and waveform bench |
| 18 | Timer compare and prescalers | The timer tick rate is source frequency divided by prescaler. For an inclusive count 0 through TOP, period is (TOP+1)/tick rate. A compare match can produce a periodic interrupt. | Timer and waveform bench |
| 19 | Static cyclic schedule | A fixed offline dispatch table repeats over the major cycle, typically the least common multiple of the periods. Minor frames divide that cycle. Task releases, frame capacity, and deadlines all constrain placements. | Preemptive scheduler |
| 19 | Major cycle and hyperperiod | M = LCM of the task periods. The release pattern repeats after M. | TTA dispatch exercises |
| 19 | Minor cycle and frame constraints | In the aligned model, m divides each period and the major cycle. Check max(Cᵢ) ≤ m and 2m − gcd(m,Tᵢ) ≤ Dᵢ. | Frame-fit exercises |
| 19 | Frame capacity and idle margin | Idle margin = frame length minus the sum of the assigned WCETs. | Static timeline exercises |
| 19 | Offline dispatch table | Map jobs to eligible frames offline and advance periodically at runtime. | Fill the frame schedule |
| 20 | Latency, jitter and drift | Latency is elapsed time from event to response. Jitter is variation in timing. Drift is a systematic change in clock rate over time. A GPIO marker and scope or logic analyzer can measure variation. | Timer and waveform bench |
| 20 | Watchdog health checks | A watchdog independently times out and can reset a stalled system. Refresh it only after verifying expected progress across critical parts of the application. | Sensor-to-actuator path |
| 21 | UART framing and timing | UART is asynchronous with aligned baud and framing settings. Idle is high in the ordinary logic-level example, then start low, data usually LSB first, optional parity, and stop high. An 8N1 frame has 10 bit times. | Serial transactions |
| 21 | UART transmission buffers | The transmit ring buffer in the course example decouples application writes from wire speed. When it fills a write can block. A gatekeeper task can serialize complete logging messages. | Serial transactions |
| 22 | I²C framing, pull-ups and arbitration | SDA and SCL are open-drain with pull-ups. START is SDA falling while SCL is high, STOP is SDA rising while SCL is high. A receiver can ACK by pulling SDA low on the ninth clock. Protect whole transactions when sharing a bus. | Serial transactions |
| 23 | SPI clock modes and chip select | SPI commonly has SCK, MOSI/COPI, MISO/CIPO and per-device chip select. CPOL sets idle clock level. CPHA selects sample edge relative to the leading edge. The bus can shift both directions simultaneously. | Serial transactions |
| 23 | UART, I²C and SPI trade-offs | UART provides asynchronous point-to-point framing. I²C shares two open-drain signal lines across addressed devices. SPI provides synchronous clocked shifting and typically needs a select per device. | Serial transactions |
| 24 | Sections, alignment and SRAM | Code and constants typically live in Flash. Initialized globals are copied to .data in SRAM. Static zero-initialized globals occupy .bss. Call frames use stacks and runtime allocations use a heap. | MCU and Uno R4 board |
| 25 | FreeRTOS heap schemes | heap_1 allocates without freeing. heap_2 frees without adjacent-block coalescing. heap_3 wraps the C allocator. heap_4 coalesces adjacent blocks and heap_5 spans multiple configured regions. | — |
| 25 | Stack high-water mark and overflow | Stacks hold local data and saved context. Large locals and deep call chains increase demand. The high-water mark estimates the minimum unused stack observed, typically in stack units. An overflow check or hook helps detect problems. | Context switch |
| 26 | Memory protection and defensive checks | An MPU enforces permissions for configured regions. A permission failure can trigger MemManage when enabled. Invalid bus accesses can raise BusFault. A HardFault can result from escalation. Check bounds and allocation results in code. | — |
| 26 | Stack checking methods | FreeRTOS can check the task stack pointer at context switches. A stronger option also checks a known pattern near the stack boundary. A hook helps diagnose a detected overflow but cannot guarantee prevention. | Context switch |
| 27 | Queue copy, backpressure and sizing | A FreeRTOS queue copies a fixed number of bytes per item. Producers and consumers may wait with timeouts. Buffer capacity absorbs finite bursts. For pointer items, the pointed-to data still needs a lifetime and ownership policy. | Sensor-to-actuator path |
| 27 | Queue wait and full-queue policy | Queue sends can wait when full and receives can wait when empty, subject to their timeout. A deadline-sensitive producer should choose whether to drop, count, retry or signal backpressure when enqueue fails. | Sensor-to-actuator path |
| 28 | Direct-to-task notification | A notification targets a specific task and can represent a pending event, a count or bits, depending on API. It uses receiving task metadata and avoids a separate queue. Use the dedicated FromISR form when called in an ISR. | Sensor-to-actuator path |
| 29 | Software timer service task | A software timer uses tick-based kernel timing and invokes callbacks from the timer daemon task. A slow callback delays other callbacks. Use one-shot versus auto-reload for different repeat behavior and hand off long work. | Preemptive scheduler |
| 30 | Power, energy and idle sleep | Electrical power P=VI and energy E=P×t for constant power. Average power is the time-weighted mean. Dynamic power is approximately αCV²f. Tickless idle may suppress tick wakeups when work is blocked. | Timer and waveform bench |
| 30 | Tickless idle and wake sources | When the kernel predicts a long idle interval, tickless idle can suppress periodic tick wakeups. A permitted timer or external interrupt wakes the MCU. The port accounts for elapsed ticks. | Preemptive scheduler |
| 31 | Response, waiting and turnaround | Response is first run minus arrival. Turnaround is completion minus arrival. For a CPU-only job, waiting is turnaround minus total CPU time. A shorter round-robin quantum can improve response but increases context switching. | Preemptive scheduler |
| 31 | FCFS, SJF, SRTF and round robin | FCFS uses arrival order. Nonpreemptive SJF selects the shortest available next burst when the CPU frees. SRTF chooses the shortest remaining burst and can preempt. Round robin rotates Ready jobs after a time quantum. | Preemptive scheduler |
| 32 | Preemptive, cooperative and round robin | Preemptive fixed-priority selects the highest-priority Ready task. Cooperative execution relies on blocking or yielding. Round robin rotates eligible peers on time slices when enabled. | Preemptive scheduler |
| 33 | RMS, DMS and EDF | RMS assigns fixed priorities by shortest period under implicit deadlines. DMS ranks shorter relative deadlines first. EDF dynamically ranks ready jobs by earliest absolute deadlines. Use each policy under its stated assumptions. | Preemptive scheduler |
| 33 | Utilization bound and response-time analysis | Utilization is Σ C/T. The RMS Liu–Layland bound n(2^(1/n)−1) is sufficient for the stated implicit-deadline model. If it fails, response-time iteration adds higher-priority interference until it converges or exceeds the deadline. | Preemptive scheduler |
| 33 | Absolute deadlines under EDF | Compute each job's absolute deadline as its release plus its relative deadline. EDF picks the smallest absolute deadline among Ready jobs, so the priority order can change at each release. | Preemptive scheduler |
| 34 | Code Flash, data Flash and erase sectors | In the course Uno R4 map, default bootloader begins at 0x00000000, app at 0x00004000, SRAM at 0x20000000, and data Flash at 0x40100000. Programming clears bits from 1 to 0. Erase restores a whole block to ones. | MCU and Uno R4 board |
| 34 | ROM boot versus update bootloader | A hardware-selected vendor programming mode and an update bootloader in code Flash are different entry paths. To start an app image a bootloader verifies the image and uses its vector table, including initial SP and reset handler. | MCU and Uno R4 board |
| 34 | Flash wear and partition boundaries | Programming and erasing consume time and repeated erases wear Flash. Keep regions aligned to hardware erase boundaries and isolate frequently changed settings from code. Data Flash is intended for persistent records. | MCU and Uno R4 board |
| 35 | Polling, interrupts and DMA | Polling spends CPU time checking readiness. Interrupt-driven transfer runs a handler per event or unit. DMA moves a configured block without CPU copying each item. A completion event allows the CPU to process the buffer after ownership changes. | Sensor-to-actuator path |
| 35 | DMA buffering and ownership | A descriptor or channel config controls addresses, increment modes, width and transfer count. A completion event establishes when the task may consume newly transferred data. Ping-pong buffers alternate producer and consumer ownership. | Sensor-to-actuator path |
| 36 | Driver, HAL and portability | The driver handles device-specific registers and interrupts. A HAL provides stable interfaces across platform implementations. Application code depends on the interface and board binding supplies the implementation. | Sensor-to-actuator path |
| 36 | Layered firmware interfaces | A layered embedded design places application logic above services and kernel facilities, with HAL and device drivers mediating access to the hardware. Put policy, portable peripheral operations, and silicon-specific setup where they belong. | Sensor-to-actuator path |

## Visual material incorporated

| Source | Visual evidence used | Application |
|---|---|---|
| L3 slides 7–12 and L4 slides 9, 13, 17–20 | Board pinout, MCU block diagrams, core registers and address-space figures | Selectable cutaways, die labels, pin-map troubleshooting and address-map drills |
| L5 slides 12–16 and L6 slides 5–9 | AVR and R4 GPIO register examples and visual bit-mask examples | Bit bench, code traces, mask writing and DDRB/PORTB configuration |
| L8 slides 13–17, L10 slides 11–18 and L11 slides 6–10 | Task execution traces and outgoing/incoming stack-context diagrams | Timeline blocks, context ordering and TCB location matching |
| L14 slides 12, 16–17 and L15 slides 8–11, 20–21 | GPIO circuit, bounce waveform and ISR-to-task code | GPIO pad explanation, debounce reasoning and sensor-to-actuator event path |
| L17 slides 9–18, L18 slides 12–16 and L20 pages 1, 5–7 | Clock tree, compare interrupt code and timing plots | Pulse train controls, compare math and waveform interpretation |
| L21 pages 1–5, L22 pages 7–11 and L23 pages 1–3 | Serial framing, I²C write transaction and SPI signals/modes | Steppable bus traces, order exercises and contention questions |
| L24 pages 1–5, 7–10; L27 page 1; L28 pages 4–8; L29 page 5 | Memory layout, fragmentation and inter-task message diagrams | Memory-region questions and applied queue, notification and timer exercises |
| L31 slides 7–19, L32 pages 4, 6, 9, 13 and L33 pages 4–12 | Gantt charts, policy traces and response-time working | Scheduler controls, task placement and utilization/RTA calculations |
| L34 pages 3–8, L35 pages 3, 5–6 and L36 pages 3–6 | Memory-map table, DMA handoff and layered interface figures | Boot address matching, DMA handoff exercises and HAL portability work |

## Assessment evidence

- The solved midterm shows four recurring patterns. It asks learners to classify deadlines and justify hardware choices, compute bit-mask effects and show values, debug high-priority waiting behavior, and explain and repair a lost update. The local bank changes scenario, values and tasks while preserving the reasoning expected.
- The midterm sample includes exact register and pointer interpretation, arithmetic, comparison and code-completion prompts. Its register/pinout and code screenshots informed the structured visual and C exercises.
- The final sample calls for terminology, Uno R4 specifics, measurements, timed task creation, serial buses, clocks, race conditions, DMA, memory/Flash, HAL and scheduling traces. It says the exam covers lectures 1–36, with about 80% post-midterm. The later final announcement supplies the section format used by the mock.
- The TTA handout informs major/minor cycles, offline dispatch and frame reasoning. The mock tests the hyperperiod, frame alignment and deadline bound, execution budget, and dispatch table placement. The tentative schedule was used for the final date and context. Actual lecture files supply numbering and titles.

## Announced final sections

| Question | Points | Principal lecture references |
|---|---:|---|
| Q1 · Short questions across the whole course | 20 | Samples course foundations, embedded C, timing, architecture, and systems integration across early and late lectures. |
| Q2 · Time-triggered architecture and static schedulers | 20 | L18–19 and the TTA handout |
| Q3 · On-chip communication protocols | 20 | L21–23, UART, I²C and SPI |
| Q4 · FreeRTOS queues, ITC and memory management | 20 | L24–28 |
| Q5 · CPU scheduling algorithms | 20 | L31–33 |

## Boundaries

Section ranges trace the model explanations to the source. The bank covers the main course topics and selected applications. Small secondary diagrams and screenshot annotations, all raw assessment items, detailed register fields, board-specific timing quirks, and exhaustive variants of every subtopic were outside the verified coverage. The browser models reconstruct selected behavior for study.
