const decks = [
  {
    id:'whole', short:'Whole course', title:'Whole-course review',
    description:'The key terms and quick calculations for the short-answer question.',
    text:`# Embedded systems and hardware
Embedded system~A computer built into a larger device to do a specific job. A washing machine controller is an example.~L2
Real-time system~The result has to be correct and arrive by the time it is needed.~L2
Hard deadline~Missing the deadline is unacceptable because it can cause a system failure or unsafe behavior.~L2
Firm deadline~A late result has no value. The system can tolerate occasional misses and discards the late result.~L2
Soft deadline~A late result is still useful, but quality drops. A delayed video frame can make playback less smooth.~L2
Determinism~The timing is predictable enough to bound how long a response can take.~L2~determinism
Synchronous vs. asynchronous events~A periodic timer release is predictable in time. A button press can arrive at any time.~L2
CPU, MCU and board~The CPU executes instructions. An MCU adds memory and peripherals on the same chip. The board adds connectors, power and other support parts.~L3~mcu
Chip vs. board~A chip is an integrated circuit in one package. A board mounts that chip with support parts such as power regulation and connectors.~L3
What to compare when choosing an MCU~Check CPU width and clock, available Flash and SRAM, and the peripherals and pins the job needs. More hardware can add cost or power use.~L3, midterm review
Uno R3 vs. Uno R4~R3 uses an 8-bit ATmega328P at 16 MHz. R4 uses a 32-bit RA4M1 Cortex-M4 at 48 MHz. Their pin mappings and peripheral registers differ.~L3–4
Flash vs. SRAM~Flash retains code or saved settings without power. SRAM holds working data while the MCU is powered.~L3–4, L24
Harvard vs. unified address map~The AVR in the Uno R3 separates program and data memory. The Uno R4 offers a unified address map for code, data and peripherals.~L4, L24
Register~A small storage location that holds CPU state or a peripheral's settings, data or status. The register map tells you what each field does.~L4–6
Memory-mapped I/O (MMIO)~A CPU load or store at a special address reads or writes a hardware register.~L4, L6~address
Address-space size~The number of distinct locations a processor can select. More address bits give more locations. A location is one byte on a byte-addressed map.~L4
SP, LR and PC on Cortex-M~SP tracks the top of the stack. LR commonly holds the return address. PC tracks instruction flow.~L4
Reset and boot sequence~Reset sends the processor into its startup path. Startup code sets up memory and hardware, then starts the application.~L4, L34
Reset vector~On Cortex-M reset, the first vector-table word gives the initial main stack pointer. The next gives the reset handler entry.~L4~vector
# Embedded C and I/O
GPIO~A pin the MCU can configure to read a digital input or drive a digital output.~L5, L14
DDRx, PORTx and PINx~On AVR, DDRx selects input or output. PORTx sets the output latch or controls the pull-up in input mode. PINx reads the pin level.~L5~gpio
Uno R3 D13~D13 maps to PB5. Set DDRB bit 5 for output, then set or clear PORTB bit 5 for the output level.~L5
Bit mask~A bit pattern that selects which positions an operation changes or inspects.~L5–6
Bit shift~A left shift moves bits to higher positions. A right shift moves them to lower positions. Shift a 1 left to build a one-bit mask.~L5–6
Pointer~A value that holds a memory address. A correctly typed pointer can be used to access a variable or memory-mapped hardware register.~L6
Set a bit~Use bitwise OR with a mask. A one in the mask sets the chosen bit and the other bits stay as they were.~L5–6
Clear a bit~Use bitwise AND with the inverted mask. The chosen bit is cleared and the other bits are preserved.~(1u << n). AND with the inverted mask clears bit n and preserves the other bits.~L6
Toggle a bit~Use bitwise XOR with a mask. A one in the mask flips the corresponding bit.~L6
Read a bit as 0 or 1~Shift the desired bit down to the lowest position and mask out the others.~L6
volatile~Tells the compiler that a value can change outside normal code flow, as with a peripheral register. It does not make an increment atomic.~L6, L12~volatile
Peripheral struct~A C struct can give names to registers at fixed offsets. Check field types, alignment and padding against the actual register layout.~L6
Compile, link and load~Compile makes object files. Link resolves references and places code and data. Load transfers the firmware image to the MCU.~L7~build
Linker script~Tells the linker which memory regions exist and where to put sections such as code, globals and constants.~L7
Make vs. CMake~Make runs build rules. CMake can generate build rules for Make or another backend.~L7
Pin multiplexing~Selects whether a physical pin is GPIO or carries a peripheral signal such as SPI clock.~L14~pins
Pull-up and active-low button~A pull-up keeps an input high when the open button leaves it disconnected. Pressing a switch wired to ground reads low.~L14
Pull-down resistor~Keeps an otherwise disconnected input low. A switch wired to the supply can drive that input high when pressed.~L14
Switch bounce~One mechanical press can produce several fast electrical edges. Wait for a stable state before counting another press.~L14–15~debounce
Interrupt latency~The time from an interrupt-triggering event until the ISR starts. Interrupt masking or higher-priority work can increase it.~L15, L20
Polling vs. interrupts~Polling checks for an event repeatedly. An interrupt lets hardware request CPU attention when an event occurs.~L15
NVIC and vector table~The NVIC prioritizes Cortex-M interrupts. The vector table gives the address of each handler.~L15~nvic
ISR best practice~Acknowledge the event and do the minimum required work. Use an ISR-safe API to wake a task for longer work.~L15~isr
# RTOS and timing
RTOS and kernel~A real-time operating system provides predictable mechanisms for running concurrent work. The kernel manages tasks, scheduling and core services such as queues.~L8–10
Scheduler and task priority~The scheduler picks eligible work. In the course’s preemptive FreeRTOS model, the highest-priority Ready task can run.~L8–10
Super-loop~One loop handles work in sequence. If one operation busy-waits, later operations wait too.~L8~superloop
Concurrency on one core~Several tasks make progress over time because the scheduler switches among them. Only one executes at a time.~L8–9
Ready vs. Running~A Ready task is eligible to use the CPU. A Running task currently has it.~L9–10
FreeRTOS vTaskDelay()~Puts the caller in Blocked for the requested ticks. Another Ready task can run meanwhile. When the delay ends, the caller becomes Ready again.~L9–10
Preemption and time slices~Higher-priority work can interrupt running work. With time-slicing on, equal-priority Ready tasks can take turns.~L10, L31–32
Starvation~A Ready task can wait indefinitely if the scheduler always has higher-priority work to run.~L10, L31
Blocked vs. Suspended~A Blocked task waits for an event or timeout. A Suspended task stays out of scheduling until explicitly resumed.~L9–10~states
Task creation~xTaskCreate specifies the task function, name, stack depth, argument, priority and optional handle. Stack depth uses port-defined stack units.~L9~create
TCB and saved stack pointer~The TCB holds task metadata such as priority and saved stack pointer. A task's saved CPU frame usually lives on its stack.~L10–11~context
Context switch~Save the outgoing task's CPU state, choose a Ready task, and restore that task's saved state so it can resume.~L10–11
State machine~A system with named states, an initial state and rules for changing state when events happen.~L11–12~fsm
Moore vs. Mealy outputs~Moore output depends on the current state. Mealy output can depend on the current state and an input.~L11
Race condition~A result depends on how work interleaves. Two tasks reading 10 and independently writing back 11 lose one increment.~L12–13~race
Critical section~A short stretch of code that must be protected while it touches shared state. Protect the full read–modify–write.~L12–13
Mutex vs. semaphore~A mutex locks a resource for an owner. A semaphore can signal an event or count available units.~L13–14~mutex
System clock and SysTick~The system clock drives the core. SysTick is a Cortex-M timer often used to generate periodic kernel tick interrupts.~L17
RTC vs. watchdog~An RTC tracks clock/calendar time. A watchdog can reset a stalled system when it stops showing healthy progress.~L17, L20
Clock drift~A clock slowly gains or loses time because its actual frequency differs from the reference.~L17
Prescaler~Divides the timer input clock, so the timer advances less often.~L17–18
Frequency and period~Frequency is how often a signal repeats. Period is the duration of one cycle. A faster repeating signal has a shorter period.~L17–18
PWM duty cycle~The share of one cycle spent high. Increasing it leaves the output high for more of each cycle.~L17–18~pwm
Latency vs. jitter~Latency is delay from event to response. Jitter is how that timing varies from one occurrence to the next.~L20~jitter
Watchdog refresh~Refresh only after the required work made progress. A periodic ISR may still run while the main work is stuck.~L20~wdt
Software timer daemon~FreeRTOS software-timer callbacks run in one service task. Keep callbacks short so one callback does not delay the others.~L29~softtimer
One-shot vs. auto-reload timer~A one-shot timer fires once per start. An auto-reload timer repeats until stopped.~L29
# Power, boot and integration
Power and energy~Power is how quickly energy is used. Energy is the total accumulated while the device operates.~L30
Average power~The average rate of energy use across modes. Spending more time in sleep generally lowers it.~L30~power
Active, idle and sleep~Active means useful CPU work is running. Idle means there’s no Ready application work. Sleep uses a hardware power mode and a wake event to resume.~L30
Tickless idle~The kernel can suppress ticks during long idle intervals and wake for the next needed event.~L30~tickless
Code Flash vs. data Flash~Code Flash holds executable firmware. Data Flash stores persistent application data such as calibration values.~L34
Flash erase and program~Programming changes 1 bits to 0. To change a 0 back to 1, erase the containing block and reprogram the data you need to keep.~L34~flash
Uno R4 memory map~These are the course map's bases: code Flash 0x00000000, application 0x00004000, SRAM 0x20000000, peripherals 0x40000000 and data Flash 0x40100000.~L34
Software bootloader~A small startup/update program that selects or validates an app image and hands off to its reset handler.~L34~boot
Vendor ROM boot mode~A hardware-selected programming path for interacting with the chip's factory-provided boot code.~L34
DMA~Direct memory access moves a configured block between memory and a peripheral without the CPU moving every item.~L35~dma
Ping-pong buffers~DMA fills one buffer while a task processes the other. Swap ownership after completion.~L35~dmabuffers
Interrupt-driven I/O vs. DMA~An interrupt can ask the CPU to handle or copy data. With DMA, hardware moves a configured block and can interrupt when the transfer finishes.~L35
Six firmware layers~Bottom to top: hardware → low-level drivers → HAL → BSP and external drivers → RTOS and middleware → application.~L36
Board support package (BSP)~Supplies board-specific details, such as which physical pin a logical signal uses. The HAL exposes common hardware operations.~L36
Driver vs. HAL~A driver knows the specific hardware registers. A hardware abstraction layer gives app code a consistent interface to work across boards.~L36~hal
`
  },
  {
    id:'tta', short:'TTA & static scheduling', title:'Time-triggered architecture & static scheduling',
    description:'Scheduler behavior, the timeline, hardware timing, and frame checks.',
    text:`# How the scheduler works
Time-triggered architecture (TTA)~Work runs at planned times. A periodic hardware timer tells the scheduler when to advance.~L18–19
Event-triggered execution~Work starts in response to an event, like a button press or a message arriving.~L18–19
Static schedule~The tasks, their order and their timing are planned before the system runs.~L18–19
Static cyclic executive~Code that follows the static schedule. It goes back to the beginning after the last slot and repeats.~L19~static
Dispatch~Start the job assigned to the current slot. If the slot has no assigned work, the CPU can stay idle.~L19, TTA handout
Non-preemptive execution~Once a job starts, the scheduler lets it finish before it dispatches the next job. An interrupt can still run.~L19, TTA handout
Determinism~Timing is predictable under the assumptions used to plan the schedule, such as bounded execution time.~L19–20
Offline dispatch table~A list of which jobs should run in each frame. The cyclic executive follows this list at runtime.~L19, TTA handout~dispatch
# Reading the timeline
Task vs. job~A task is recurring work. A job is one instance of that work. A sensor task can release a new job every 5 ms.~L19, TTA handout
Release vs. start~A released job is eligible to run. It starts when it actually gets the CPU. It might wait between release and start.~L19, TTA handout
Period, WCET and deadline~Period is the time between releases. WCET is the most CPU time a job is assumed to need. A deadline says when the job must finish.~TTA handout, L32–33
Relative vs. absolute deadline~A relative deadline is time allowed after release. An absolute deadline is the finish-by point on the timeline.~L19, TTA handout
Minor cycle (frame)~One window, also called a slot, in the schedule. It holds scheduled jobs or stays idle.~L19, TTA handout~minor
Major cycle (hyperperiod)~One full pass through the repeating schedule. At the end, the same pattern begins again.~L19, TTA handout~major
Idle margin~Also called slack here. It is the time left in a frame after accounting for the scheduled work.~TTA handout
Frame overrun~The scheduled work runs past the end of its allotted frame. That can delay work in the next frame.~L19–20, TTA handout
# What keeps it on time
Hardware timer, tick and timer ISR~The timer produces regular ticks. Its interrupt service routine records each tick so the scheduler knows when to advance.~L17–19
System tick vs. frame~The tick is a periodic timer event. The frame is the scheduled work window. A frame may span more than one base tick.~L18–19, TTA handout
Prescaler~Divides the timer input clock, so the timer advances less often.~L17–19
Hardware timer compare~A compare match happens when the counter reaches the target value. Hardware can raise an interrupt at that point.~L17–19
Clear Timer on Compare Match (CTC)~In CTC mode the counter clears on a compare match. With the same clock and target, the counting pattern repeats at a regular interval.~L18–19
Latency~The time from a trigger until its response.~L20
Scheduling jitter~How much the event or response timing varies across occurrences.~L20
Clock drift~A gradual change in clock frequency over time. This can cause scheduled ticks to slowly move away from their expected times.~L17, L20
Guard band~Extra time reserved in or between slots to absorb timing variation. It reduces the time available for scheduled work.~L20
Watchdog~A timer that can reset the system if software fails to refresh it by its timeout. Refresh it only after checking that required work made progress.~L17, L20
Flag vs. tick counter~A flag records that at least one tick happened. A counter can tell the scheduler that several ticks went by before it caught up.~L19, TTA handout
Why keep the timer ISR short?~Long interrupt work can delay other events and introduce jitter. Record the tick quickly and let the scheduler dispatch longer work.~L19–20
Scheduling jitter and measurement~Jitter is variation in timing. Toggle a marker pin at the event of interest and use a scope or logic analyzer to compare many edges.~L20
# Frame checks
Frame alignment~Frame boundaries line up with the release grid. In the aligned course model, each task period must contain a whole number of frames.~TTA handout
Execution-fit test~Each unsplit job needs to fit inside a single frame, including the longest job.~TTA handout
Deadline-alignment test~Checks that a complete eligible frame can finish soon enough after a job is released.~TTA handout
Deadline check in the aligned case~When every release falls on a frame boundary, a job placed in its release frame can meet the deadline only if the work fits and the table respects the timing. The handout’s whole-frame test compares frame length with the deadline.~TTA handout
When no unsplit frame fits~An unsplit job cannot run in a frame that is shorter than its worst-case execution time. Reconsider the frame design or analyze a model that allows splitting.~TTA handout
Frame capacity~Add all the WCETs assigned to that frame. Each job can fit individually while their combined work still exceeds the frame.~TTA handout~budget
Legal frame placement~The job must already be released when its frame starts, finish by its absolute deadline, and fit with the other jobs placed there.~TTA handout
`
  },
  {
    id:'protocols', short:'Communication', title:'On-chip communication protocols',
    description:'UART, I²C and SPI, from wires to frames and timing.',
    text:`# UART
UART~A hardware peripheral that sends serial bits without a shared clock. Both sides agree on baud rate and frame format.~L21
UART wiring~Connect A's TX to B's RX and B's TX to A's RX for both directions. The devices need a shared voltage reference and compatible logic levels.~L21
Asynchronous vs. synchronous serial~An asynchronous link uses matching local timing and start detection. A synchronous bus sends a clock along with data.~L21–23
UART full duplex~Two separate data lines let both devices send at the same time. A three-wire connection adds common ground.~L21
Baud vs. bit rate~Baud counts symbols per second. Typical binary UART carries one bit per symbol, so baud and bits per second have the same number there.~L21
UART idle and start bit~A typical logic-level UART line idles high. The start bit drives it low so the receiver can align its sampling.~L21
8N1 frame~One start bit, eight data bits, no parity and one stop bit. That's ten bit times per byte, usually with the data sent least-significant bit first.~L21~uart
Baud, bit time and throughput~Baud is symbols per second. Faster baud shortens each bit time for ordinary binary UART. Start and stop bits take time but do not carry payload.~L21
UART sampling~The receiver oversamples with its own clock, meaning it checks the line several times per bit period. The start edge helps it find the middle of the data bits.~L21
Parity and framing error~Parity can detect some flipped bits. A UART framing error occurs when the receiver samples the expected stop bit and sees the wrong level.~L21
UART TX ring buffer~Writing adds bytes to a finite software buffer. The transmitter drains them at wire speed. The write can block if the buffer is full.~L21–22~buffer
UART RX ring buffer~An interrupt moves received bytes from hardware into the software buffer. The app must drain it fast enough, or incoming bytes can be lost.~L21–22
# I²C
I²C signals~SDA carries data and SCL carries the clock on a shared two-wire bus. Multiple targets can listen at different addresses.~L22
Open-drain and pull-ups~Devices can pull a line low or release it. A pull-up brings it high when every device releases it.~L22
I²C controller and target~The controller starts the transaction, supplies the clock and sends the target address. Multiple targets can listen on the same wires.~L22
I²C idle and half duplex~Both lines idle high with pull-ups. The shared SDA line moves data in one direction at a time.~L22
I²C address and direction~A common address byte has 7 address bits plus one read/write bit. 0 is write and 1 is read.~L22
I²C START and STOP~SDA falling while SCL is high is START. SDA rising while SCL is high is STOP.~L22~i2c
When I²C data is valid~Normal data is stable while SCL is high and changes while SCL is low. START and STOP are exceptions.~L22
ACK vs. NACK~On the ninth clock, the receiver pulls SDA low for ACK. Leaving it high means NACK.~L22
I²C write order~START → address plus write bit → ACK → data byte → ACK → STOP. Repeat the data and ACK for more bytes.~L22
Repeated START~A controller starts another address phase without releasing the bus with STOP. A common use is selecting a target register before reading it.~L22
I²C register index~A separate data byte can select a register inside an addressed target. The bus address selects the device itself.~L22
I²C read ending~The controller typically NACKs the last received byte, then releases the transaction with STOP.~L22
Clock stretching~A target can keep SCL low to ask the controller to wait. A real system needs a bounded policy for a line that stays low.~L22
I²C arbitration~A controller sending high releases SDA. If it reads low instead, another controller has won that bit, so it backs off.~L22
I²C task locking~Protect the whole transaction, including any repeated START sequence. A lock around one byte can leave the shared bus open to interference.~L22–23
# SPI and comparison
SPI signals~SCK is the clock, COPI/MOSI sends data to a peripheral, CIPO/MISO returns data, and chip select chooses the peripheral.~L23~spi
SPI full duplex~Each clock can shift one bit in each direction simultaneously. Reading often requires sending dummy bits to generate clocks.~L23
SPI chip select~Usually an active-low line. Assert it for the intended target, keep it asserted for that transaction, then deassert it.~L23
Push-pull vs. open-drain~Typical SPI outputs actively drive high and low. An I²C open-drain output pulls low or releases the line for a pull-up to bring high.~L22–23
CPOL~Clock polarity. CPOL=0 idles SCK low. CPOL=1 idles it high.~L23
CPHA~Clock phase. CPHA=0 samples on the leading edge; CPHA=1 samples on the trailing edge of each clock pulse.~L23
SPI modes~Mode 0 idles low and samples rising. Mode 1 idles low and samples falling. Mode 2 idles high and samples falling. Mode 3 idles high and samples rising.~L23
Mode 0 vs. mode 3 sampling~Mode 0 leads with a rising edge and samples there. Mode 3 leads with a falling edge and samples on the trailing rising edge.~L23
SPI multi-device transaction~Set the target's mode and clock, assert its select, transfer the full message and release select. Protect that sequence from other tasks.~L23
SPI address and acknowledgment~Basic SPI uses chip select instead of bus addressing and has no universal ACK bit. Device commands and responses depend on the peripheral.~L23
Which serial protocol should I pick?~UART fits a simple point-to-point link. I²C fits several addressed devices on two lines. SPI fits fast, short links with a clock and chip selects.~L21–23~serialchoice
When to use a logic analyzer~Check UART baud and frame bits, I²C START/STOP and ACK, or SPI clock phase and chip select. Compare the trace against the chosen format.~L21–23
# Sharing a peripheral
Complete transaction~The full exchange the peripheral expects. Protect it from another task taking over midway, for example between choosing an I²C register and reading it.~L21–23
Mutex around a peripheral~Take the mutex before starting the whole exchange and release it after finishing. For SPI, include mode changes, chip-select changes and the data transfer.~L22–23
Priority inheritance during a transaction~A low-priority task that owns a mutex may get a temporary boost when a higher-priority task waits for it. This helps the owner finish and unlock.~L13–14, L22–23
UART gatekeeper task~One task owns the serial interface. Other tasks queue whole messages so prints do not interleave or stall a timing-critical caller.~L21–22
I²C gatekeeper task~One task owns the bus and handles requests from a queue. A caller can hand off a request while the owner handles the driver's wait and the full transaction.~L22
`
  },
  {
    id:'freertos', short:'FreeRTOS', title:'FreeRTOS queues, ITC & memory',
    description:'Message passing, notifications, synchronization, and memory behavior.',
    text:`# Queues
Inter-task communication (ITC)~Ways for tasks to send data or signal events, such as queues, notifications and semaphores.~L27–28
FreeRTOS queue~A fixed-capacity buffer that transfers items between tasks. Normal send-to-back and receive operations make it FIFO.~L27~queue
xQueueCreate(length, itemSize)~Creates space for length items, each itemSize bytes. It returns a QueueHandle_t, or NULL if creation fails.~L27
What does a queue copy?~It copies the bytes of the configured item. A queued pointer copies the address only. The pointed-to object needs a separate lifetime and ownership rule.~L27
Queue by value vs. by pointer~By value gives the consumer its own copy. By pointer avoids a large copy, but both tasks must know who owns the object and when it may be reused.~L27
Producer and consumer~A producer sends samples or requests. A consumer receives and processes them. Buffer space absorbs short bursts.~L27
Queue timeout~A task may block waiting for space to send or for data to receive. A zero timeout returns immediately. Check whether the operation succeeded.~L27~timeout
Full queue under sustained load~If a producer sends faster than the consumer can drain indefinitely, a finite queue eventually fills. Increase processing capacity or define a drop or backpressure policy.~L27
xQueueReceive vs. xQueuePeek~Receive copies and removes the next item. Peek copies it without removing it.~L27
Single-slot overwrite mailbox~Use xQueueOverwrite on a queue of length one when the newest value matters more than older unconsumed values.~L27
Queue from an ISR~Use xQueueSendFromISR or another appropriate FromISR form. An ISR cannot block. Request the port's ISR-exit yield if a higher-priority task woke.~L27–28
Message vs. payload~A message is one item sent through the queue. Its payload is the data it carries, such as a sensor reading.~L27
QueueHandle_t~The handle identifies a particular queue. Pass the handle returned by xQueueCreate to the APIs that use that queue.~L27
Queue length vs. item size~Length is how many items fit. Item size is the number of bytes copied for each item.~L27
FIFO, front and back~Normal send adds to the back and receive takes from the front. Sending to the front puts that item ahead of older ones.~L27
Empty receive vs. full send~An empty queue has nothing to receive. A full queue has no space to send. Either call can block if its wait time allows.~L27
Blocked → Ready → Running~A Blocked task uses no CPU while it waits. When data, space or timeout ends the wait, it becomes Ready. It runs only after the scheduler picks it.~L9, L27
pdMS_TO_TICKS()~Converts a duration in milliseconds to a FreeRTOS tick count. Each tick's duration depends on the configuration, and very short waits can round down.~L27–28
portMAX_DELAY~Pass it for the longest wait. For queue calls it can mean wait indefinitely when INCLUDE_vTaskSuspend is enabled.~L27, Q4 checklist
xQueueSend~Copies one item into the back of a queue. It can wait for space for up to the requested number of ticks.~L27
xQueueReceive~Copies the front item out and removes it. It can wait for an item if the queue is empty.~L27
xQueueSendToFront~Adds a copy of the item at the front. The next receive takes it before the older queued items.~L27
xQueuePeek~Copies the front item out without removing it. The next receive can still get that same item.~L27
xQueueOverwrite~Replaces the value in a length-one queue, useful for a latest-reading mailbox.~L27
xQueueReset~Empties the existing queue and discards pending items. Its handle and configured capacity remain.~L27, Q4 checklist
uxQueueMessagesWaiting~Returns how many items are in the queue at the time you ask. With other tasks running, that count can change.~L27
uxQueueSpacesAvailable~Returns how many slots are free in the queue at the time you ask.~L27
pdPASS for queue calls~For send or receive, pdPASS means the operation succeeded. A full send or empty receive that times out does not return pdPASS.~L27
# ITC and synchronization
Direct-to-task notification~Send an event or a small value directly to a known task. The receiver can block until notified, with no separate queue object.~L28~notify
Notification storage~The receiving task's Task Control Block (TCB) stores notification state and a 32-bit value per slot. One slot does not hold a FIFO of separate messages.~L28
Notification as a count~A give can increment a pending count. The receiver can take one count or clear the accumulated count.~L28
Notification as bit flags~The sender can set bits to indicate different conditions. Two events that set the same pending bit may be represented as just one set bit.~L28
Queue vs. notification~Use a queue for distinct payloads and order. Use a notification to wake a known task or provide a small count or flags.~L27–28
Overwrite vs. no-overwrite notification~Overwrite can replace a pending value. No-overwrite refuses if one is pending. Neither stores a series of independent values like a FIFO.~L28
ulTaskNotifyTake vs. xTaskNotifyWait~Take is for count-style signaling. With pdTRUE it clears the count to zero, and with pdFALSE it decrements by one. Wait is for general notification values or flags.~L28
Deferred interrupt handling~The ISR acknowledges and signals. A normal task handles long work after the scheduler dispatches it.~L15, L28
Binary vs. counting semaphore~A binary semaphore contains 0 or 1 token and has no owner. Giving makes a token available and taking consumes it. A counting semaphore can hold multiple tokens up to its limit.~L13–14, L28
Mutex ownership~A task takes the mutex while using a shared resource and releases it when done. A task mutex is not the ISR signaling mechanism.~L13–14
Priority inversion~A high-priority task waits for a lock held by a low-priority task. A medium-priority task can preempt the owner and delay the release.~L14~inherit
Priority inheritance~The mutex owner can temporarily run at the waiting higher priority so it can finish and release the lock sooner.~L14
Atomicity vs. volatile~Atomic means other work cannot observe or interrupt the operation partway in the relevant way. Volatile only changes compiler treatment of accesses.~L12–13, L26
Synchronization vs. mutual exclusion~Synchronization coordinates when work proceeds. Mutual exclusion limits access to a shared resource to one task at a time.~L13–14
Shared resource~A variable, buffer or peripheral used by more than one execution context. Simultaneous access may need coordination.~L13
Race condition~A result depends on the order of overlapping operations. Two tasks can both read 10 and write 11, losing one increment.~L12–13
Read–modify–write~Read the old value, calculate the new one, then store it. counter++ may do all three separately, allowing a task or ISR to interrupt between them.~L12–13
Critical section macros~Pair taskENTER_CRITICAL() and taskEXIT_CRITICAL(). On the course Cortex-M port they mask interrupts up to a configured priority boundary. Keep the section short.~L12–14
Suspending the scheduler~vTaskSuspendAll() prevents task switches until xTaskResumeAll(). Interrupts can still run, so this does not protect against an ISR touching the data.~L13, Q4 checklist
Reentrant function~Safe to call again before an earlier call finishes, for example if an ISR interrupts a task that was already in the function.~L13
Counting semaphore example~Use a count of three to represent three interchangeable buffers. Taking reserves one available buffer and giving returns one.~L14
xSemaphoreGive vs. xSemaphoreTake~Give makes a token available. Take consumes a token or waits if none are available. With a mutex, the owner gives it back.~L13–14
xTaskNotify~Notifies a particular task. Its action can signal only, increment, set bits, overwrite the pending value, or refuse to overwrite it.~L28
xTaskNotifyGive~Sends a count-style notification by incrementing the target task's notification value.~L28
ulTaskNotifyTake~Waits for a nonzero notification count. pdTRUE clears the count to zero; pdFALSE subtracts one. The return value is the count before it was changed.~L28
xTaskNotifyWait~Waits for a pending notification and can copy out its value. Its masks can clear selected bits on entry or exit.~L28
Event group~Shared event bits let tasks wait for conditions. A task can wait for any selected bit or for all selected bits together.~L28
xQueueSendFromISR~The ISR-safe send-to-back call. It copies an item if there is room and returns without blocking if the queue is full.~L27–28
xTaskNotifyFromISR~The ISR-safe notification call. Use it to wake or signal the specific task that will do the deferred work.~L28
portYIELD_FROM_ISR~If the ISR made a higher-priority task Ready, this port macro can request a context switch when the ISR exits.~L15, L28
Gatekeeper task~Only this task talks to a shared peripheral. Other tasks queue requests, so operations stay in order and do not interrupt one another mid-transaction.~L22–23, L27
# Memory management
.text and .rodata~.text contains code and .rodata contains read-only data. On the course MCU they normally live in code Flash.~L24, L34
.data vs. .bss~.data holds initialized writable globals or statics copied into RAM at startup. .bss holds writable globals or statics initialized to zero.~L24~memory
Stack vs. heap~A stack holds active function frames and saved context. A heap holds blocks requested at runtime that last until freed, if the allocator supports it.~L24–25
Per-task stack~Each FreeRTOS task has its own stack. With dynamic task creation its stack storage can come from the FreeRTOS heap. Local arrays, nested calls and saved context use that space.~L24–25
Stack units~xTaskCreate stack depth is given in stack words in the Uno R4 examples, with four bytes per word. Check the port’s units before sizing the stack.~L9, L25
Static vs. dynamic RTOS allocation~Static creation uses storage supplied by the application. Dynamic creation requests storage from the configured FreeRTOS allocator.~L24–25
pvPortMalloc and vPortFree~The FreeRTOS allocation and release functions. Whether a block can be freed depends on the configured heap scheme.~L24–25
External fragmentation~Free memory is scattered into small holes. A request can fail even when the summed free bytes exceed the request.~L24–25
Coalescing~The allocator combines adjacent free blocks so they can serve a larger later request. It cannot combine holes separated by a live block.~L24–25
heap_1~Allocates but does not free. It suits objects created once and kept for the lifetime of the program.~L24–25
heap_2~Allocates with best fit and can free blocks. Adjacent free blocks stay separate, so the heap can fragment.~L24–25
heap_3~Wraps the C library allocator. Timing and fragmentation depend on that underlying allocator.~L24–25
heap_4~Allocates with first fit and merges adjacent free blocks when they are freed.~L24–25~heap
heap_5~Extends the coalescing approach to multiple configured, noncontiguous memory regions.~L24–25
Allocation failure~Check the returned pointer or handle before use. Possible causes include an exhausted heap and a largest free block smaller than the request.~L24–26
Stack high-water mark~The smallest amount of unused stack observed so far, usually in stack units. A low value means little tested margin.~L25~stack
Stack overflow check levels~The lecture's basic check compares the saved stack pointer at task switches. The stronger check also looks for a changed boundary pattern.~L25–26~overflow
Why a stack check can miss an overflow~A check runs only at certain times. Some brief or noncontiguous overwrites may escape detection. Exercise worst-case call paths.~L25–26
MPU vs. bounds check~An MPU blocks disallowed memory-region accesses. A software bounds check stops an index from reaching the wrong element within an otherwise legal region.~L26~mpu
MemManage, BusFault and HardFault~MemManage can report an MPU violation. BusFault can report a failed bus access. A fault can escalate to HardFault if it cannot be handled normally.~L26
Alignment and padding~Some data types work best or require addresses aligned to a boundary. A compiler can insert struct padding, so use sizeof for queue item sizes.~L24, L27
Stack frame and stack pointer~A stack frame can hold locals, return information and saved registers. The stack pointer tracks the stack position so a task can resume later.~L10–11, L25
configTOTAL_HEAP_SIZE~Sets the size of the FreeRTOS heap pool for schemes that use it, such as heap_4. Other allocators can get their memory from different sources.~L24–25
First fit vs. best fit~First fit takes the first free block large enough. Best fit takes the smallest free block large enough.~L24–25
Contiguous free block~One uninterrupted region of free memory. A request for one block cannot be split across separate holes.~L24–25
vApplicationMallocFailedHook~If enabled, FreeRTOS calls this hook when pvPortMalloc fails. It gives the app a place to log or respond to allocation failure.~L25
Stack overflow vs. buffer overflow~Stack overflow exceeds the task's stack space. Buffer overflow writes outside a specific buffer. Either can corrupt nearby data.~L25–26
uxTaskGetStackHighWaterMark()~Returns the smallest observed unused stack margin, in stack words. A small reading means there has been little spare stack in the runs measured.~L25–26
vApplicationStackOverflowHook~The callback FreeRTOS invokes when an enabled stack-overflow check detects a problem. Use it to identify the task and diagnose the failure.~L25–26
`
  },
  {
    id:'cpu', short:'CPU scheduling', title:'CPU scheduling algorithms',
    description:'Task switching, scheduling policies, and deadline checks.',
    text:`# How the CPU switches tasks
CPU scheduler~Chooses which eligible task gets the CPU next.~L31–32
Ready, Running and Blocked~Ready means eligible for the CPU. Running means executing now. Blocked means waiting for an event, a resource or a delay to end.~L9–10, L32
Context switch~The OS saves the task that is leaving the CPU and restores the saved state of the task that is taking over.~L10, L31
Context-switch cost~Saving and restoring task state takes CPU time. This is context-switch overhead.~L31
Preemption~The scheduler interrupts a running job to let another job run. The interrupted job can resume with its remaining work.~L31–32
Nonpreemptive scheduling~A running job keeps the CPU until its burst ends or it blocks. A newly Ready job must wait.~L31–32
Cooperative scheduling~A task gives up the CPU by blocking, finishing or explicitly yielding. Yielding gives the scheduler a chance to choose another eligible task.~L32
Fixed vs. dynamic priority~With fixed priority, each task keeps its assigned rank. With dynamic priority, the order can change while the system runs, such as when a job with an earlier deadline arrives.~L32
Dispatch~Choose a Ready job to use the CPU. Mark the CPU idle if no jobs are Ready.~L31–32
# General-purpose algorithms
FCFS~First-come, first-served. Run the job that entered the Ready queue first.~L31
Convoy effect~A long job at the front of the FCFS queue can hold up several shorter jobs.~L31
SJF~Shortest job first. Pick the Ready job with the shortest next CPU burst. In nonpreemptive SJF, the running job keeps its turn until the burst ends or it blocks.~L31
SRTF~Shortest remaining time first, also called SRT. Pick the Ready job with the least CPU time left. A new short job can preempt the current one.~L31
Priority scheduling~Run the highest-priority Ready job. A higher-priority arrival can take over in the preemptive version. In the nonpreemptive version it waits for the current burst to finish or block.~L31
Fixed-priority preemptive scheduling~Each task keeps an assigned priority. Run the highest-priority Ready task and preempt when a strictly higher-priority task becomes Ready.~L32~policy
Round robin~Each Ready job gets up to one time quantum. When its slice ends, a job with work left goes to the back of the Ready queue.~L31–32
Time quantum and time-slicing~A quantum or time slice is the maximum CPU time per turn. Time-slicing rotates the CPU among eligible peers.~L31–32
Time quantum trade-off~A small quantum usually improves responsiveness but increases switching. A very large quantum makes round robin behave like FCFS.~L31
FreeRTOS and equal priorities~With time-slicing enabled, FreeRTOS can rotate among Ready tasks at the same priority. This does not give lower-priority tasks a turn while higher-priority work stays Ready.~L10, L32
Starvation~A Ready job can keep getting passed over. For example, a low-priority task can wait indefinitely as new higher-priority work arrives.~L31
Multilevel feedback queue (MLFQ)~Moves jobs between priority queues based on how they use the CPU. L32 mentions it as a general-purpose policy.~L32
# Real-time algorithms
Relative vs. absolute deadline~A relative deadline is time allowed after release. An absolute deadline is the finish-by point on the timeline.~L32–33~edf
RMS~Rate monotonic scheduling gives fixed priority to the task with the shortest period. That task releases most often. The class model assumes deadline equals period.~L32–33~rms
DMS~Deadline monotonic scheduling gives fixed priority to the task with the shortest relative deadline. A task can have to finish before its next release.~L32–33
EDF~Earliest deadline first runs the Ready job with the earliest absolute deadline. If a new job has an earlier deadline, it can preempt. Its priority is dynamic.~L32–33
Least laxity first (LLF)~Run the Ready job with the least time it can afford to wait before its deadline. Lecture 32 lists this as an overview policy.~L32
Implicit, constrained and arbitrary deadlines~An implicit deadline equals the period. A constrained deadline is no longer than the period. An arbitrary deadline can be longer than the period.~L32–33
What changes at a release boundary?~Add newly released jobs to the Ready set. Compare their priorities or deadlines with the current job and keep the current job's remaining time if it is preempted.~L31–33
# Metrics and schedulability
Task vs. job~A task describes recurring work. A job is one released instance of that work.~L31–33
Release time~Arrival or release is when a job becomes eligible to run. It can wait in the Ready queue before starting.~L31–32
CPU burst, service time and remaining time~A CPU burst is a stretch of work that needs CPU time. Service time is the CPU time used to execute the work. Remaining time is how much CPU work the job still needs.~L31
Execution time and WCET~Execution time is CPU time the job actually needs. Worst-case execution time (WCET) is the upper bound used for planning.~L32–33
Period vs. deadline~Period T is the time between releases. Relative deadline D is the time allowed from release to finish.~L32–33
Response time in general scheduling metrics~In Lecture 31, measure arrival to the first response, often the first time the job runs. In Lecture 33 RTA, measure release to completion.~L31~metrics
Waiting time for a CPU-only job~All the time the job is Ready but off the CPU. Count waiting before its first run and waiting after any preemption.~L31
Turnaround time~Total time from the job’s arrival until its completion.~L31
Throughput vs. utilization~Throughput is jobs finished per unit time. Utilization is the fraction of available CPU time used or required.~L31
Schedulability~Whether every job can meet its deadline under the selected policy and assumptions.~L32–33
Critical instant~In the basic fixed-priority model, a task’s worst case occurs when it releases at the same time as all higher-priority tasks.~L33
Interference~Higher-priority jobs can use CPU time while a lower-priority job waits, delaying its completion. That higher-priority work is interference.~L33
Liu–Layland RMS bound~A quick utilization test for RMS. Passing guarantees deadlines under the class assumptions. If the task set is above the bound, the test gives no verdict.~L33~rta
When RMS is above the utilization bound~The test is inconclusive. The task set can still be schedulable. Check per-task response-time analysis under the course model.~L33
Response time in RTA~RTA computes worst-case time from release to completion. Check each task’s worst-case response time against its relative deadline.~L33
Harmonic periods~Longer periods are integer multiples of shorter ones. In the basic D=T model, harmonically related tasks can reach 100% utilization under RMS.~L33
U greater than 1~Demand exceeds the capacity of one CPU. The basic single-core model cannot run all those jobs on time.~L33
EDF utilization rule~With independent preemptible periodic jobs, deadlines equal to periods and negligible overhead, EDF can use all available CPU capacity.~L32–33
CPU utilization for periodic work~The shared CPU time required per unit time. Every periodic task contributes according to its execution time and how often it releases.~L32–33
`
  }
];

export const sections = decks.map(({text,...deck}, index) => {
  let group = '';
  const cards = [];
  for (const line of text.trim().split('\n')) {
    if (line.startsWith('# ')) {
      group = line.slice(2);
      continue;
    }
    const [term, definition, source, legacy] = line.split('~');
    const slug = term.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    cards.push({id:deck.id+'-'+slug, term, definition, source, legacy, group});
  }
  return {...deck, number:index+1, cards};
});
