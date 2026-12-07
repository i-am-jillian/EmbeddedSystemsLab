import { concepts, byConcept } from './course.mjs';
export const types = {
  single:'Multiple choice', multi:'Multiple select', truth:'True or false with justification',
  definition:'Short-answer definition', open:'Conceptual explanation', compare:'Comparison',
  number:'Numerical calculation', blank:'Fill in the blank', trace:'Code tracing', code:'Code writing',
  debug:'Code debugging', hardware:'Hardware identification', register:'Register / memory map',
  timeline:'Scheduling timeline', wave:'Waveform interpretation', order:'Order the steps',
  predict:'Behavior prediction', scenario:'Troubleshooting scenario', label:'Diagram labeling', match:'Matching'
};
const auto = (id, concept, type, prompt, answer, options = [], detail = {}) =>
  ({ id, concept, type, prompt, answer, options, difficulty: 'Medium', ...detail });
const sequence = (id, concept, type, prompt, slots, options, answer, detail = {}) =>
  auto(id, concept, type, prompt, answer, options, { slots, ...detail });
const written = (concept, type, prompt, key, criteria, steps, difficulty = 'Hard') =>
  ({id: concept + '-' + type, concept, type, prompt, answer: key, criteria, steps, difficulty});
const def = [byConcept.outcomes,...concepts].flatMap(c => [
  written(c.id, 'definition', 'Define “' + c.name + '” in your own words. Explain its purpose where applicable.',
    c.answer, c.answer.match(/.*?(?:\.(?= [A-Z]|$)|$)/g).map(x => x.trim()).filter(Boolean),
    ['Use equivalent terminology and examples where they describe the same technical behavior.'], 'Intro'),
  written(c.id, 'open', c.prompt, '', [], [])
]);
const applications = {
  major:['The least common multiple of 8 and 12 is 24 ms. Both timers release again at that boundary.','Use least common multiple','Give 24 ms'],
  minor:['Check that the frame can contain the longest nonpreemptive job and that each deadline satisfies 2m − gcd(m,Tᵢ) ≤ Dᵢ. In the aligned course model also check divisibility of each period.','Check execution fit','Check deadline alignment','Check period alignment'],
  budget:['No. Their worst-case times add to 2.3 ms, exceeding the 2 ms frame by 0.3 ms. Assign one elsewhere if its release and deadline allow it.','Add both WCETs','Compare against capacity'],
  dispatch:['Decide placement and a fixed order offline, and show the combined WCET fits before dispatching the jobs in that order each time the frame occurs.','Set placement and order offline','Check total WCET against frame'],
  outcomes:['Trace the physical edge through GPIO and a task to the output. Explain how you would measure whether its delay stays within a deadline.','Connect input, software and output','Describe a measurable timing requirement'],
  deadline:['The discarded frame is firm because a late result has zero utility. Delayed telemetry is soft if its late result still has value.','Classify both results','Explain value after the deadline for each'],
  determinism:['Bound the largest possible delay across conditions. An average can improve while rare delays increase, which can make missed deadlines more likely.','Distinguish average from worst case','Connect the worst case to deadlines'],
  mcu:['ADC is a peripheral inside the MCU. USB connector is a board component. The instruction set belongs to the Cortex-M4 CPU architecture.','Place ADC at MCU level','Place connector at board level','Place instruction set at CPU level'],
  address:['The bus decodes the MMIO address to a peripheral. Reading may expose hardware state and, for some registers, have a side effect. SRAM reads obtain stored bytes.','Distinguish bus destinations','Explain register behavior versus ordinary stored bytes'],
  vector:['The first word loads the initial main stack pointer. The second word supplies the reset handler entry, which the core branches to.','Name initial stack pointer and purpose','Name handler address and purpose'],
  gpio:['DDRB bit 5 configures output direction and PORTB bit 5 sets the output high. PB5 maps to D13 on Uno R3.','Explain direction bit','Explain latch bit','Map PB5 to D13'],
  masks:['Build the mask by OR-ing one shifted 1 per target position, invert it, then AND with the old value. Zeros clear the selected bits and ones preserve the others.','Build combined mask','Invert and apply AND','Explain preservation'],
  volatile:['A volatile access prevents optimization from assuming the register value is stable and reusing a cached value. A shared increment still consists of read, modify and write steps that can interleave.','Explain compiler access requirement','Explain why concurrency is a different issue'],
  build:['The linker resolves the reference to the symbol definition in the included objects or libraries. A declaration may be enough for the caller to compile.','Identify linking','Distinguish declaration from provided definition'],
  superloop:['Give each LED its own periodic task. Each GPIO update is short, and vTaskDelay or vTaskDelayUntil blocks the task so another Ready task can use the core.','Use independent periodic tasks','Name an RTOS blocking primitive','Explain single-core interleaving'],
  states:['A queue wait puts the task in Blocked. A send can make it Ready. It becomes Running when the scheduler dispatches it. A timeout can also make it Ready.','Blocked while waiting','Ready when unblocked','Running only after dispatch'],
  create:['The depth counts StackType_t entries, so 160 × 4 bytes = 640 bytes of stack. The TCB is a separate structure.','Correct units','Compute 640 bytes','Distinguish stack from TCB'],
  context:['The task stack contains saved registers including the continuation PC in the illustrated scheme. The scheduler retrieves the saved SP through the TCB so the task can restore the correct frame.','Describe saved PC and registers','Explain saved SP and TCB','Connect restoration to resuming execution'],
  fsm:['Start in Idle. On Start transition from Idle to Sampling. On Done return to Idle. Each transition can have a corresponding action such as triggering a sample or publishing it.','State the initial state','Give both transitions with events'],
  race:['A reads 40. B reads 40 and writes 41. A resumes and writes 41. Two increments should have produced 42.','Same old value read twice','Show writes of 41','Identify expected 42'],
  mutex:['Use a FromISR notification or binary semaphore for signaling. Use a task mutex around the complete peripheral transfer so the owning task can release it.','ISR-safe signal','Mutex ownership for task access','Protect whole transaction'],
  debounce:['Wait for the input to remain stable for a suitable interval or take consecutive stable samples, then emit one event for the accepted transition. Re-arm on debounced release as appropriate.','Require stability','Emit one event per accepted press'],
  isr:['The controller invokes the registered ISR, which acknowledges the event and signals a blocked task using a FromISR primitive. The task becomes Ready and updates the display when scheduled.','Describe ISR work','Use ISR-safe signal','Defer display update to task'],
  clocks:['Use RTC for calendar time, SysTick for the kernel timebase, and watchdog for recovery after stalled progress.','Choose all three and distinguish their jobs'],
  timercount:['2 MHz / 8 = 250 kHz, so 1 ms requires 250 timer ticks. TOP is 249 because zero is included.','Compute tick rate','Compute tick count','Subtract one for inclusive count'],
  static:['The combined phase repeats after LCM(4,6) = 12 ms. A nonpreemptive job must fit wholly in an eligible frame, which requires its execution time to fit inside that frame.','Calculate hyperperiod','Explain whole-job frame capacity'],
  jitter:['Observed latencies include 9 and 14 μs. The observed spread is 5 μs. More samples under load are needed to estimate a worst case.','Identify individual latencies','Calculate observed spread'],
  wdt:['An ISR might continue while the application is stalled. Feed the watchdog from a supervisor that confirms all required work has progressed.','Identify falsely healthy ISR','Describe progress-gated refresh'],
  uart:['The receiver detects the start transition and uses its locally configured baud to sample subsequent bits near their centers. Both endpoints agree on baud and framing.','Use start edge as phase reference','Mention matching baud and framing','Describe bit-center sampling'],
  buffer:['The buffer fills if generation outruns the baud-limited transmitter. Subsequent writes can block. Rate-limit or queue messages to a gatekeeper outside the critical loop.','Explain finite-burst versus sustained rate','Describe timing effect','Offer a suitable architecture'],
  i2c:['START, seven address bits and the write direction, ACK, data byte, ACK, then STOP. The receiver owns SDA on the ACK bit.','Place START and STOP','Include address plus direction and data','Place ACK after each byte'],
  spi:['Lock device configuration, select, full transfer and deselect as a unit. A bus owner or a task mutex prevents another device changing settings or select mid-frame.','Protect timing-mode configuration','Protect select through deselect','Describe task coordination'],
  memory:['Initialized static counter goes into .data, uninitialized static array into .bss, automatic local usually on the stack or in a register, instructions in code Flash.','Place .data and .bss correctly','Place automatic local and code'],
  heap:['heap_5 is appropriate because it supports multiple noncontiguous configured regions and freeing. Initialize those regions before allocating.','Name heap_5','Explain both requirements'],
  stack:['Five stack units were unused at the deepest observed point. Exercise rare paths, interrupts and deep call chains on the target, and compare the margin to requirements.','Interpret minimum unused space','State testing limitation and next measurement'],
  mpu:['Configure permission regions so certain addresses cannot be accessed by unauthorized code. Check the application input index before touching a legal region so a write cannot reach the wrong element.','Explain region-level enforcement','Explain bounds within a region'],
  queue:['The queue copies only the address. A reused producer buffer can be overwritten before the consumer dereferences it. Queue the complete record or transfer ownership of a separate buffer.','Explain shallow pointer copy','Show producer reuse timing','Offer a valid ownership/copy fix'],
  notify:['Use a queue for four distinct payloads and their order. A direct notification can wake the consumer or count events, but does not retain a FIFO of four payloads.','Choose queue for distinct payloads','Distinguish notification use'],
  softtimer:['Callbacks share the daemon, so other due callbacks wait behind the 40 ms callback. Send work to a worker task and return quickly.','Explain shared execution context and delay','Defer work outside callback'],
  power:['A longer execution time can offset smaller instantaneous power since energy integrates power over time. Fixed background or leakage costs can grow with duration.','Relate energy to power and runtime','Explain how running longer changes the comparison'],
  metrics:['Response = 5−2 = 3. Turnaround = 11−2 = 9. Waiting = 9−4 = 5.','Correct response','Correct turnaround','Correct waiting'],
  policy:['With preemption, the waking higher-priority Ready task can run immediately. In cooperative scheduling it waits for the current task to yield or block.','State preemptive result','State cooperative result with condition'],
  rms:['RMS prioritizes period 6 over period 10. DMS prioritizes relative deadline 3 over deadline 6. The given deadlines are constrained, so the implicit-deadline RMS guarantee does not automatically apply.','Correct RMS ordering','Correct DMS ordering'],
  rta:['82.8% is a sufficient guarantee under the model. A task set above it may have favorable periods and still pass exact response-time analysis. Iterate interference and compare each response with its deadline.','Explain sufficient versus necessary','Name per-task response/deadline test'],
  flash:['Programming only clears ones. To restore any zero to one, save the still-needed data, erase the entire containing block, and then reprogram the desired image of that block.','Explain bit direction','Identify erase granularity','Preserve neighboring data'],
  boot:['Validate the image, locate its vector table, configure vector routing and interrupt state for handoff, load initial SP as appropriate, and transfer to the reset vector.','Validate and locate vectors','Explain stack and reset entry','Account for vector routing or pending interrupts'],
  dma:['Polling means repeatedly checking then copying. Interrupt-driven copying services each event in the CPU. DMA transfers configured ADC data to SRAM and signals completion at a block boundary.','Explain all three CPU roles','Account for completion and buffer ownership'],
  hal:['Keep the app-facing sensor operations. Implement or bind them to the new board’s SPI driver and configure its pin mapping and mode. Test timing and capabilities on the new platform.','Preserve interface','Rebind low-level driver and configuration','Verify hardware-dependent assumptions'],
  pins:['Check the pin multiplexing and board-to-pad mapping. If the header pad is still GPIO or maps elsewhere, the SPI clock never reaches that header.','Explain the pin-mux issue','Distinguish peripheral setup from pad routing'],
  pwm:['T = 1 / 2000 s = 500 μs. Duty = 125 / 500 × 100% = 25%.','Calculate period with units','Calculate duty cycle from high time'],
  rr:['FCFS continues the first job. Nonpreemptive SJF also continues until it completes. With four milliseconds remaining on the old job, SRTF preempts it for the new one-millisecond job.','Identify both nonpreemptive decisions','Compare remaining times for SRTF'],
  inherit:['Low owns the lock. High blocks trying to take it. Medium preempts Low, indirectly delaying High. With inheritance, Low can borrow High’s priority and release the lock sooner.','Explain lock ownership and blocking','Explain Medium’s interference','Describe the temporary boost'],
  nvic:['The controller can preempt the lower-urgency handler with the higher-urgency enabled handler, subject to masking and priority configuration. The interrupted handler can resume after return.','Explain interrupt preemption','Account for masks or grouping','Describe later resumption'],
  serialchoice:['I²C provides addressing on two signal wires. SPI commonly provides higher-rate short-distance display transfers using clock and chip select.','Choose I²C and justify','Choose SPI and justify'],
  overflow:['The boundary pattern can remain corrupted after the stack pointer returns. A pointer-only check might see a valid pointer by the next switch. Neither catches every kind of corruption.','Name the boundary pattern check','Describe why pointer check can miss it'],
  timeout:['The queue eventually fills because production exceeds sustainable consumption. Choose a policy such as dropping stale samples, slowing the producer or increasing processing throughput.','Compare sustained rates','Predict a full queue','Name a deliberate policy'],
  tickless:['A continuously Ready polling task can prevent Idle from running. Use a blocking wait or event-driven task, and allow a valid wake source to resume the MCU.','Link polling to Ready state','Explain Idle and wake-up behavior'],
  edf:['A’s absolute deadline is 8. B’s is 7. B runs under EDF because its absolute deadline is earlier.','Compute both absolute deadlines','Choose B'],
  flashwear:['Erasing the settings block also erases adjacent code in the same block. Separate regions on physical boundaries and use a safe update strategy that accounts for wear.','Explain whole-block erase','Explain partition alignment'],
  dmabuffers:['Allocate two alternating buffers. Let DMA own the one it is filling and signal completion. The task processes the completed buffer while DMA writes the other. Handle the case where the consumer falls behind.','Separate DMA and task ownership','Identify completion and alternate buffers'],
  layers:['Apply the threshold as application or service policy. Acknowledge the specific interrupt in the driver near hardware-facing code. A HAL exposes portable operations between those concerns.','Place threshold policy','Place device-specific acknowledgment','Explain role of interface']
};
for (const q of def.filter(q => q.type === 'open')) {
  const [answer, ...criteria] = applications[q.concept];
  q.answer = answer;
  q.criteria = criteria;
}

const extras = [
  auto('firm-class','deadline','single','A controller discards a late image, and an occasional discard is tolerable. What best describes the result’s deadline?','Firm',['Soft','Firm','Hard','No deadline']),
  auto('delay-predict','superloop','predict','A higher-priority task calls vTaskDelay(4). A lower-priority task is Ready. What may happen before 4 ticks elapse?','The lower-priority task can run',['The lower-priority task can run','The core must stay idle','Both tasks run simultaneously','The high-priority task keeps the CPU'],{lab:'schedule'}),
  auto('context-parts','context','multi','Select all values saved as part of a suspended CPU context in the illustrated lecture example.',['Program counter','CPU register values','Status register'],['Program counter','CPU register values','Status register','The entire contents of Flash'],{lab:'context'}),
  sequence('context-steps','context','order','Put the main context switch steps in order.',['First','Second','Third'],['Select next Ready task','Restore incoming context','Save outgoing context'],['Save outgoing context','Select next Ready task','Restore incoming context'],{lab:'context'}),
  sequence('context-locations','context','match','Match each value with where the illustrated port keeps it while the task is switched out.',['Saved task stack pointer','Saved CPU registers and continuation PC'],['Task stack','TCB metadata','Pin latch'],['TCB metadata','Task stack'],{lab:'context'}),
  sequence('mcu-labels','mcu','label','Label the four MCU blocks. The component at A executes instructions. B keeps firmware across power loss. C holds changing variables. D counts clock ticks.',['A','B','C','D'],['Flash','Timers','SRAM','CPU'],['CPU','Flash','SRAM','Timers'],{lab:'mcu'}),
  sequence('mcu-hardware','mcu','hardware','Identify CPU, nonvolatile instruction memory and GPIO in the simplified die. Select their location letters. The upper left connects the other blocks through a bus, upper right holds code, and the far lower right connects board pins.',['CPU','Flash','GPIO'],['A','B','C','D','E'],['A','B','E'],{lab:'mcu'}),
  auto('reg-gpio','gpio','register','For Uno R3, which register makes PB3 an output before its latch is set?','DDRB',['PORTB','PINB','DDRB','TCNT0'],{lab:'bits'}),
  sequence('gpio-config','gpio','register','Set PB3 as an output and drive it high without changing another bit. Choose the 8-bit OR masks for DDRB and PORTB.',['DDRB OR mask','PORTB OR mask'],['0x01','0x04','0x08','0x10'],['0x08','0x08'],{lab:'bits',reveal:'DDRB and PORTB each receive an OR mask of 1 shifted left by 3.'}),
  auto('watchdog-blank','wdt','blank','Fill in the name of the dedicated timer that can force recovery after healthy progress stops.','watchdog timer',[],{aliases:['watchdog','wdt'],difficulty:'Intro'}),
  auto('race-fix','race','debug','A task guards shared_count++ by declaring shared_count volatile. Two tasks still lose increments. What fix protects the operation?','Guard the complete read–modify–write',['Add volatile to each function','Guard the complete read–modify–write','Guard only the write','Increase the tick rate'],{lab:'race'}),
  auto('race-which','mutex','scenario','An ISR signals a task that can block until the event arrives. Which is an appropriate pair?','Give a binary semaphore with a FromISR API, then take it in the task',['Take a task mutex in the ISR and block','Give a binary semaphore with a FromISR API, then take it in the task','Poll a task mutex continuously in the ISR'],{lab:'race'}),
  sequence('irq-path','isr','order','Order an event path that minimizes ISR work.',['1','2','3','4'],['Task updates output','ISR sends notification','Pin edge','Task becomes Ready'],['Pin edge','ISR sends notification','Task becomes Ready','Task updates output'],{lab:'path'}),
  auto('spi-select','spi','multi','Which operations belong in a transaction’s protected critical region when device modes differ?',['Select mode and clock','Assert and deassert chip select','Transfer data'],['Select mode and clock','Assert and deassert chip select','Transfer data','All unrelated data processing'],{lab:'bus'}),
  sequence('i2c-steps','i2c','order','Complete a two-byte-on-wire I²C write (address byte and data byte).',['1','2','3','4','5','6'],['STOP','ACK','Address + write bit','START','Data'],['START','Address + write bit','ACK','Data','ACK','STOP'],{lab:'bus'}),
  sequence('uart-frame','uart','order','Order the stages of an 8N1 frame.',['1','2','3'],['Data bits','Stop bit','Start bit'],['Start bit','Data bits','Stop bit'],{lab:'bus'}),
  auto('heap-coalesce','heap','single','A project needs allocations and frees, with adjacent free blocks merged inside one region. Which scheme is the intended fit?','heap_4',['heap_1','heap_2','heap_3','heap_4']),
  auto('mpu-perm','mpu','single','With the MemManage handler enabled, which exception can result from violating configured MPU permissions?','MemManage',['SysTick','MemManage','Timer compare','Queue timeout']),
  auto('queue-bytes','queue','predict','A queue stores 6 fixed-size items of 12 bytes each. How many bytes are reserved for payload slots, excluding metadata and padding?',72,[],{numeric:true,reveal:'6 items × 12 bytes/item = 72 bytes.'}),
  auto('timer-one','softtimer','single','Which software timer mode triggers one callback per start?','One-shot',['Free-running hardware counter','Auto-reload','One-shot','Tickless idle'],{lab:'schedule'}),
  auto('sched-next','policy','predict','A is Running at priority 1. B just became Ready at priority 3. Assume FreeRTOS preemption is enabled. Who runs next?','B',['A','B','Both together','Idle'],{lab:'schedule'}),
  sequence('sched-line','policy','timeline','A (priority 1, 3 ticks) arrives at 0. B (priority 3, 1 tick) arrives at 1. Fill the preemptive single-core timeline. Switching costs zero.',['0–1','1–2','2–3','3–4'],['A','B','Idle'],['A','B','A','A'],{lab:'schedule',reveal:'A runs until B arrives at 1. B preempts A for one tick. A resumes with two ticks left.'}),
  sequence('rms-line','rms','timeline','Under RMS fill the first six units. A: C=1, T=D=3. B: C=3, T=D=6. Both start at 0.',['0–1','1–2','2–3','3–4','4–5','5–6'],['A','B','Idle'],['A','B','B','A','B','Idle'],{lab:'schedule',difficulty:'Hard'}),
  auto('rms-bound','rta','single','A two-task implicit-deadline set has 86% utilization. What follows from the 82.8% sufficient bound?','The bound is inconclusive',['The system definitely misses deadlines','The bound is inconclusive','RMS is proven feasible','EDF cannot schedule it'],{lab:'schedule'}),
  sequence('flash-map','flash','register','Place each region at its base address in the lecture’s default Uno R4 map.',['Bootloader','Application code','SRAM','Data Flash'],['0x20000000','0x00004000','0x40100000','0x00000000'],['0x00000000','0x00004000','0x20000000','0x40100000'],{lab:'mcu'}),
  sequence('boot-order','boot','order','Order this simplified software bootloader handoff.',['1','2','3'],['Jump to the app reset handler','Validate/select the app image','Set up app vectors and stack'],['Validate/select the app image','Set up app vectors and stack','Jump to the app reset handler'],{lab:'mcu'}),
  sequence('dma-purpose','dma','match','Match each I/O transfer strategy with its CPU responsibility.',['Polling','Interrupt-driven','DMA'],['Copy in response to each relevant interrupt','Configure block transfer and handle completion','Repeatedly check status and copy when ready'],['Repeatedly check status and copy when ready','Copy in response to each relevant interrupt','Configure block transfer and handle completion'],{lab:'path'}),
  written('volatile','truth','True or false, with justification. Volatile makes count++ atomic between FreeRTOS tasks.','False. Each execution can still contain an interleavable read, addition and write.',['Select False','Identify the multi-step read–modify–write','Explain how a second task can interleave'],[]),
  written('hal','compare','Compare a sensor driver and a HAL in a system that needs to move to another MCU.','The driver implements operations for particular silicon. The HAL exposes stable interfaces so application code can reuse those operations after rebinding. Timing and capabilities still need verification.',['Explain silicon-specific driver','Explain interface and rebinding','Mention one platform-dependent property'],[]),
  written('create','code','Write a FreeRTOS task that toggles a configured output every 40 ms on a tick configuration that can represent 40 ms. Show a delay-until approach.','void blink(void *arg) {\n  TickType_t next = xTaskGetTickCount();\n  for (;;) {\n    digitalWrite(LED_BUILTIN, !digitalRead(LED_BUILTIN));\n    vTaskDelayUntil(&next, pdMS_TO_TICKS(40));\n  }\n}', ['Valid task entry and loop','Update the output once each iteration','Initialize the wake timestamp once and use delay-until with a converted period'], ['An equivalent periodic implementation using xTaskDelayUntil is acceptable. Pin setup may be outside this task.']),
  auto('code-toggle','masks','code','Write the unsigned C compound bitwise statement that toggles bit 4 of reg. You may use a mask literal or a left shift.','reg ^= (1u << 4);',[],{codeMask:{variable:'reg',operator:'^=',mask:16},lab:'bits',reveal:'XOR with 1 toggles a bit. XOR with 0 preserves it.'}),
  auto('code-set','masks','code','Write the unsigned C compound bitwise statement to set bit 2 in flags and preserve all other bits.','flags |= (1u << 2);',[],{codeMask:{variable:'flags',operator:'|=',mask:4},lab:'bits',reveal:'Shift 1 left by 2 to make 0x04, then OR it into flags.'})
];
const variants = [];
for (const [i, clock] of [2,4,8,16].entries()) {
  const prescaler = 8, top = clock * 1000 / prescaler - 1;
  variants.push(auto('timer-count-'+i,'timercount','number',
    'A '+clock+' MHz timer prescaled by 8 must interrupt every 1 ms. It counts from 0 through TOP inclusive. What integer TOP should you write?',top,[],
    {lab:'wave',reveal:'Divide '+clock+' MHz by 8, count '+(top+1)+' ticks in 1 ms, then subtract one for the zero-inclusive range.'}));
}
for (const [i, period] of [4,5,8,10].entries()) {
  const high = [1,2,3,6][i];
  variants.push(auto('wave-duty-'+i,'jitter','wave','Read the displayed pulse train. What is the duty cycle in percent?',100*high/period,[],
    {lab:'wave', model:{period,high}, tolerance:0.06, reveal:'Duty (%) = high time / period × 100 = '+high+'/'+period+' × 100.'}));
  variants.push(auto('wave-frequency-'+i,'clocks','wave','Read the pulse train. What is its frequency in Hz?',1000/period,[],
    {lab:'wave',model:{period,high}, tolerance:0.1, reveal:'Read '+period+' ms between rising edges, then divide 1000 by the period in milliseconds.'}));
  const base = [0x31,0xB2,0x53,0x20][i];
  variants.push(auto('trace-bits-'+i,'masks','trace','What is the final value of data (hex or decimal)?\nuint8_t data = 0x'+base.toString(16)+';\ndata |= 0x04;\ndata &= (uint8_t)~0x10;',(base|4)&~16,[],
    {lab:'bits',reveal:'OR sets bit 2. AND with the complement clears bit 4. The other bits retain their original values.'}));
  const rate = [19200,38400,57600,115200][i];
  variants.push(auto('uart-time-'+i,'uart','number','At '+rate+' baud, how many microseconds does one 8N1 frame take? Round to 0.1 μs.',1e7/rate,[],
    {lab:'bus', tolerance:0.1,reveal:'One start + eight data + one stop = 10 bit times. Time = 10/baud seconds × 10⁶ μs/s.'}));
  const duty = [0.20,0.25,0.40,0.60][i], active = (i+1)*3, sleep = 0.15;
  variants.push(auto('power-average-'+i,'power','number','Active power is '+active+' mW for '+(duty*100)+'% of the time. Sleep power is 0.15 mW otherwise. Find average power in mW.',duty*active+(1-duty)*sleep,[],
    {tolerance:0.01,reveal:'Use Pavg = ('+duty+' × '+active+') + ('+(1-duty).toFixed(2)+' × 0.15) mW.'}));
  const c = i+1;
  variants.push(auto('util-'+i,'rta','number','Periodic task A has C='+c+' and T=8 ms. Task B has C=2 and T=10 ms. What is their total utilization in percent?',100*(c/8+2/10),[],
    {lab:'schedule',tolerance:0.06,reveal:'Add C/T per task. ('+c+'/8 + 2/10) × 100 gives percent utilization.'}));
}
variants.push(
  auto('instructions','power','number','A loop executes 36,000 instructions at an average of 4 cycles each on a 12 MHz core. How long does one loop take in ms?',12,[],{reveal:'Multiply instructions by cycles per instruction, divide by 12 million cycles/s, then multiply seconds by 1000.'}),
  auto('rta-interference','rta','number','On one core, high task H has C=2 ms and T=5 ms. Low task L requires 5 ms. With zero blocking, compute the worst-case response of L in ms using Rnext=5 + ceil(R/5)×2. Start at R=5.',9,[],{lab:'schedule',difficulty:'Hard',reveal:'R0=5. R1=5+1×2=7. R2=5+2×2=9. R3=5+2×2=9, so the recurrence converges.'}),
  auto('pwm-width','pwm','number','A PWM output is 1250 Hz at 30% duty. What is the high time in μs?',240,[],{reveal:'T = 1/1250 s = 800 μs. High time = 0.30 × 800 μs = 240 μs.'}),
  auto('address-capacity','address','number','A byte-addressed peripheral controller has a 20-bit address. How many distinct byte addresses can it represent?',1048576,[],{reveal:'There are 2 choices per address bit. 2^20 = 1,048,576 distinct addresses.'}),
  auto('edf-ready','edf','predict','Both jobs are Ready. A released at 1 with D=7. B released at 4 with D=2. Which runs under EDF?','B',['A','B','Either in a tie','Neither'],{reveal:'A has absolute deadline 8. B has absolute deadline 6, so B runs.'}),
  auto('rr-overhead','rr','single','If round-robin jobs rarely complete in one slice, what usually increases when we make the quantum much shorter?','Context-switch overhead',['Maximum task stack size','Context-switch overhead','Flash sector size','The amount of CPU burst work'],{reveal:'With a shorter slice, the kernel gets more opportunities to switch among still-Ready jobs.'}),
  auto('pins-fault','pins','scenario','SPI transmits internally, yet a scope sees no clock on the expected board header. What board-level configuration should you check first?','The board pin map and pad mux',['The software timer daemon priority','The board pin map and pad mux','The task stack high-water mark','The terminal baud rate'],{lab:'mcu'}),
  auto('hyperperiod','major','number','Find the hyperperiod in milliseconds of jobs released every 6, 8 and 12 ms.',24,[],{lab:'schedule',reveal:'Find the least common multiple of 6, 8 and 12. The first common multiple is 24 ms.'}),
  auto('stack-size','create','number','A 32-bit port has 4-byte StackType_t. How many bytes does a task stack depth of 192 reserve for the stack itself?',768,[],{reveal:'Multiply 192 stack units by 4 bytes per unit.'})
);
const examExercises = [
  auto('tta-major-a','major','number','Periodic jobs have periods 8, 12 and 18 ms. What is the major cycle length in ms?',72,[],
    {unit:'ms',reveal:'LCM(8,12,18) = 2³ × 3² = 72 ms. At 72 ms all three release patterns align again.'}),
  auto('tta-major-b','major','number','Periodic jobs have periods 9, 12 and 15 ms. What is the major cycle length in ms?',180,[],
    {unit:'ms',reveal:'LCM(9,12,15) = 2² × 3² × 5 = 180 ms.'}),
  auto('tta-frame-a','minor','number','An aligned, nonpreemptive cyclic executive runs A (T=8, C=2, D=8) and B (T=12, C=3, D=5). All times are in ms. Choose the largest integer frame size in ms that divides both periods and passes the execution and deadline checks.',4,[],
    {unit:'ms',reveal:'M = LCM(8, 12) = 24. The common divisors are 1, 2 and 4. The frame must be at least 3 ms. At m=4 both deadline bounds are 2m−gcd(m,T)=4 ms, within 8 and 5 ms.'}),
  auto('tta-frame-b','minor','number','Tasks have periods 10 and 15 ms, WCETs of 2 and 4 ms, and relative deadlines of 10 and 6 ms. What is the largest integer frame in ms that divides both periods and satisfies WCET and deadline alignment?',5,[],
    {unit:'ms',reveal:'M = LCM(10, 15) = 30. Candidate common divisors are 1 and 5. Only 5 fits the WCET of 4. For m=5, both deadline bounds reduce to 5, at or below the deadlines.'}),
  sequence('tta-grid-a','dispatch','timeline','A static table dispatches each job in its release frame. A releases every 4 ms and uses 1 ms. B releases every 6 ms and uses 1 ms. Both release at zero. Fill the 2 ms frames for one hyperperiod.',['0–2','2–4','4–6','6–8','8–10','10–12'],['A','B','A + B','Idle'],['A + B','Idle','A','B','A','Idle'],
    {lab:'tta',reveal:'The releases are A at 0, 4 and 8, and B at 0 and 6. Two jobs fit together at zero because 1+1=2 ms. At 12 both release again.'}),
  sequence('tta-grid-b','dispatch','timeline','A static table uses 2 ms frames. A (T=4 ms, C=0.5 ms) and B (T=8 ms, C=1 ms) both first release at zero and run in their release frames. Fill one hyperperiod.',['0–2','2–4','4–6','6–8'],['A','B','A + B','Idle'],['A + B','Idle','A','Idle'],
    {lab:'tta',reveal:'The pattern repeats at LCM(4, 8)=8 ms. At zero, the combined execution time is 1.5 ms. The only other release in this hyperperiod is A at 4 ms.'}),
  auto('tta-overrun','budget','scenario','Two jobs assigned to one static 3 ms frame have WCETs of 1.5 and 1.8 ms. Each job fits alone. Will the frame meet its budget at both WCETs?','No. The frame needs 3.3 ms.', ['Yes. The maximum individual WCET is 1.8 ms.','No. The frame needs 3.3 ms.','Yes. The major cycle absorbs the excess.'],
    {reveal:'A frame must accommodate the sum of execution times for jobs assigned to it, even if every individual WCET fits.'}),
  auto('tta-deadline','minor','scenario','A task has period 12 ms, WCET 2 ms and relative deadline 3 ms. Under the course’s aligned cyclic executive rule, compare 4 ms and 2 ms frames.','Only the 2 ms frame passes.',['Both frames pass.','Only the 4 ms frame passes.','Only the 2 ms frame passes.','Neither frame passes.'],
    {reveal:'Each frame size divides 12 and fits WCET. For m=4 the bound is 8−4=4>3. For m=2 it is 4−2=2≤3.'}),
];
const catalog = [...def,...extras,...variants,...examExercises];
export const questions = catalog.filter(q=>q.concept!=='outcomes');
export const questionById = Object.fromEntries(catalog.map(q => [q.id,q]));
