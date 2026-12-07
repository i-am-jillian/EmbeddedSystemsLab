export const labNames = {
  mcu:'MCU and Uno R4 board', bits:'GPIO register bench', wave:'Timer and waveform bench',
  tta:'Static schedule explorer', schedule:'Preemptive scheduler', context:'Context switch', bus:'Serial transactions',
  path:'Sensor-to-actuator path', race:'Shared counter race'
};
const state = {};
const componentNames = ['CPU','Flash','SRAM','Timers','GPIO'];
const summaries = [
  'Executes instructions and handles exceptions. The PC selects the next instruction.',
  'Keeps firmware and constants when power is removed.',
  'Holds runtime values, stacks, and other data that changes during execution.',
  'Counts clock ticks for compare events, capture and timing.',
  'Connects internal logic to configurable board pins.'
];
export function chooseLab(id,key,value) {
  (state[id] ||= {})[key] = value;
}
const option = (id,key,label,value,picked) =>
  '<button type="button" class="lab-option'+(picked?' selected':'')+'" data-lab="'+id+'" data-key="'+key+'" data-value="'+value+'" aria-pressed="'+Boolean(picked)+'">'+label+'</button>';
const buttons = (id,key,labels,selected) => labels.map((s,i)=>option(id,key,s,i,Number(selected)===i)).join('');
const cells = (labels,values) => '<div class="cells">'+values.map((v,i)=>'<div><span>'+labels[i]+'</span><b>'+v+'</b></div>').join('')+'</div>';

export function schedule(jobs,ticks) {
  const queue=jobs.map(j=>({...j,left:j.run}));
  const slots=[];
  for(let time=0;time<ticks;time++) {
    const chosen=queue.filter(j=>j.start<=time&&j.left>0).sort((a,b)=>b.priority-a.priority||a.start-b.start)[0];
    if(chosen) chosen.left--;
    slots.push(chosen?.name || 'Idle');
  }
  return slots;
}
const stages = {
  UART:['Idle high','Start bit low','Data bits, LSB first','Stop bit high'],
  'I²C':['Idle, both high','START','Address + write bit','ACK','Data','ACK','STOP'],
  SPI:['Configure timing','Chip select asserted','Clock data in and out','Chip select deasserted']
};
const eventPath = ['Sensor changes level','GPIO detects edge','Interrupt handler runs','Notification makes task Ready','Scheduler dispatches task','Task updates output'];

export function labView(id,q,answer,solution=false) {
  if (!id || !labNames[id]) return '';
  const s=state[id] ||= {};
  let html='';
  if (id === 'mcu') {
    const angle = Number(s.angle ?? 0), pick = Number(s.part ?? -1);
    const hardware = q && ['label','hardware'].includes(q.type);
    const obscured = hardware && !solution;
    const model = q ? 0 : Number(s.model ?? 0);
    html=(!q ? '<div class="lab-tools">'+buttons(id,'model',['Uno R4 cutaway','Uno R3 cutaway','MCU package'],model)+'</div>' : '')+
      '<div class="lab-tools">'+buttons(id,'angle',['Top view','Tilt left','Tilt right'],angle)+'</div>'+
      '<div class="board-frame angle-'+angle+'"><div class="board model-'+model+'"><div class="headers">● ● ● ● ● ● ● ● ● ● ● ●</div><div class="board-layout">'+
      [0,1,2,3,4].map(i=>{
        const letter='ABCDE'[i];
        const paired = q?.type==='label' ? answer?.[i] : q?.type==='hardware' && Array.isArray(answer) ? q.slots[answer.indexOf(letter)] : '';
        return '<button type="button" class="silicon die-'+i+(i===pick?' selected':'')+'" title="Block '+letter+'" data-lab="mcu" data-key="part" data-value="'+i+'"><span>'+letter+'</span>'+ (obscured ? (q.options.includes(paired) || componentNames.includes(paired) ? paired : 'Block '+letter) : componentNames[i])+'</button>';
      }).join('')+'</div><div class="headers">● ● ● ● ● ● ● ● ● ● ● ●</div></div></div>'+
      '<p class="lab-readout">'+(obscured?'Use the response controls to commit each label.':pick>=0?summaries[pick] :
       model===1?'ATmega328P · 8-bit AVR · 16 MHz · separate Flash and SRAM buses.':
       model===2?'Abstract MCU package · Select an internal block to explore.':
       'RA4M1 · Cortex-M4 · 48 MHz · Select an internal block to explore.')+'</p>';
  }
  if (id==='bits') {
    const bit=Number(s.bit ?? 0), mask=solution&&q?.id==='gpio-config'?8:1<<bit;
    const ddr = Number(s.ddr ?? 0), latch=Number(s.latch ?? 0);
    const diagram = (caption,value)=>'<div class="bitrow"><span>'+caption+'</span>'+Array.from({length:8},(_,i)=>{
      const b=7-i;
      return '<span class="'+(value & (1<<b)?'bit-on':'')+'"><small>'+b+'</small>'+(value>>b&1)+'</span>';
    }).join('')+'</div>';
    if (q && !solution) {
      const chosen=Array.isArray(answer) ? answer.map(x=>Number(x)||0):[0,0];
      html=diagram('DDRB',chosen[0])+diagram('PORTB',chosen[1])+'<p>Eight-bit register view. Bit 0 is on the right.</p>';
    } else if (q?.id==='gpio-config') {
      html=diagram('DDRB',mask)+diagram('PORTB',mask)+'<p>PB3 is configured as an output and driven high.</p>';
    } else {
      html='<div class="lab-tools">'+buttons(id,'bit',['b0','b1','b2','b3','b4','b5','b6','b7'],bit)+'</div>'+
        diagram('DDRB',ddr)+diagram('PORTB',latch)+
        '<div class="lab-tools">'+option(id,'ddr','Toggle direction',ddr^mask,false)+option(id,'latch','Toggle latch',latch^mask,false)+'</div>'+
        '<p class="lab-readout">PB'+bit+' · '+(ddr&mask ? 'Output '+(latch&mask?'HIGH':'LOW') : 'Input · pull-up '+(latch&mask?'enabled':'off'))+'</p>';
    }
  }
  if (id==='wave') {
    const period=q?.model?.period ?? Number(s.period ?? 8), high=q?.model?.high ?? Math.min(period,Number(s.high ?? 3));
    html=(!q?'<div class="lab-tools"><span>Period (ms)</span>'+[4,6,8,10].map(n=>option(id,'period',n,n,n===period)).join('')+
      '<span>High time (ms)</span>'+[1,2,3,4].map(n=>option(id,'high',n,n,n===high)).join('')+'</div>':'')+
      '<canvas class="wave" width="720" height="152" data-period="'+period+'" data-high="'+high+'" aria-label="A square pulse train. The first high segment ends at '+high+' milliseconds. The next rising edge occurs at '+period+' milliseconds."></canvas>'+
      ((!q||solution)?'<p class="lab-readout">Period '+period+' ms · Pulse width '+high+' ms · '+(1000/period).toFixed(2)+' Hz · '+(100*high/period).toFixed(1)+'% duty cycle</p>':'<p>Horizontal axis in milliseconds.</p>');
  }
  if (id==='tta') {
    if(q?.type==='timeline') {
      const fill=solution?q.answer:(Array.isArray(answer)?answer:[]);
      html=cells(q.slots,q.slots.map((_,i)=>q.options.includes(fill[i])?fill[i]:'—'));
    } else {
      const period=Number(s.period ?? 6), frame=2, cycle=period===6?12:8;
      const startTimes=Array.from({length:cycle/frame},(_,i)=>i*frame);
      const jobs=startTimes.map(t=>{
        const ready=[...(t%4===0?['A']:[]),...(t%period===0?['B']:[])];
        return ready.join(' + ') || 'Idle';
      });
      html='<div class="lab-tools"><span>B period</span>'+[6,8].map(ms=>option(id,'period',ms+' ms',ms,period===ms)).join('')+'</div>'+
        cells(startTimes.map(t=>t+'–'+(t+frame)+' ms'),jobs)+
        '<p class="lab-readout">A releases every 4 ms, B every '+period+' ms. Each job needs 1 ms. The '+cycle+
        ' ms major cycle has '+startTimes.length+' frames of 2 ms. A and B together use both milliseconds of a frame.</p>';
    }
  }
  if (id==='schedule') {
    if (q?.type==='timeline') {
      const fill=solution?q.answer:(answer||[]);
      html=cells(q.slots,q.slots.map((_,i)=>q.options.includes(fill[i])?fill[i]:'—'));
      if(solution) html+='<p>Each block shows the task selected during that interval.</p>';
    } else if (q && !solution) {
      html='<p>In a preemptive single-core model, check which jobs are eligible at the dispatch point before applying the priority rule.</p>';
    } else {
      const priority=Number(s.priority ?? 3), arrival=Number(s.arrival ?? 1);
      const line=q?.id==='sched-next' ? ['A','B','A','A'] : schedule([
        {name:'A',start:0,run:3,priority:1},{name:'B',start:arrival,run:1,priority}],6);
      html=(!q?'<div class="lab-tools"><span>B release</span>'+[0,1,2,3].map(i=>option(id,'arrival',i,i,arrival===i)).join('')+
        '<span>B priority</span>'+[0,2,3].map(i=>option(id,'priority',i,i,priority===i)).join('')+'</div>':'')+
        cells(line.map((_,i)=>i+'–'+(i+1)),line)+'<p>A has priority 1. Both jobs run on one core.</p>';
    }
  }
  if (id==='context') {
    const names=['Running task','Save CPU frame','Switch saved SP','Restore incoming frame'];
    const explanations=['Task A has live values in core registers.','Push the status, continuation PC and registers onto A’s stack as illustrated.',
      'Keep A’s saved stack pointer via its TCB. Load the selected Ready task’s saved stack pointer.',
      'Restore B’s previous register values and continuation address from B’s stack.'];
    const i=Number(s.step ?? 0);
    html=q&&!solution?cells(['Active core','Task A','Task B'],['Registers','Stack + TCB','Stack + TCB']):
      '<div class="lab-tools">'+buttons(id,'step',names,i)+'</div><p class="lab-readout">'+explanations[i]+'</p>';
  }
  if (id==='bus') {
    const protocol=q ? (q.concept==='i2c'?'I²C':q.concept==='spi'?'SPI':'UART') : (s.protocol || 'UART');
    const steps=stages[protocol], pos=Math.min(Number(s.step || 0),steps.length-1);
    const signals=protocol==='I²C' ? ['SCL','SDA'] : protocol==='SPI' ? ['CS','SCK','COPI'] : ['TX'];
    html=(!q?'<div class="lab-tools">'+Object.keys(stages).map(k=>option(id,'protocol',k,k,k===protocol)).join('')+'</div>':'');
    if(q?.slots) {
      const fill=solution?q.answer:(Array.isArray(answer)?answer:[]);
      html+=cells(q.slots,q.slots.map((_,i)=>q.options.includes(fill[i])?fill[i]:'—'));
    }
    html+='<canvas class="wave serial-wave" width="720" height="152" data-protocol="'+protocol+'" data-stage="'+
      (q&&!solution?-1:pos)+'" aria-label="'+protocol+' logic levels over a sample transaction. Signals: '+signals.join(', ')+'"></canvas>';
    if(!q||solution) html+='<div class="lab-tools">'+buttons(id,'step',steps.map((_,i)=>'Step '+(i+1)),pos)+'</div>'+
      '<p class="lab-readout">'+steps[pos]+' · Digital levels shown for illustration.</p>';
  }
  if (id==='path') {
    const step=Number(s.step ?? 0);
    html=cells(['Input','MCU','Software','Output'],['Sensor','GPIO','RTOS','Actuator']);
    if(q?.slots) {
      const fill=solution?q.answer:(Array.isArray(answer)?answer:[]);
      html+=cells(q.slots,q.slots.map((_,i)=>q.options.includes(fill[i])?fill[i]:'—'));
    }
    if(!q||solution) html+='<div class="lab-tools">'+buttons(id,'step',eventPath.map((_,i)=>String(i+1)),step)+'</div><p class="lab-readout">'+eventPath[step]+'</p>';
  }
  if (id==='race') {
    const serial=Boolean(Number(s.lock ?? 0));
    html=q&&!solution ? '<p class="lab-readout">Task A and task B share one counter. Each increment includes a read, addition and write.</p>'
      : '<div class="lab-tools">'+buttons(id,'lock',['Interleaved','Protected'],serial?1:0)+'</div>'+
        cells(['A reads','B reads','Final value'],serial?[40,41,42]:[40,40,41])+
        '<p class="lab-readout">'+(serial?'B waits until A has written 41, then reads that value.':'Both read 40, so both write 41 and lose an increment.')+'</p>';
  }
  return '<section class="lab" aria-label="'+labNames[id]+'"><h3>'+labNames[id]+'</h3>'+html+'</section>';
}

export function drawWaves(root) {
  for(const canvas of root.querySelectorAll('canvas.wave')) {
    const c=canvas.getContext('2d');
    if (canvas.dataset.protocol) {
      drawSerial(c,canvas.dataset.protocol,Number(canvas.dataset.stage));
      continue;
    }
    const period=Number(canvas.dataset.period), high=Number(canvas.dataset.high);
    const left=42, end=692, step=(end-left)/(2*period);
    c.fillStyle='#132239';
    c.fillRect(0,0,720,152);
    c.font='14px system-ui';
    for(let i=0;i<=2*period;i++) {
      const x=left+i*step;
      c.strokeStyle='#2b405c'; c.beginPath(); c.moveTo(x,15); c.lineTo(x,110); c.stroke();
      c.fillStyle='#d0e2fc'; c.textAlign='center'; c.fillText(String(i),x,133);
    }
    c.strokeStyle='#6bf2d3'; c.lineWidth=3; c.beginPath(); c.moveTo(left,94);
    for(let i=0;i<2;i++) {
      const start=left+i*period*step, fall=start+high*step;
      c.lineTo(start,33); c.lineTo(fall,33); c.lineTo(fall,94); c.lineTo(start+period*step,94);
    }
    c.stroke();
    c.fillStyle='#d0e2fc'; c.fillText('1',18,37); c.fillText('0',18,98);
  }
}

function drawSerial(c, protocol, stage) {
  const waveforms = {
    UART:[['TX',[1,0,1,0,0,1,1,0,1,0,1,1]]],
    'I²C':[['SCL',[1,1,0,1,0,1,0,1,0,1,1,1]],['SDA',[1,0,1,1,0,0,1,1,0,0,1,1]]],
    SPI:[['CS',[1,0,0,0,0,0,0,0,0,0,1,1]],['SCK',[0,0,1,0,1,0,1,0,1,0,0,0]],['COPI',[0,1,1,0,0,1,1,0,0,0,0,0]]]
  };
  const windows={UART:[[0,1],[1,2],[2,10],[10,12]],'I²C':[[0,1],[1,2],[2,4],[4,6],[6,8],[8,10],[10,12]],SPI:[[0,1],[1,2],[2,10],[10,12]]};
  const left=54, step=53;
  c.fillStyle='#132239'; c.fillRect(0,0,720,152);
  if(stage>=0) {
    const [start,end]=windows[protocol][stage];
    c.fillStyle='#224c55'; c.fillRect(left+start*step,7,(end-start)*step,134);
  }
  c.font='13px ui-monospace, monospace';
  waveforms[protocol].forEach(([name,levels],row)=>{
    const top=23+row*43;
    c.fillStyle='#effaff'; c.fillText(name,5,top+14);
    c.beginPath(); c.strokeStyle='#6bf2d3'; c.lineWidth=2.5;
    const y = v => top+22*(1-v);
    c.moveTo(left,y(levels[0]));
    levels.forEach((value,i)=>{const x=left+i*step; c.lineTo(x,y(value)); c.lineTo(x+step,y(value));});
    c.stroke();
  });
  if(protocol==='I²C') {
    c.fillStyle='#d0e2fc'; c.fillText('Compressed framing view',left,138);
  }
}
