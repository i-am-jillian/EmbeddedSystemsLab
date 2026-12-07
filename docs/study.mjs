import { concepts } from './course.mjs';

const all = concepts.map(c=>c.id);
export const studySections = [
  {
    id:'whole', title:'Whole-course short questions', short:'Whole course',
    summary:'Recall key terms and explain mechanisms across the course.',
    focus:['Explain how clocks, timers, interrupts and peripherals interact.', 'Trace register operations and short Embedded C snippets.', 'Distinguish hardware, firmware and RTOS responsibilities.'],
    concepts:all, labs:['mcu','bits','context']
  },
  {
    id:'tta', title:'Time-triggered architecture', short:'TTA & static scheduling',
    summary:'Compute the hyperperiod, choose a frame, and fill a static schedule.',
    focus:['Find the major cycle using LCM.', 'Check frame alignment, WCET and relative deadlines.', 'Place jobs in a repeating table and account for idle capacity.'],
    concepts:['static','major','minor','budget','dispatch','timercount','jitter'], labs:['tta','wave']
  },
  {
    id:'protocols', title:'On-chip communication', short:'Communication protocols',
    summary:'Trace transactions and compare UART, I²C and SPI.',
    focus:['Calculate baud-rate timing and recognize UART framing.', 'Read I²C addressing, ACK, START and STOP.', 'Explain SPI mode, chip select and transaction boundaries.'],
    concepts:['uart','buffer','i2c','spi','serialchoice'], labs:['bus']
  },
  {
    id:'freertos', title:'FreeRTOS data and memory', short:'FreeRTOS queues, ITC & memory',
    summary:'Choose how tasks share data and reason about memory use.',
    focus:['Explain what queues copy and what happens when they fill.', 'Compare direct notifications with queues and semaphores.', 'Distinguish heap schemes, task stacks, bounds checks and allocation failures.'],
    concepts:['queue','timeout','notify','mutex','memory','heap','stack','overflow','mpu'], labs:['path','context']
  },
  {
    id:'cpu', title:'CPU scheduling algorithms', short:'CPU scheduling',
    summary:'Trace dispatch decisions and test whether jobs meet deadlines.',
    focus:['Compare FCFS, SJF/SRTF, round robin and fixed-priority preemption.', 'Apply RMS, DMS and EDF to the same workload.', 'Calculate utilization and response time and interpret the guarantee.'],
    concepts:['rr','metrics','policy','rms','edf','rta'], labs:['schedule']
  }
];
export const sectionById = Object.fromEntries(studySections.map(s=>[s.id,s]));
