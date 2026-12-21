
'use strict';
GAMES.push(
 {id:'mirror',title:'مراية الرسمة',icon:'🪞',category:'think',desc:'انسخ الرسمة بالمراية',tone:4},
 {id:'balance',title:'ميزان المكعّبات',icon:'🧱',category:'count',desc:'خلّي الكفّتين زي بعض',tone:3},
 {id:'dots',title:'وصّل النُّقط',icon:'✏️',category:'moves',desc:'ارسم شكل بالترتيب',tone:2},
 {id:'rotate',title:'لُفّ السهام',icon:'🌀',category:'look',desc:'لفّ السهم في الاتجاه الصح',tone:5},
 {id:'robot',title:'الروبوت الصغير',icon:'🤖',category:'think',desc:'اكتب طريقه قبل ما يتحرّك',tone:0},
 {id:'pitch',title:'عصافير بتغنّي',icon:'🐦',category:'look',desc:'اسمع النغمتين وميّز الأعلى',tone:1}
);
const arrow = `<svg class="dir-arrow" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4l13 14-8.5-.1v15h-9v-15L7 18Z" fill="currentColor" stroke="#5b3e79" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
const arrowAt=(q,cls='')=>`<span class="direct ${cls}" style="--turn:${q*90}deg">${arrow}</span>`;
const clockwise=`<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-7.2 9M20 5v6h-6"/></svg>`;
function playTones(freqs){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return Promise.reject(new Error('audio unavailable'));
 const ac=playTones.ac ||= new Audio();
 const ready=ac.state==='suspended'?ac.resume():Promise.resolve();
 return ready.then(()=>{
  const t=ac.currentTime+.04; freqs.forEach((f,i)=>{
   const osc=ac.createOscillator();osc.type='sine';osc.frequency.value=f;const gain=ac.createGain();const start=t+i*.31;gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.13,start+.022);gain.gain.exponentialRampToValueAtTime(.001,start+.27);osc.connect(gain).connect(ac.destination);osc.start(start);osc.stop(start+.29);
  });
 });
}
Object.assign(ENGINES,{
 mirror(ctx){
  const [w,h]=[[2,2],[3,3],[3,4]][ctx.level]; const n=w*h;const some=new Set(shuffled(range(n)).slice(0,[2,4,6][ctx.level]));
  const flip=i=>Math.floor(i/w)*w+(w-1-i%w);
  const copy=new Set();
  const keyFor=i=>`خانة ${ar(i+1)}`;
  ctx.show('لوّن الناحية التانية كأنها في المراية','',`<div class="mirror" aria-label="جانبا المراية" style="--cols:${w}" dir="ltr"><div class="mirror-half">${range(n).map(i=>`<span class="mirror-tile ${some.has(i)?'selected':''}" aria-label="${keyFor(i)} ${some.has(i)?'مليانة':'فاضية'}">${some.has(i)?'◆':'·'}</span>`).join('')}</div><div class="mirror-bar" aria-hidden="true"></div><div class="mirror-half">${range(n).map(i=>`<button class="mirror-tile" data-mirror="${i}" aria-pressed="false" aria-label="${keyFor(i)}">·</button>`).join('')}</div></div><div class="batch-controls"><button class="pill" type="button" data-confirm>اختبر الرسمة</button><button class="pill soft" type="button" data-reset>ابدأ تاني</button></div>`);
  const tiles=[...ctx.area.querySelectorAll('[data-mirror]')];const check=ctx.area.querySelector('[data-confirm]');const reset=ctx.area.querySelector('[data-reset]');
  function display(){tiles.forEach((x,i)=>{const clicked=copy.has(i);x.classList.toggle('selected',clicked);x.setAttribute('aria-pressed',String(clicked));x.textContent=clicked?'◆':'·';});}
  tiles.forEach((x,i)=>x.onclick=()=>{if(copy.has(i))copy.delete(i);else copy.add(i);display();});
  reset.onclick=()=>{copy.clear();display();ctx.note('');};
  check.onclick=()=>{if(copy.size===some.size&&[...copy].every(i=>some.has(flip(i)))){tiles.forEach(x=>x.disabled=true);check.disabled=reset.disabled=true;ctx.win('عملت انعكاس صح!');}else ctx.nudge('جرّب تشوف أنهي خانة بتقابلها في الناحية التانية.');};
 },
 balance(ctx){
  const blocks=ctx.level===0?[1,2,3]:ctx.level===1?[1,2,3,4]:[2,3,5,7,8];
  const targetSize=ctx.level===2?3:2; const selected=new Set(); const chosen=new Set(shuffled(range(blocks.length)).slice(0,targetSize));
  const target=[...chosen].reduce((sum,i)=>sum+blocks[i],0);
  function blocksHtml(v){return `<span class="weights" aria-hidden="true">${range(v).map(()=>'<i></i>').join('')}</span>`;}
  ctx.show('اختار مكعّبات لحد ما الكفّتين يبقوا زيّ بعض','',`<div class="scale" dir="ltr"><div class="scale-bin"><span>المطلوب</span>${blocksHtml(target)}<strong>${ar(target)}</strong></div><div class="scale-bin"><span>اللي اخترته</span><div id="sum-blocks"></div><strong id="sum">${ar(0)}</strong></div></div><div class="answers weigh-answers" style="--cols:${Math.min(4,blocks.length)}">${blocks.map((v,i)=>`<button class="answer" type="button" data-weight="${i}" aria-pressed="false" aria-label="${ar(v)} مكعّبات">${blocksHtml(v)}${ar(v)}</button>`).join('')}</div><div class="batch-controls"><button class="pill" type="button" data-balance>اختبر الميزان</button></div>`);
  const buttons=[...ctx.area.querySelectorAll('[data-weight]')];const test=ctx.area.querySelector('[data-balance]');let current=0;
  function update(){current=[...selected].reduce((sum,i)=>sum+blocks[i],0);ctx.area.querySelector('#sum').textContent=ar(current);ctx.area.querySelector('#sum-blocks').innerHTML=blocksHtml(current);buttons.forEach((b,i)=>{b.classList.toggle('is-open',selected.has(i));b.setAttribute('aria-pressed',String(selected.has(i)));});}
  buttons.forEach((b,i)=>b.onclick=()=>{if(selected.has(i))selected.delete(i);else selected.add(i);update();});
  test.onclick=()=>{if(current===target){buttons.forEach(b=>b.disabled=true);test.disabled=true;ctx.win('الكفّتين بقوا متساويين!');}else ctx.nudge(current<target?'ناقص شوية مكعّبات.':'فيه مكعّبات زيادة.');};update();
 },
 dots(ctx){
  const drawn=[
   [[[15,22],[84,21],[85,75],[15,76]],[[49,13],[89,74],[12,74]],[[49,10],[88,46],[50,83],[11,47]]],
   [[[13,73],[14,33],[50,12],[86,32],[87,73],[50,63]],[[15,39],[35,12],[66,12],[88,39],[72,78],[28,78]],[[13,64],[47,14],[84,55],[84,77],[36,77]]],
   [[[50,12],[62,35],[87,34],[68,54],[77,81],[50,66],[22,81],[31,54],[12,36],[37,35]],[[17,73],[17,39],[32,39],[32,16],[55,16],[55,28],[81,28],[81,74]],[[17,73],[19,44],[40,44],[40,17],[64,17],[64,44],[83,44],[83,73]]]
  ];
  const points=drawn[ctx.level][ctx.round%3];const n=points.length;let cursor=0;
  ctx.show('دوّر على ١ وبعدين ٢، لحد ما الشكل يظهر','',`<div class="dot-board" aria-label="نقط الرسمة" dir="ltr"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="" fill="none" stroke="#7b4fb0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>${points.map(([x,y],i)=>`<button type="button" data-dot="${i}" aria-label="النقطة ${ar(i+1)}" style="--x:${x}%;--y:${y}%">${ar(i+1)}</button>`).join('')}</div>`);
  const buttons=[...ctx.area.querySelectorAll('[data-dot]')];const line=ctx.area.querySelector('polyline');
  function trace(){const group=points.slice(0,cursor);if(cursor===n)group.push(points[0]);line.setAttribute('points',group.map(p=>p.join(',')).join(' '));}
  buttons.forEach((b,i)=>b.onclick=()=>{if(i!==cursor){ctx.nudge(`دلوقتي دور على النقطة ${ar(cursor+1)}.`);return;}b.classList.add('joined');b.disabled=true;cursor++;trace();if(cursor===n)ctx.win('وصلت كل النقط!');else {ctx.note(`دور على ${ar(cursor+1)}.`,'win');buttons[cursor].focus({preventScroll:true});}});
 },
 rotate(ctx){
  const n=ctx.level+1;const goals=range(n).map(i=>ctx.level===0?0:Math.floor(Math.random()*4));
  const args=goals.map(x=>(x+1+Math.floor(Math.random()*3))%4);
  ctx.show('لفّ كل سهم لحد ما يشاور زي السهم اللي فوق','',`<div class="turn-grid" style="--cols:${n}" dir="ltr">${range(n).map(i=>`<div class="turn-column"><span data-goal="${goals[i]}" aria-label="الاتجاه المطلوب ${ar(goals[i]+1)}">${arrowAt(goals[i])}</span><button class="answer" type="button" data-turn="${i}" aria-label="لفّ السهم ${ar(i+1)}">${arrowAt(args[i])}${clockwise}</button></div>`).join('')}</div><div class="batch-controls"><button class="pill" type="button" data-turn-check>اختبر الاتّجاهات</button></div>`);
  const btns=[...ctx.area.querySelectorAll('[data-turn]')];const test=ctx.area.querySelector('[data-turn-check]');
  btns.forEach((b,i)=>b.onclick=()=>{args[i]=(args[i]+1)%4;b.innerHTML=arrowAt(args[i])+clockwise;});
  test.onclick=()=>{if(goals.every((g,i)=>g===args[i])){btns.forEach(b=>{b.disabled=true;b.classList.add('is-good');});test.disabled=true;ctx.win('كل السهام في الاتجاه الصح!');}else ctx.nudge('بُصّ تاني على اتجاه كل سهم فوق.');};
 },
 robot(ctx){
  const maps=[['s...','##.g','....'],['s...#','.##.#','...g.','.#...'],['s.#...','..#.#.','#...#.','..##..','.....g']];
  const base=maps[ctx.level].map(s=>s.split(''));const mirror=ctx.round===1;if(mirror)base.forEach(row=>row.reverse());if(ctx.round===2)base.reverse();
  const width=base[0].length;const board=base.flat();const start=board.indexOf('s');const goal=board.indexOf('g');const list=[];let p=start;let busy=false;let done=false;
  const steps=[[0,-1,'فوق'],[1,0,'يمين'],[0,1,'تحت'],[-1,0,'شمال']];
  const max=[6,8,13][ctx.level];
  ctx.show('ركّب خطوات الروبوت الأول، وبعدين اضغط «يَلّا»','',`<div class="robot-board" aria-label="خريطة الروبوت" dir="ltr" style="--cols:${width}">${board.map((cell,i)=>`<span data-square="${i}" class="${cell==='#'?'wall':''}" aria-label="${cell==='#'?'حيطة':cell==='g'?'محطة الوصول':cell==='s'?'البداية':'خانة عادية'}">${cell==='g'?pic('🏁'):''}</span>`).join('')}</div><div class="robot-list" dir="ltr" aria-label="الخطوات"></div><div class="robot-arrows" dir="ltr">${steps.map(([x,y,label],i)=>`<button type="button" data-code="${i}" aria-label="${label}">${arrowAt(i)}</button>`).join('')}</div><div class="batch-controls"><button class="pill" type="button" data-run>يَلّا!</button><button class="pill soft" type="button" data-pop>امسح آخر خطوة</button></div>`);
  const squares=[...ctx.area.querySelectorAll('[data-square]')];const keys=[...ctx.area.querySelectorAll('[data-code]')];const run=ctx.area.querySelector('[data-run]');const pop=ctx.area.querySelector('[data-pop]');const output=ctx.area.querySelector('.robot-list');
  function draw(old){if(old!==undefined){squares[old].classList.remove('robot-here');squares[old].innerHTML=old===goal?pic('🏁'):'';}squares[p].classList.add('robot-here');squares[p].innerHTML=pic('🤖')+(p===goal?pic('🏁'):'');}
  function update(){output.innerHTML=list.length?list.map(d=>arrowAt(d)).join(''):'<small>لسه مفيش خطوات</small>';run.disabled=busy||done||!list.length;pop.disabled=busy||done||!list.length;keys.forEach(k=>k.disabled=busy||done||list.length>=max);}
  function fail(text){busy=false;const old=p;p=start;draw(old);update();ctx.nudge(text);}
  function advance(i){
   if(i>=list.length){if(p!==goal)fail('الروبوت لسه موصلش. غيّر الخطوات أو زوّدها.');else{done=true;busy=false;update();ctx.win('الروبوت وصل بالخطة بتاعتك!');}return;}
   const [dx,dy]=steps[list[i]];const x=p%width+dx,y=Math.floor(p/width)+dy;const at=y*width+x;
   if(x<0||x>=width||y<0||y>=base.length||board[at]==='#'){fail(`الروبوت اتعطّل عند الخطوة ${ar(i+1)}. جرّب اتجاه تاني.`);return;}
   const old=p;p=at;draw(old);ctx.later(()=>advance(i+1),175);
  }
  keys.forEach((btn,i)=>btn.onclick=()=>{list.push(i);update();});pop.onclick=()=>{list.pop();update();};run.onclick=()=>{busy=true;update();ctx.note('الروبوت بيجرب الخطوات.');advance(0);};draw();update();
 },
 pitch(ctx){
  const base=[246,293,330,392][ctx.round%4];const high=base*[2,1.5,1.26][ctx.level];const tones=shuffled([base,high]);let heard=[false,false];let over=false;
  ctx.show('اسمع العصفورين. مين صوته أرفع؟','',`<div class="pitch-grid"><div class="answer pitch-card"><span aria-hidden="true">${pic('🐦')}</span><div class="batch-controls"><button class="pill soft" type="button" data-hear="0">اسمع ١</button><button class="pill" type="button" data-pick="0" disabled>اختار ١</button></div></div><div class="answer pitch-card"><span aria-hidden="true">${pic('🐤')}</span><div class="batch-controls"><button class="pill soft" type="button" data-hear="1">اسمع ٢</button><button class="pill" type="button" data-pick="1" disabled>اختار ٢</button></div></div></div>`);
  const hear=[...ctx.area.querySelectorAll('[data-hear]')];const pick=[...ctx.area.querySelectorAll('[data-pick]')];
  hear.forEach((b,i)=>b.onclick=async()=>{try{await playTones([tones[i]]);if(!ctx.area.isConnected||over)return;heard[i]=true;ctx.note(heard.every(Boolean)?'دلوقتي اختار الصوت الأرفع.':'اسمع العصفور التاني كمان.');if(heard.every(Boolean))pick.forEach(x=>x.disabled=false);}catch{ctx.nudge('الصوت مش متاح في المتصفّح ده. جرّب متصفّح تاني أو اختار لعبة من غير صوت.');}});
  pick.forEach((b,i)=>b.onclick=()=>{if(tones[i]===high){over=true;hear.concat(pick).forEach(x=>x.disabled=true);b.closest('.pitch-card').classList.add('is-good');ctx.win('سمعت الفرق!');}else ctx.nudge('جرّب تسمع الاتنين كمان مرّة.');});
 }
});


;

'use strict';
GAMES.push(
 {id:'slide',title:'زحلق البلاط',icon:'🔲',category:'moves',desc:'حرّك البلاط لحد ما الأرقام تترتّب',tone:5},
 {id:'word',title:'كوّن الكلمة',icon:'🔤',category:'think',desc:'رتّب الحروف عشان تكتب الكلمة',tone:4},
 {id:'treasure',title:'فين الكنز؟',icon:'💎',category:'look',desc:'دَوّر على الكنز واستعمل التلميحات',tone:3},
 {id:'lights',title:'اطفِ الفوانيس',icon:'🏮',category:'think',desc:'شوف كل زرار بيطفي ويولّع إيه',tone:1},
 {id:'tower',title:'ابني البرج',icon:'🧱',category:'look',desc:'ابدأ بالطوبة الأعْرض',tone:2},
 {id:'garden-pipes',title:'اسقِ الوردة',icon:'🚿',category:'think',desc:'لفّ المواسير ووصّل الميّه',tone:0}
);
const pipeArms=['M30 8v22','M52 30H30','M30 52V30','M8 30h22'];
function pipeFigure([a,b]){return `<svg viewBox="0 0 60 60" aria-hidden="true" class="pipe-glyph"><path d="${pipeArms[a]}${pipeArms[b]}" stroke="#37617a" stroke-width="13" stroke-linecap="round"/><path d="${pipeArms[a]}${pipeArms[b]}" stroke="#8cc5e6" stroke-width="8" stroke-linecap="round"/></svg>`;}
Object.assign(ENGINES,{
 slide(ctx){
  const [w,h]=[[2,2],[3,2],[3,3]][ctx.level];const n=w*h;
  const solved=[...range(n-1).map(i=>i+1),0];const board=[...solved];let blank=n-1;let previous=-1;
  function near(i){return [i-w,i+w,...(i%w===0?[]:[i-1]),...(i%w===w-1?[]:[i+1])].filter(x=>x>=0&&x<n);}
  function shift(i){board[blank]=board[i];board[i]=0;blank=i;}
  for(let t=0;t<[2,5,8][ctx.level]+ctx.round;t++) {const old=blank;shift(choose(near(blank).filter(i=>i!==previous)));previous=old;}
  if(board.every((v,i)=>v===solved[i]))shift(near(blank)[0]);
  const seed=[...board];let locked=false;
  ctx.show('حرّك رقم جنب الفراغ لحد ما اللوحة تبقى زي المثال','',`<div class="goal-label">رتّبها زي كده</div><div class="slide-goal" aria-label="ترتيب الأرقام المطلوب" dir="ltr" style="--cols:${w}">${solved.map(num=>`<span>${num?ar(num):''}</span>`).join('')}</div><div class="slide-board" dir="ltr" style="--cols:${w}" aria-label="لوحة البلاط">${board.map((_,i)=>`<button data-slide="${i}"></button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-restart>رجّع البداية</button></div>`);
  const buttons=[...ctx.area.querySelectorAll('[data-slide]')];const reset=ctx.area.querySelector('[data-restart]');
  function paint(){buttons.forEach((b,i)=>{const v=board[i];b.className=`slide-tile${v===0?' hole':''}`;b.textContent=v?ar(v):'';b.setAttribute('aria-label',v?`بلاطة ${ar(v)}`:'مكان فاضي');b.disabled=!v||locked;});}
  buttons.forEach((b,i)=>b.onclick=()=>{if(!near(blank).includes(i)){ctx.nudge('حرّك رقم ملاصق للمكان الفاضي.');return;}shift(i);if(board.every((x,j)=>x===solved[j])){locked=true;reset.disabled=true;paint();ctx.win('الأرقام اترتّبت!');}else{paint();buttons.find((x,j)=>near(blank).includes(j)&&!x.disabled)?.focus({preventScroll:true});ctx.note('كمّل لحد ما اللوحتين يبقوا زي بعض.');}});
  reset.onclick=()=>{seed.forEach((v,i)=>board[i]=v);blank=board.indexOf(0);paint();ctx.note('رجعنا للبداية.');};paint();
 },
 word(ctx){
  const wordSets=[
   [['🥛','لبن'],['🌞','شمس'],['🌙','قمر'],['🌊','بحر'],['⭐','نجم']],
   [['🐰','أرنب'],['🦋','فراشة'],['🐟','سمكة'],['⛵','مركب'],['📘','كتاب']],
   [['🐊','تمساح'],['🪁','طيارة'],['🔑','مفتاح'],['🍎','تفاحة'],['🍍','أناناس']]
  ];
  const [icon,word]=choose(wordSets[ctx.level]);const letters=[...word];const pool=shuffled(letters);const used=[];
  ctx.show('رتّب الحروف عشان تكتب اسم الصورة',`<span role="img" aria-label="صورة ${word}" class="word-example">${pic(icon)}</span>${ctx.level===0?`<span>${word}</span>`:''}`,`<div class="spell-word" aria-label="الحروف المختارة">${letters.map((_,i)=>`<span data-letter-slot="${i}">•</span>`).join('')}</div><div class="answers" style="--cols:${Math.min(4,pool.length)}">${pool.map((l,i)=>`<button class="answer" data-word-key="${i}" type="button">${l}</button>`).join('')}</div><div class="batch-controls"><button class="pill" data-word-check disabled>اختبر الكلمة</button><button class="pill soft" data-word-undo disabled>امسح آخر حرف</button></div>`);
  const btns=[...ctx.area.querySelectorAll('[data-word-key]')];const slots=[...ctx.area.querySelectorAll('[data-letter-slot]')];const check=ctx.area.querySelector('[data-word-check]'),undo=ctx.area.querySelector('[data-word-undo]');
  function update(){slots.forEach((s,i)=>s.textContent=pool[used[i]]||'•');btns.forEach((b,i)=>{b.disabled=used.includes(i);b.classList.toggle('is-open',used.includes(i));});check.disabled=used.length!==letters.length;undo.disabled=used.length===0;}
  btns.forEach((b,i)=>b.onclick=()=>{used.push(i);update();});undo.onclick=()=>{used.pop();update();};
  check.onclick=()=>{if(used.map(i=>pool[i]).join('')===word){check.disabled=undo.disabled=true;ctx.win(`كتبت «${word}» صح!`);}else ctx.nudge('الترتيب لسه مش صح. امسح آخر حرف وجرّب تاني.');};
 },
 treasure(ctx){
  const [w,h]=[[3,3],[4,4],[5,5]][ctx.level];const goal=Math.floor(Math.random()*w*h);const tx=goal%w,ty=Math.floor(goal/w);
  ctx.show('اضغط على الخانات. التلميح يساعدك تلاقي الكنز.','',`<div class="treasure-board" dir="ltr" style="--cols:${w}">${range(w*h).map(i=>`<button data-dig="${i}" aria-label="خانة ${ar(i+1)}">?</button>`).join('')}</div>`);
  const buttons=[...ctx.area.querySelectorAll('[data-dig]')];
  buttons.forEach((b,i)=>b.onclick=()=>{
   const x=i%w,y=Math.floor(i/w);const d=Math.abs(tx-x)+Math.abs(ty-y);
   if(!d){b.classList.add('found');b.innerHTML=pic('💎');buttons.forEach(b=>b.disabled=true);ctx.win('لقيت الكنز!');return;}
   b.classList.add('searched');b.textContent=ctx.level===0?'·':ar(d);b.disabled=true;
   if(ctx.level===0){const xSide=tx>x?'يمين':tx<x?'شمال':'';const ySide=ty>y?'تحت':ty<y?'فوق':'';ctx.note(`دوّر ${[ySide,xSide].filter(Boolean).join(' و')} من هنا.`,'win');}
   else ctx.note(`الكنز بعيد ${ar(d)} ${d===1?'خطوة':'خطوات'} عن الخانة دي.`,'win');
  });
 },
 lights(ctx){
  const w=ctx.level+2;const n=w*w;const initial=range(n).map(()=>false);let state=[...initial];
  function affected(i){const x=i%w;return [i,...(i>=w?[i-w]:[]),...(i<n-w?[i+w]:[]),...(x>0?[i-1]:[]),...(x<w-1?[i+1]:[])];}
  const toggle=i=>affected(i).forEach(j=>state[j]=!state[j]);
  shuffled(range(n)).slice(0,[1,3,5][ctx.level]).forEach(toggle);if(!state.some(Boolean))toggle(0);const original=[...state];
  ctx.show('اطفِ كل الفوانيس. كل زرار بيغيّر نفسه واللي لازقين فيه.','',`<div class="light-board" dir="ltr" style="--cols:${w}">${range(n).map(i=>`<button data-light="${i}"></button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-lights-reset>ارجع للبداية</button></div>`);
  const buttons=[...ctx.area.querySelectorAll('[data-light]')];const reset=ctx.area.querySelector('[data-lights-reset]');
  function render(){buttons.forEach((b,i)=>{b.classList.toggle('lit',state[i]);b.setAttribute('aria-pressed',String(state[i]));b.setAttribute('aria-label',`فانوس ${ar(i+1)} ${state[i]?'منوّر':'مطفي'}`);b.innerHTML=state[i]?pic('🏮'):'·';});}
  buttons.forEach((b,i)=>b.onclick=()=>{toggle(i);render();if(state.every(on=>!on)){reset.disabled=true;buttons.forEach(x=>x.disabled=true);ctx.win('كل الفوانيس طفيت!');}else ctx.note(`فاضل ${ar(state.filter(Boolean).length)} منوّر.`);});
  reset.onclick=()=>{state=[...original];render();ctx.note('رجعنا للبداية.');};render();
 },
 tower(ctx){
  const n=[3,4,6][ctx.level];const base=shuffled(range(n));let waiting=n-1;const colors=['#ffe58d','#d5b4f2','#ffb891','#a8e1c3','#bcd4ff','#f2b8d7'];
  const bar=i=>`<span class="tower-bar" style="--size:${40+i*(n===6?8:13)}%;--bar:${colors[i]}" aria-hidden="true"></span>`;
  ctx.show('ابني البرج من تحت لفوق. ابدأ بالأعْرض.','',`<div class="tower-stack" aria-label="البرج"><span class="tower-base"></span></div><div class="answers" style="--cols:${Math.min(3,n)}">${base.map(i=>`<button class="answer tower-choice" data-block="${i}" aria-label="طوبة عرض ${ar(i+1)}">${bar(i)}</button>`).join('')}</div>`);
  const stack=ctx.area.querySelector('.tower-stack');const btns=[...ctx.area.querySelectorAll('[data-block]')];
  btns.forEach(b=>b.onclick=()=>{const i=Number(b.dataset.block);if(i!==waiting){ctx.nudge('اختار أعرض طوبة من اللي لسه موجودين.');return;}b.disabled=true;b.classList.add('is-good');stack.insertAdjacentHTML('afterbegin',bar(i));waiting--;if(waiting<0)ctx.win('برجك واقف!');else ctx.note('اختار الطوبة اللي بعديها.','win');});
 },
 'garden-pipes'(ctx){
  const maps=[
   {w:2,h:2,path:[0,1,3]},
   {w:3,h:2,path:[0,1,4,5]},
   {w:3,h:3,path:[0,1,4,3,6,7,8]}
  ];
  const {w,h,path:origin}=maps[ctx.level];const path=ctx.round===1?origin.map(i=>Math.floor(i/w)*w+w-1-i%w):ctx.round===2?origin.map(i=>(h-1-Math.floor(i/w))*w+i%w):origin;
  const dirs=[-w,1,w,-1];
  const enter=ctx.round===1?1:3,exit=ctx.round===1?3:1;
  const target=path.map((tile,p)=>[p===0?enter:dirs.indexOf(path[p-1]-tile),p===path.length-1?exit:dirs.indexOf(path[p+1]-tile)]);
  const rotated=target.map(a=>{const amount=1+Math.floor(Math.random()*3);return a.map(v=>(v+amount)%4);});
  const labels=['فوق','يمين','تحت','شمال'];
  ctx.show('لفّ المواسير ووصل الصنبور بالوردة','',`<div class="pipes-scene" dir="ltr" style="--cols:${w};--tube-rows:${h}"><div class="endcap" style="--row:${Math.floor((ctx.round===1?path.at(-1):path[0])/w)+1}">${pic(ctx.round===1?'🌻':'🚰')}</div><div class="pipe-board" aria-label="المواسير">${range(w*h).map(i=>path.includes(i)?`<button type="button" data-pipe="${path.indexOf(i)}" title="لفّ الماسورة"></button>`:`<span class="pipe-blank"></span>`).join('')}</div><div class="endcap" style="--row:${Math.floor((ctx.round===1?path[0]:path.at(-1))/w)+1}">${pic(ctx.round===1?'🚰':'🌻')}</div></div><div class="batch-controls"><button class="pill" type="button" data-flow>افتح الميّه</button></div>`);
  const btns=[...ctx.area.querySelectorAll('[data-pipe]')];const check=ctx.area.querySelector('[data-flow]');
  function draw(){btns.forEach(b=>{const i=+b.dataset.pipe;b.innerHTML=pipeFigure(rotated[i]);b.setAttribute('aria-label',`ماسورة ${ar(i+1)}: ${rotated[i].map(k=>labels[k]).join(' و')}`);});}
  btns.forEach(b=>b.onclick=()=>{const i=+b.dataset.pipe;rotated[i]=rotated[i].map(k=>(k+1)%4);draw();});
  check.onclick=()=>{if(target.every((ar,i)=>ar.every(d=>rotated[i].includes(d)))){btns.forEach(x=>{x.disabled=true;x.classList.add('flowing');});check.disabled=true;ctx.win('الميّه وصلت للوردة!');}else ctx.nudge('فيه ماسورة مش واصلة. اتتبّع الطريق من الصنبور.');};draw();
 }
});


;

'use strict';
GAMES.push(
 {id:'three',title:'صفّ من تلاتة',icon:'⭕',category:'think',desc:'كوّن صفّ قبل الروبوت',tone:5},
 {id:'domino',title:'قطار الدومينو',icon:'🚂',category:'think',desc:'وصّل أطراف قطع الدومينو',tone:0},
 {id:'share',title:'قسّم الفاكهة',icon:'🧺',category:'count',desc:'خلي كل طبق فيه نفس العدد',tone:2},
 {id:'grid-map',title:'خريطة الكنز',icon:'🧭',category:'look',desc:'لقّط مكان الصف والعمود على الخريطة',tone:3},
 {id:'stepping',title:'نطّة على الورق',icon:'🍃',category:'moves',desc:'انط على ورق البركة من غير ما ترجع',tone:1},
 {id:'together',title:'واحد يقول وواحد يلعب',icon:'🤝',category:'think',desc:'العب مع حد جنبك واتبادلوا الأدوار',tone:4}
);
const threes=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function lineWinner(grid){if(threes.some(line=>line.every(i=>grid[i]===1)))return 1;if(threes.some(line=>line.every(i=>grid[i]===2)))return 2;return 0;}
Object.assign(ENGINES,{
 three(ctx){
  let grid,done=false;
  const lessons=[[[1,1,0,2,2,0,0,0,0],[2,0,0,1,1,0,2,0,0],[0,2,0,1,2,0,1,0,0]],[[0,1,0,0,2,0,0,0,0],[1,0,0,0,2,0,0,0,0],[0,0,2,0,0,0,1,0,0]]];
  const start=ctx.level<2?lessons[ctx.level][ctx.round]:[0,0,0,0,0,0,0,0,0];
  ctx.show(ctx.level===0?'حطّ الدايرة اللي تكمّل صفّ من تلاتة':'كوّن تلات دواير جنب بعض، أو امنع الروبوت من إنه يكسب','',`<div class="three-board" dir="ltr">${range(9).map(i=>`<button data-three="${i}"></button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-three-reset>ابدأ من جديد</button></div>`);
  const tiles=[...ctx.area.querySelectorAll('[data-three]')],reset=ctx.area.querySelector('[data-three-reset]');
  function paint(){tiles.forEach((b,i)=>{const v=grid[i];b.innerHTML=v===1?'<span class="ring"></span>':v===2?'<span class="cross"></span>':'';b.disabled=Boolean(v)||done;b.setAttribute('aria-label',`خانة ${ar(i+1)}: ${v===1?'دايرة':v===2?'علامة ضرب':'فاضية'}`);});}
  function begin(){grid=[...start];done=false;paint();ctx.note('');}
  const vacant=()=>range(9).filter(i=>!grid[i]);
  function winningMove(player){return vacant().find(i=>{const board=[...grid];board[i]=player;return lineWinner(board)===player;});}
  function score(board,turn){const w=lineWinner(board);if(w)return w===2?10+board.filter(i=>!i).length:-10-board.filter(i=>!i).length;
   const slots=range(9).filter(i=>!board[i]);if(!slots.length)return 0;
   const values=slots.map(i=>{const next=[...board];next[i]=turn;return score(next,3-turn);});return turn===2?Math.max(...values):Math.min(...values);}
  function robot(){const spots=vacant();const win=winningMove(2),block=winningMove(1);if(win!==undefined)return win;
   if(ctx.level===1)return block??choose(spots);
   const ranked=spots.map(i=>{const test=[...grid];test[i]=2;return {i,result:score(test,1)};}).sort((a,b)=>b.result-a.result);
   return choose(ranked.filter(x=>x.result===ranked[0].result)).i;
  }
  function check(){const win=lineWinner(grid);if(!win&&vacant().length)return false;
   done=true;paint();if(win===2){ctx.nudge('الروبوت كمّل صف. ابدأ تاني وجرّب تسد مكانه.');reset.focus();}else{reset.disabled=true;ctx.win(win===1?'كمّلت صف من تلاتة!':'تعادل! الروبوت ما قدرش يكسب.');}return true;
  }
  tiles.forEach((b,i)=>b.onclick=()=>{
   grid[i]=1;
   if(ctx.level===0&&!lineWinner(grid)){grid[i]=0;ctx.nudge('شوف الدواير اللي جنب بعض، ودوّر على الخانة الناقصة.');return;}
   if(!check()){grid[robot()]=2;if(!check()){paint();ctx.note('دورك.');}}
  });reset.onclick=begin;begin();
 },
 domino(ctx){
  const cap=[3,4,6][ctx.level],len=ctx.level+2;const picked=shuffled(range(cap+1)).slice(0,len+1);
  const required=range(len).map(i=>[picked[i],picked[i+1]]);
  const other=range(cap+1).filter(i=>!picked.includes(i));
  const decoy=range(ctx.level+1).map((_,i)=>i%2?[picked[len],other[0]]:[other[0],other.at(-1)]);
  const slots=shuffled([...required.map(p=>Math.random()<.5?p:[p[1],p[0]]),...decoy]);
  let end=picked[0],placed=0;
  const dots=n=>`<span class="pips" aria-hidden="true">${range(n).map(()=>'<i></i>').join('')}</span>`;
  const domino=(a,b)=>`${dots(a)}${dots(b)}`;
  ctx.show('كمّل القطار. وصل طرفين عندهم نفس عدد النقط.',`<span class="sub">آخر طرف في القطار</span><span class="dom-tail" data-tail>${dots(end)}</span>`,`<div class="domino-options" dir="ltr">${slots.map(([a,b],i)=>`<button type="button" data-domino="${i}" aria-label="قطعة ${ar(a)} و${ar(b)}">${domino(a,b)}</button>`).join('')}</div><div class="domino-train" aria-label="القطع اللي اتحطت" dir="ltr"></div>`);
  const tail=ctx.area.closest('.board').querySelector('[data-tail]'),train=ctx.area.querySelector('.domino-train'),buttons=[...ctx.area.querySelectorAll('[data-domino]')];
  function draw(){tail.innerHTML=dots(end);tail.setAttribute('aria-label',ar(end));}
  buttons.forEach((button,i)=>button.onclick=()=>{const [a,b]=slots[i];if(a!==end&&b!==end){ctx.nudge('بص على الطرف الأخير. اختار القطعة اللي بتكمل الطريق.');return;}const next=a===end?b:a;train.insertAdjacentHTML('beforeend',`<span class="domino-token" aria-label="${ar(end)} و${ar(next)}">${domino(end,next)}</span>`);end=next;placed++;button.disabled=true;draw();if(placed===len){buttons.forEach(x=>x.disabled=true);ctx.win('القطار بقى جاهز!');}else ctx.note(`فاضل ${ar(len-placed)}.`);});draw();
 },
 share(ctx){
  const people=ctx.level+2,each=ctx.level+1+ctx.round,amount=people*each;
  let remaining=amount;const fruits=range(people).map(()=>0),item=['🍓','🍊','🍎'][ctx.round];
  ctx.show('وزّع الفاكهة بالتساوي. اضغط على كل طبق عشان تحطّ فيه واحدة.','',`<div class="share-count" aria-live="polite"></div><div class="share-plates">${range(people).map(i=>`<button data-plate="${i}"></button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-share-reset>رجّع الفاكهة</button></div>`);
  const plates=[...ctx.area.querySelectorAll('[data-plate]')],counter=ctx.area.querySelector('.share-count'),reset=ctx.area.querySelector('[data-share-reset]');
  function paint(){counter.innerHTML=`${pic(item)} باقي ${ar(remaining)}`;plates.forEach((b,i)=>{b.innerHTML=`<span class="share-count-dots">${range(fruits[i]).map(()=>pic(item)).join('')}</span><strong>${ar(fruits[i])}</strong>`;b.disabled=remaining===0;b.setAttribute('aria-label',`طبق ${ar(i+1)} فيه ${ar(fruits[i])}`);});}
  plates.forEach((b,i)=>b.onclick=()=>{fruits[i]++;remaining--;paint();if(remaining===0){if(fruits.every(n=>n===each)){reset.disabled=true;ctx.win('كل طبق أخد نفس العدد!');}else{ctx.nudge('في طبق فيه أكتر من التاني. رجّع الفاكهة ووزّعها تاني.');reset.focus();}}});
  reset.onclick=()=>{remaining=amount;fruits.fill(0);paint();ctx.note('');};paint();
 },
 'grid-map'(ctx){
  const width=ctx.level+3,places=['🐚','💎','🌟'];let remaining=ctx.level+1;const coordinate=shuffled(range(width*width)).slice(0,remaining);let count=0;
  ctx.show('دَوّر على مكان الكنز عند الصف والعمود المطلوبين.','',`<div class="map-clue" data-grid-clue></div><div class="grid-map" dir="ltr" style="--cols:${width+1}"><span></span>${range(width).map(i=>`<span class="map-coord">${ar(i+1)}</span>`).join('')}${range(width).map(y=>`<span class="map-coord">${ar(y+1)}</span>${range(width).map(x=>`<button data-location="${y*width+x}" aria-label="صف ${ar(y+1)}، عمود ${ar(x+1)}">?</button>`).join('')}`).join('')}</div>`);
  const clue=ctx.area.querySelector('[data-grid-clue]'),tiles=[...ctx.area.querySelectorAll('[data-location]')];
  function tip(){const i=coordinate[count];clue.textContent=`صف ${ar(Math.floor(i/width)+1)}، عمود ${ar(i%width+1)}`;}
  tiles.forEach((b,i)=>b.onclick=()=>{if(i!==coordinate[count]){ctx.nudge('الصف بالعرض، والعمود بالطول. بص على أرقام الخريطة.');return;}b.innerHTML=pic(places[count]);b.classList.add('found');b.disabled=true;count++;if(count===remaining){tiles.forEach(x=>x.disabled=true);ctx.win('لقيت كل الكنز على الخريطة!');}else{tip();ctx.note('دلوقتي دَوّر على الكنز اللي بعده.','win');}});tip();
 },
 stepping(ctx){
  const size=[3,4,5][ctx.level],n=size*size,start=size*(size-1),finish=size-1;
  const path=[start];let pos=start;const moves=shuffled([...Array(size-1).fill(-size),...Array(size-1).fill(1)]);moves.forEach(d=>{pos+=d;path.push(pos);});
  const extra=shuffled(range(n).filter(i=>!path.includes(i))).slice(0,ctx.level*2);const pads=new Set([...path,...extra]);let used=new Set([start]);
  ctx.show('وصّل الضفدعة للزهرة. انط للورقة اللي جنبك، وكل ورقة ينفع تزورها مرة.','',`<div class="pond-board" dir="ltr" style="--cols:${size}">${range(n).map(i=>pads.has(i)?`<button data-jump="${i}"></button>`:`<span class="pond-water" aria-hidden="true"></span>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-pond-reset>ارجع للبداية</button></div>`);
  pos=start;const btns=[...ctx.area.querySelectorAll('[data-jump]')],reset=ctx.area.querySelector('[data-pond-reset]');let won=false;
  function neighbor(i,j){return Math.abs(i%size-j%size)+Math.abs(Math.floor(i/size)-Math.floor(j/size))===1;}
  function paint(){btns.forEach(b=>{const i=+b.dataset.jump;b.classList.toggle('used',used.has(i));b.innerHTML=pic(i===pos?'🐸':i===finish?'🌸':'🍃');b.setAttribute('aria-label',i===pos?'مكان الضفدعة':i===finish?'الزهرة':used.has(i)?'ورقة اتزارت':'ورقة');b.disabled=won||used.has(i);});}
  btns.forEach(b=>b.onclick=()=>{const i=+b.dataset.jump;if(!neighbor(i,pos)){ctx.nudge('اختار الورقة اللي جنب الضفدعة على طول.');return;}pos=i;used.add(i);won=i===finish;paint();if(won){reset.disabled=true;ctx.win('الضفدعة وصلت للزهرة!');}else if(![...pads].some(j=>!used.has(j)&&neighbor(j,pos)))ctx.nudge('الطريق خلص. ارجع للبداية وجرّب سكة تانية.');else ctx.note('');});
  reset.onclick=()=>{used=new Set([start]);pos=start;paint();ctx.note('');};paint();
 },
 together(ctx){
  const width=ctx.level===2?3:2,height=ctx.level===0?2:3,totalMoves=ctx.level+2,cap=width*height;
  const labels=['نجمة','زهرة','قمر','قلب','شمس','سمكة'],icons=['⭐','🌸','🌙','💜','🌞','🐟'];
  const target=range(cap).map(()=>-1);const plans=shuffled(range(cap)).slice(0,totalMoves);plans.forEach((cell,i)=>target[cell]=i);
  let chosen=null;const status=range(cap).map(()=>-1);
  const caption=(i)=>`صف ${ar(Math.floor(i/width)+1)}، عمود ${ar(i%width+1)}`;
  ctx.show('اتنين بيلعبوا سوا. واحد يوصف لوحة الرسومات، والتاني يبنيها على الشبكة.','',`<div class="clue-card" data-clue-card><button class="pill" data-show-clue>افتح كارت الأوّل</button></div><div class="together-play" hidden><p class="sub">اختار رسمة وبعدين اختار مكانها. لو عايز تمسح خانة، اختار الممحاة.</p><div class="clue-board" dir="ltr" style="--shared-cols:${width}">${range(cap).map(i=>`<button data-shared-cell="${i}" aria-label="${caption(i)}"></button>`).join('')}</div><div class="answers" style="--cols:3">${range(totalMoves).map(i=>`<button type="button" class="answer" data-together="${i}" aria-label="${labels[i]}">${pic(icons[i])}</button>`).join('')}<button class="answer" data-together="-1" aria-label="ممحاة">×</button></div><div class="batch-controls"><button class="pill" data-together-check>اختبر اللوحة</button><button class="pill soft" data-clue-recheck>افتح الكارت تاني</button></div></div>`);
  const reveal=ctx.area.querySelector('.clue-card'),play=ctx.area.querySelector('.together-play');
  const keys=[...play.querySelectorAll('[data-together]')],cells=[...play.querySelectorAll('[data-shared-cell]')];
  const check=play.querySelector('[data-together-check]'),recheck=play.querySelector('[data-clue-recheck]');
  function open(){play.hidden=true;reveal.hidden=false;reveal.innerHTML=`<p class="sub">الأوّل بس يبصّ ويقول للتاني مكان كل رسمة.</p><div class="clue-board" dir="ltr" style="--shared-cols:${width}">${target.map((v,i)=>`<span aria-label="${caption(i)}: ${v<0?'فارغة':labels[v]}">${v<0?'·':pic(icons[v])}</span>`).join('')}</div><button type="button" class="pill" data-hide-clue>خبّي الكارت</button>`;reveal.querySelector('[data-hide-clue]').onclick=()=>{reveal.hidden=true;play.hidden=false;keys[0].focus();};}
  reveal.querySelector('[data-show-clue]').onclick=open;recheck.onclick=open;
  function paint(){cells.forEach((b,i)=>{b.innerHTML=status[i]<0?'·':pic(icons[status[i]]);b.setAttribute('aria-label',`${caption(i)}: ${status[i]<0?'فارغة':labels[status[i]]}`);});keys.forEach(b=>{b.setAttribute('aria-pressed',String(Number(b.dataset.together)===chosen));});}
  keys.forEach(b=>b.onclick=()=>{chosen=Number(b.dataset.together);paint();ctx.note(chosen<0?'اختار الخانة اللي عايز تمسحها.':'اختار مكان الرسمة.');});
  cells.forEach((b,i)=>b.onclick=()=>{if(chosen===null){ctx.nudge('اختار رسمة الأول.');return;}status[i]=chosen;paint();});
  check.onclick=()=>{if(status.every((v,i)=>v===target[i])){[...keys,...cells,check,recheck].forEach(x=>x.disabled=true);ctx.win('ركّبتوا اللوحة سوا! في الجولة الجاية بدّلوا الأدوار.');}else ctx.nudge('لسه في حاجة مختلفة. ممكن تفتحوا الكارت تاني.');};paint();
 }
});


;

'use strict';
GAMES.push(
 {id:'pump',title:'انفخ البالونة',icon:'🎈',category:'look',desc:'كبّر البالونة لحدّ الخط المتقطّع',tone:1},
 {id:'shells',title:'فين اللؤلؤة؟',icon:'🐚',category:'look',desc:'تابع الصدفة اللي فيها اللؤلؤة وهي بتتحرّك',tone:5},
 {id:'rings',title:'انقل الحلقات',icon:'🟣',category:'think',desc:'انقل الحلقات من العمود الأول للأخير',tone:4},
 {id:'catcher',title:'سلّة التفاح',icon:'🍎',category:'moves',desc:'حرّك السلّة تحت التفاحة قبل ما تنزّلها',tone:2},
 {id:'guess-number',title:'أكبر ولا أصغر؟',icon:'🔢',category:'count',desc:'استعمل التلميحات لحد ما تعرف الرقم',tone:3},
 {id:'bridges',title:'جسر لكل لون',icon:'🌉',category:'think',desc:'وصّل كل كوبري من غير طريقين على نفس الخانة',tone:0}
);
Object.assign(ENGINES,{
 pump(ctx){
  const size=[24,35,47][ctx.level]+ctx.round*3,steps=[6,5,4][ctx.level];let radius=8;const goal=8+steps*Math.round((size-8)/steps);
  ctx.show('اضغط على المضخّة. كبّر البالونة لحد ما تلمس الخط المتقطّع.','',`<div class="pump-scene"><svg viewBox="0 0 270 150" aria-hidden="true"><circle cx="135" cy="73" r="${goal}" fill="none" stroke="#72599c" stroke-width="2.5" stroke-dasharray="5 5"/><circle cx="135" cy="73" r="8" data-balloon fill="#f1a4bd" stroke="#9d5488" stroke-width="2"/><path data-balloon-tie d="M132 81h6l3 5h-12Z" fill="#aa80c0"/><path data-balloon-string d="M135 86v12" stroke="#8766a1" stroke-width="2"/></svg></div><div class="batch-controls"><button class="pill soft" data-pump>نفخة</button><button class="pill" data-check-pump>اختبر المقاس</button><button class="pill soft" data-release>فضّي الهوا</button></div>`);
  const ball=ctx.area.querySelector('[data-balloon]'),pump=ctx.area.querySelector('[data-pump]'),release=ctx.area.querySelector('[data-release]'),check=ctx.area.querySelector('[data-check-pump]'),tie=ctx.area.querySelector('[data-balloon-tie]'),string=ctx.area.querySelector('[data-balloon-string]');
  function render(){const bottom=73+radius;ball.setAttribute('r',String(radius));tie.setAttribute('d',`M132 ${bottom}h6l3 5h-12Z`);string.setAttribute('d',`M135 ${bottom+5}v12`);pump.disabled=radius+steps>64;}
  pump.onclick=()=>{radius+=steps;render();ctx.note('');};check.onclick=()=>{if(radius===goal){pump.disabled=release.disabled=check.disabled=true;ctx.win('البالونة بقت قدّ الرسمة!');}else if(radius>goal)ctx.nudge('كبرت عن الرسمة. فضّي الهوا وجرّب على مهلك.');else ctx.nudge('لسه أصغر من الخط. جرّب نفخة كمان.');};
  release.onclick=()=>{radius=8;render();ctx.note('');};
 },
 shells(ctx){
  const n=ctx.level+3,pearl=choose(range(n));const slots=range(n),swaps=ctx.level+ctx.round+2;let turn=0,revealed=true,busy=false,finished=false;
  ctx.show('افتكر الصدفة اللي غطّت اللؤلؤة. تابِعها وهي بتبدّل مكانها.','',`<div class="shell-board" dir="ltr" style="--cols:${n}">${slots.map(i=>`<button data-shell="${i}"></button>`).join('')}</div><div class="batch-controls"><button class="pill" data-shuffle-shell>غطّي اللؤلؤة</button></div>`);
  const shell=[...ctx.area.querySelectorAll('[data-shell]')],step=ctx.area.querySelector('[data-shuffle-shell]'),rack=ctx.area.querySelector('.shell-board');
  function paint(){shell.forEach((b,i)=>{b.style.gridColumn=String(slots.indexOf(i)+1);b.innerHTML=revealed&&i===pearl?'✦':pic('🐚');b.classList.toggle('pearl',revealed&&i===pearl);b.disabled=finished||turn<swaps||busy||b.dataset.tried==='true';b.setAttribute('aria-label',i===pearl&&revealed?'اللؤلؤة':`صدفة في المكان ${ar(slots.indexOf(i)+1)}`);});step.disabled=busy||turn>=swaps;step.textContent=revealed?'غطّي اللؤلؤة':turn===swaps?'خلص التبديل':'بدّل صدفتين';}
  step.onclick=()=>{if(revealed){revealed=false;paint();ctx.note('اضغط «بدّل صدفتين»، وتابِع مكان اللؤلؤة.');return;}
   const i=ctx.level===0?slots.indexOf(pearl):choose(range(n));const j=ctx.level===0?(i+1)%n:choose(range(n).filter(x=>x!==i));const x=shell[slots[i]],y=shell[slots[j]];
   const width=rack.clientWidth;let shift=Math.abs(i-j)*(width+5)/n;if(i>j)shift=-shift;
   busy=true;paint();const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(!reduced&&x.animate){x.animate([{transform:'translate(0,0)'},{transform:`translate(${shift/2}px,-24px)`},{transform:`translate(${shift}px,0)`}],{duration:510});y.animate([{transform:'translate(0,0)'},{transform:`translate(${-shift/2}px,24px)`},{transform:`translate(${-shift}px,0)`}],{duration:510});}
   ctx.later(()=>{[slots[i],slots[j]]=[slots[j],slots[i]];turn++;busy=false;paint();ctx.note(turn===swaps?'فين اللؤلؤة دلوقتي؟':`الصدفة ${ar(i+1)} بدّلت مع الصدفة ${ar(j+1)}.`);if(turn===swaps)shell.find(b=>!b.disabled)?.focus({preventScroll:true});},reduced?20:515);
  };
  shell.forEach((b,i)=>b.onclick=()=>{if(i===pearl){revealed=true;finished=true;paint();ctx.win('لقيت اللؤلؤة!');}else{b.dataset.tried='true';paint();b.textContent='·';ctx.nudge('الصدفة دي فاضية. جرّب واحدة تانية.');}});paint();
 },
 rings(ctx){
  const n=ctx.level+2,columns=[range(n).map((_,i)=>n-i),[],[]];let selected=null;
  ctx.show('انقل كل الحلقات للعمود التالت. الحلقة الكبيرة ما تنفعش فوق الصغيرة.','',`<div class="rings-board" dir="ltr">${range(3).map(i=>`<button data-rod="${i}"></button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-rods-reset>ارجع للبداية</button></div>`);
  const rods=[...ctx.area.querySelectorAll('[data-rod]')],reset=ctx.area.querySelector('[data-rods-reset]');
  function paint(){rods.forEach((b,i)=>{const list=columns[i];b.setAttribute('aria-pressed',String(i===selected));b.setAttribute('aria-label',`عمود ${ar(i+1)}: ${list.length?list.map(ar).join('، '):'فاضي'}`);b.innerHTML=`<span class="rod-stack">${[...list].reverse().map(d=>`<span style="--ring:${24+d*15}%;--paint:${['#d3acf3','#a6e4c0','#ffe38b','#ffaec6'][d-1]}"></span>`).join('')}</span><strong>${ar(i+1)}</strong>`;});}
  rods.forEach((b,i)=>b.onclick=()=>{if(selected===null){if(!columns[i].length){ctx.nudge('اختار عمود عليه حلقة.');return;}selected=i;paint();ctx.note('دلوقتي اختار العمود اللي تنقلها له.');return;}
   if(selected===i){selected=null;paint();return;}const value=columns[selected].at(-1);if(columns[i].length&&columns[i].at(-1)<value){ctx.nudge('ما تحطّش حلقة كبيرة فوق واحدة أصغر.');return;}
   columns[selected].pop();columns[i].push(value);selected=null;paint();if(columns[2].length===n){rods.forEach(r=>r.disabled=true);reset.disabled=true;ctx.win('كل الحلقات وصلت للعمود التالت!');}else ctx.note('');});
  reset.onclick=()=>{columns[0]=range(n).map((_,i)=>n-i);columns[1]=[];columns[2]=[];selected=null;paint();ctx.note('');};paint();
 },
 catcher(ctx){
  const n=[3,4,5][ctx.level],count=ctx.level+2;let target=choose(range(n)),at=Math.floor(n/2),caught=0;
  ctx.show('حرّك السلّة تحت التفاحة. لما تبقى جاهز اضغط «نزّلها».','',`<div class="catcher-scene" dir="ltr" style="--cols:${n}"><div class="fruit-row"></div><div class="basket-row"></div></div><div class="catcher-controls" dir="ltr"><button class="pill soft" data-catch-dir="-1" aria-label="حرّك السلّة شمال">←</button><button class="pill" data-drop>نزّلها</button><button class="pill soft" data-catch-dir="1" aria-label="حرّك السلّة يمين">→</button></div>`);
  const fruit=ctx.area.querySelector('.fruit-row'),basket=ctx.area.querySelector('.basket-row'),drop=ctx.area.querySelector('[data-drop]'),controls=[...ctx.area.querySelectorAll('[data-catch-dir]')];
  function paint(){fruit.innerHTML=range(n).map(i=>`<span aria-label="${i===target?'التفاحة':'فاضي'}">${i===target?pic('🍎'):'·'}</span>`).join('');basket.innerHTML=range(n).map(i=>`<span aria-label="${i===at?'السلّة':'فاضي'}">${i===at?pic('🧺'):'·'}</span>`).join('');controls[0].disabled=at===0;controls[1].disabled=at===n-1;}
  controls.forEach(b=>b.onclick=()=>{at+=+b.dataset.catchDir;paint();});drop.onclick=()=>{if(at!==target){ctx.nudge('حرّك السلّة لحد ما تبقى تحت التفاحة على طول.');return;}caught++;if(caught===count){drop.disabled=true;controls.forEach(b=>b.disabled=true);ctx.win('جمّعت التفاح كله!');}else{target=choose(range(n).filter(i=>i!==at));paint();ctx.note(`جمّعت ${ar(caught)} من ${ar(count)}.`,'win');}};paint();
 },
 'guess-number'(ctx){
  const top=[5,9,15][ctx.level],secret=choose(range(top).map(i=>i+1));let low=1,high=top;
  ctx.show('خَمّن الرقم المستخبّي. بعد كل محاولة هنقول أكبر ولا أصغر.','',`<div class="guess-range" aria-live="polite"></div><div class="answers guess-grid" style="--cols:${top===15?5:3}">${range(top).map(i=>`<button class="answer" data-guess="${i+1}">${ar(i+1)}</button>`).join('')}</div>`);
  const bounds=ctx.area.querySelector('.guess-range'),buttons=[...ctx.area.querySelectorAll('[data-guess]')];
  function paint(){bounds.textContent=`من ${ar(low)} لحد ${ar(high)}`;buttons.forEach(b=>{const n=+b.dataset.guess;b.disabled=n<low||n>high;});}
  buttons.forEach((b,i)=>b.onclick=()=>{const n=i+1;if(n===secret){buttons.forEach(b=>b.disabled=true);ctx.win(`صح، الرقم كان ${ar(n)}!`);return;}
   if(n>secret){high=n-1;paint();ctx.note(`الرقم أصغر من ${ar(n)}.`);}else{low=n+1;paint();ctx.note(`الرقم أكبر من ${ar(n)}.`);}});paint();
 },
 bridges(ctx){
  const size=ctx.level+3,colors=['#f4c96b','#b59aee','#8edbb8'],names=['الأصفر','البنفسجي','الأخضر'],marks=['●','◆','▲'],ends=['○','◇','△'];const pathsByLevel=[[[0,1,2],[6,7,8]],[[0,1,5,9,13],[3,7,11,15]],[[0,1,2,7,12,17,22],[5,10,15,20,21],[4,9,14,19,24]]];
  const paths=pathsByLevel[ctx.level].map(path=>path.map(i=>ctx.round===0?i:ctx.round===1?Math.floor(i/size)*size+size-1-i%size:(size-1-Math.floor(i/size))*size+i%size));
  const homes=new Map();paths.forEach((p,c)=>{homes.set(p[0],{color:c,start:true});homes.set(p.at(-1),{color:c,start:false});});
  let trails=paths.map(p=>[p[0]]),selected=0;
  ctx.show('اختار لون، ووصّل بدايته لنهايته بخانات جنب بعض. كل خانة للون واحد.','',`<div class="bridge-board" dir="ltr" style="--cols:${size}">${range(size*size).map(i=>`<button data-bridge-tile="${i}"></button>`).join('')}</div><div class="bridge-controls">${paths.map((p,c)=>`<button class="pill soft" data-bridge-color="${c}">${names[c]}</button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-clear-bridges>امسح الطرق</button></div>`);
  const cells=[...ctx.area.querySelectorAll('[data-bridge-tile]')],pal=[...ctx.area.querySelectorAll('[data-bridge-color]')],reset=ctx.area.querySelector('[data-clear-bridges]');
  function owner(i){return trails.findIndex(p=>p.includes(i));}function neighbor(a,b){return Math.abs(a%size-b%size)+Math.abs(Math.floor(a/size)-Math.floor(b/size))===1;}
  function paint(){pal.forEach((b,c)=>b.setAttribute('aria-pressed',String(c===selected)));cells.forEach((b,i)=>{const h=homes.get(i),t=owner(i);b.style.setProperty('--paint',colors[h?.color??t]||'#f1e8f8');b.textContent=h?(h.start?marks[h.color]:ends[h.color]):t>=0?'·':'';b.setAttribute('aria-label',`خانة ${ar(i+1)}${h?`، ${h.start?'بداية':'نهاية'} ${names[h.color]}`:t>=0?`، طريق ${names[t]}`:''}`);});}
  pal.forEach((b,c)=>b.onclick=()=>{selected=c;paint();ctx.note(`كمّل الطريق ${names[c]}.`);});
  cells.forEach((b,i)=>b.onclick=()=>{const trail=trails[selected],home=homes.get(i);if(trail.includes(i)){trail.splice(trail.indexOf(i)+1);paint();return;}
   if(trail.at(-1)===paths[selected].at(-1)||(!neighbor(trail.at(-1),i))||(home&&home.color!==selected)||owner(i)!==-1){ctx.nudge('اختار خانة جنب آخر خانة في طريقك، وما تقطعش طريق تاني.');return;}
   trail.push(i);paint();if(trails.every((p,c)=>p.at(-1)===paths[c].at(-1))){[...cells,...pal,reset].forEach(x=>x.disabled=true);ctx.win('كل الألوان عدّت!');}else if(home&&!home.start)ctx.note('وصلت! دلوقتي اختار لون تاني.','win');else ctx.note('');});
  reset.onclick=()=>{trails=paths.map(p=>[p[0]]);selected=0;paint();ctx.note('');};paint();
 }
});


;

'use strict';
GAMES.push(
 {id:'set-clock',title:'ظبّط الساعة',icon:'🕒',category:'count',tone:5,desc:'حرّك العقارب لحد ما الساعة تبقى مظبوطة'},
 {id:'push-crate',title:'الصندوق والنجمة',icon:'📦',category:'moves',tone:3,desc:'حرّك العامل وادفع الصندوق لحدّ النجمة'},
 {id:'water-jugs',title:'المية بالمقاس',icon:'💧',category:'think',tone:2,desc:'املأ وانقل الميّه لحد ما توصل للمقدار المطلوب'},
 {id:'sticker-stack',title:'الاستيكر اللي فوق',icon:'💜',category:'look',tone:1,desc:'شيل الاستيكرز بالترتيب من فوق لتحت'},
 {id:'tilt-marble',title:'بلّية في المتاهة',icon:'🟣',category:'moves',tone:4,desc:'ميّل اللوحة. البلّية ما بتقفش غير جنب الحيطة'},
 {id:'fit-mosaic',title:'ركّب الموزاييك',icon:'🎨',category:'think',tone:0,desc:'لفّ القطع وحطّها لحد ما تملأ الرسمة'}
);
const B7_DIRS=[[0,-1,'↑','فوق'],[-1,0,'←','شمال'],[1,0,'→','يمين'],[0,1,'↓','تحت']];
const b7Arrows=()=>`<div class="b7-arrows" dir="ltr">${B7_DIRS.map(([x,y,icon,label],i)=>`<button class="pill soft" data-b7-dir="${i}" aria-label="${label}">${icon}</button>`).join('')}</div>`;
function b7Bind(scope,press){const bs=[...scope.querySelectorAll('[data-b7-dir]')];bs.forEach((b,i)=>b.onclick=()=>press(i));return bs;}
function b7Reset(label='ارجع للبداية'){return `<div class="batch-controls"><button class="pill soft" data-b7-reset>${label}</button></div>`;}
function b7ClockHand(angle,len,attr,color){return `<line ${attr} x1="90" y1="90" x2="90" y2="${90-len}" transform="rotate(${angle} 90 90)" stroke="${color}" stroke-width="${color==='#54387b'?7:4}" stroke-linecap="round"/>`;}
const B7_CRATES=[
 ['#####','#@$.#','#   #','#####'],
 ['######','#  @ #','# $  #','#   .#','#    #','######'],
 ['#######','#@    #','# $$  #','# # . #','#  .  #','#     #','#######']
];
const B7_MARBLES=[
 ['#####','#@  #','#   #','#  .#','#####'],
 ['######','##   #','#@   #','# #. #','# #  #','######'],
 ['#######','#   #@#','#     #','##   ##','#     #','#   . #','#######']
];
function b7Mirror(lines,round){return (round===2?[...lines].reverse():lines).map(line=>round===1?[...line].reverse().join(''):line);}
const B7_MOSAICS=[
 ['AAB','ABB'],
 ['AAC','ABC','BBC'],
 ['AAAC','BA.C','BBCC','DBDD']
];
function b7Normalize(coords){const minX=Math.min(...coords.map(p=>p[0])),minY=Math.min(...coords.map(p=>p[1]));return coords.map(([x,y])=>[x-minX,y-minY]);}
Object.assign(ENGINES,{
 'set-clock'(ctx){
  const goalHour=[3,8,11][ctx.round]+(ctx.level===1?1:0),goalMinute=ctx.level===0?0:ctx.level===1?6:[1,5,9][ctx.round];let h=0,m=0;
  const face=`<svg class="b7-clock" viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="84" fill="#fff8eb" stroke="#dbc6f2" stroke-width="4"/>${range(12).map(i=>{const a=i*Math.PI/6;return `<text x="${90+66*Math.sin(a)}" y="${90-66*Math.cos(a)+5}" text-anchor="middle" fill="#604581" font-size="16" font-weight="700">${ar(i||12)}</text>`;}).join('')}${b7ClockHand(0,36,'data-hour-hand','#54387b')}${b7ClockHand(0,53,'data-minute-hand','#ad4477')}<circle cx="90" cy="90" r="5" fill="#422b57"/></svg>`;
  ctx.show(`خلّي الساعة تبقى <b dir="ltr">${ar(goalHour===12?12:goalHour)}:${ar(goalMinute*5).padStart(2,'٠')}</b>.`,face,`<div class="b7-clock-controls"><button class="pill soft" data-hour-step>قدّم الساعات</button>${ctx.level?'<button class="pill soft" data-minute-step>قدّم الدقايق</button>':''}<button class="pill" data-test-clock>اختبر الساعة</button><output data-current-clock></output></div>`);
  const q=s=>ctx.area.querySelector(s),clock=ctx.area.closest('.board').querySelector('.b7-clock');
  function paint(){clock.querySelector('[data-hour-hand]').setAttribute('transform',`rotate(${h*30+m*2.5} 90 90)`);clock.querySelector('[data-minute-hand]').setAttribute('transform',`rotate(${m*30} 90 90)`);q('output').textContent=`دلوقتي ${ar(h||12)}:${ar(m*5).padStart(2,'٠')}`;}
  q('[data-hour-step]').onclick=()=>{h=(h+1)%12;paint();};if(ctx.level)q('[data-minute-step]').onclick=()=>{m=(m+1)%12;paint();};
  q('[data-test-clock]').onclick=()=>{if(h===goalHour%12&&m===goalMinute){ctx.area.querySelectorAll('button').forEach(b=>b.disabled=true);ctx.win('العقارب في المكان الصح!');}else ctx.nudge(h!==goalHour%12?'بُصّ على عقرب الساعات القصير.':'بُصّ على عقرب الدقايق الطويل.');};paint();
 },
 'push-crate'(ctx){
  const layout=b7Mirror(B7_CRATES[ctx.level],ctx.round),w=layout[0].length,raw=layout.join(''),walls=new Set(range(raw.length).filter(i=>raw[i]==='#')),goals=new Set(range(raw.length).filter(i=>raw[i]==='.'));
  const start=raw.indexOf('@'),initial=range(raw.length).filter(i=>raw[i]==='$');let at=start,crates=new Set(initial);
  ctx.show('حرّك العامل بالأسهم. تقدر تزق صندوق واحد. وصّل كل صندوق لنجمة.','',`<div class="b7-board" dir="ltr" style="--cols:${w}"></div>${b7Arrows()}${b7Reset()}`);
  const grid=ctx.area.querySelector('.b7-board'),reset=ctx.area.querySelector('[data-b7-reset]');
  function paint(){grid.innerHTML=range(raw.length).map(i=>{const z=walls.has(i)?'wall':i===at?'worker':crates.has(i)?(goals.has(i)?'matched':'crate'):goals.has(i)?'goal':'clear';const name={wall:'حيطة',worker:'العامل',matched:'صندوق فوق النجمة',crate:'صندوق',goal:'نجمة',clear:'خانة فاضية'}[z];return `<span class="${z}" data-cell="${i}" role="img" aria-label="${name}">${z==='worker'?'☺':z==='matched'?'▣':z==='crate'?'▤':z==='goal'?'★':''}</span>`;}).join('');}
  const controls=b7Bind(ctx.area,i=>{const [x,y]=B7_DIRS[i],d=x+w*y,next=at+d;if(walls.has(next)){ctx.nudge('في حيطة في الاتجاه ده.');return;}if(crates.has(next)){const beyond=next+d;if(crates.has(beyond)||walls.has(beyond)){ctx.nudge('الصندوق محتاج مكان فاضي قدّامه.');return;}crates.delete(next);crates.add(beyond);}at=next;paint();ctx.note('');if([...goals].every(z=>crates.has(z))){[...controls,reset].forEach(b=>b.disabled=true);ctx.win('كل صندوق وصل لنجمته!');}});
  reset.onclick=()=>{at=start;crates=new Set(initial);paint();ctx.note('');};paint();
 },
 'water-jugs'(ctx){
  const caps=[[2,3],[3,5],[4,7]][ctx.level],desired=[[1,2,1],[2,4,1],[3,5,2]][ctx.level][ctx.round];let water=[0,0];
  ctx.show(`خلّي في كوب واحد بالظبط ${ar(desired)} من علامات الميّه. الأعداد على كل كوب بتبيّن مقدار الميّه.`,`<span class="number">${ar(desired)}</span>`,
  `<div class="b7-water">${caps.map((c,i)=>`<section><strong>${i?'الكوب الكبير':'الكوب الصغير'}</strong><div class="b7-jug" data-jug="${i}" style="--units:${c}"></div><output data-water-count="${i}"></output><button class="pill soft" data-fill-jug="${i}">املأه</button><button class="pill soft" data-empty-jug="${i}">فضّيه</button><button class="pill soft" data-pour-jug="${i}">صُبّ في التاني</button></section>`).join('')}</div><div class="batch-controls"><button class="pill" data-check-water>اختبر المقدار</button></div>`);
  function paint(){caps.forEach((c,i)=>{const jug=ctx.area.querySelector(`[data-jug="${i}"]`);jug.innerHTML=range(c).reverse().map(x=>`<span class="${x<water[i]?'full':''}">${ar(x+1)}</span>`).join('');jug.dataset.amount=water[i];ctx.area.querySelector(`[data-water-count="${i}"]`).textContent=`${ar(water[i])} من ${ar(c)}`;});}
  function buttons(key,fn){ctx.area.querySelectorAll(`[data-${key}-jug]`).forEach((b,i)=>b.onclick=()=>{fn(i);paint();ctx.note('');});}
  buttons('fill',i=>water[i]=caps[i]);buttons('empty',i=>water[i]=0);buttons('pour',i=>{const j=1-i,amount=Math.min(water[i],caps[j]-water[j]);water[i]-=amount;water[j]+=amount;});
  ctx.area.querySelector('[data-check-water]').onclick=()=>{if(water.includes(desired)){ctx.area.querySelectorAll('button').forEach(b=>b.disabled=true);ctx.win('الميّه بقت بالمقاس!');}else ctx.nudge('لسه المقدار مختلف. جرّب تصبّ من كوب للتاني.');};paint();
 },
 'sticker-stack'(ctx){
  const layouts=[[[27,25],[53,31],[43,56]],[[24,23],[62,23],[43,42],[22,60],[61,60]],[[22,22],[53,22],[70,43],[50,65],[22,63],[36,41],[58,42]]];
  const coords=layouts[ctx.level].map(([x,y])=>[ctx.round===1?100-x:x,ctx.round===2?83-y:y]);
  const faces=shuffled(shapes).slice(0,coords.length),left=new Set(range(coords.length)),diam=ctx.level===0?37:34;
  const overlap=(i,j)=>Math.abs(coords[i][0]-coords[j][0])<diam-3&&Math.abs(coords[i][1]-coords[j][1])<diam-3;
  ctx.show('شيل أي استيكر مفيش حاجة مغطّية طرفه. خلّي اللوحة فاضية.','',`<div class="b7-stickers" dir="ltr">${coords.map(([x,y],i)=>`<button style="--x:${x}%;--y:${y}%;--diam:${diam}%;--color:${faces[i][2]}" aria-label="استيكر ${faces[i][0]}" data-sticker="${i}">${glyph(faces[i],'#fff8ed')}</button>`).join('')}</div>`);
  const bs=[...ctx.area.querySelectorAll('[data-sticker]')];bs.forEach((b,i)=>b.onclick=()=>{if([...left].some(j=>j>i&&overlap(i,j))){ctx.nudge('في استيكر تاني فوق طرفه. ابدأ باللي فوق.');return;}left.delete(i);b.hidden=true;const again=bs.findLast((x,j)=>left.has(j));if(left.size){ctx.note(`فاضل ${ar(left.size)}.`);again?.focus({preventScroll:true});}else ctx.win('شِلت الاستيكرز كلها!');});
 },
 'tilt-marble'(ctx){
  const layout=b7Mirror(B7_MARBLES[ctx.level],ctx.round),w=layout[0].length,raw=layout.join(''),walls=new Set(range(raw.length).filter(i=>raw[i]==='#')),end=raw.indexOf('.'),start=raw.indexOf('@');let at=start;
  ctx.show('ميّل اللوحة بالأسهم. البلّية بتفضل ماشية لحد الحيطة، أو تقع في فتحة النجمة.','',`<div class="b7-board b7-marble" dir="ltr" style="--cols:${w}"></div>${b7Arrows()}${b7Reset()}`);
  const grid=ctx.area.querySelector('.b7-board'),reset=ctx.area.querySelector('[data-b7-reset]');
  function paint(){grid.innerHTML=range(raw.length).map(i=>{const z=walls.has(i)?'wall':i===at?'marble':i===end?'goal':'clear';return `<span class="${z}" data-cell="${i}" role="img" aria-label="${{wall:'حيطة',marble:'بلّية',goal:'فتحة النجمة',clear:'خانة فاضية'}[z]}">${z==='marble'?'●':z==='goal'?'★':''}</span>`;}).join('');}
  const controls=b7Bind(ctx.area,i=>{const [x,y]=B7_DIRS[i],d=x+w*y;let steps=0;while(!walls.has(at+d)){at+=d;steps++;if(at===end)break;}paint();if(at===end){[...controls,reset].forEach(b=>b.disabled=true);ctx.win('البلّية وصلت للفتحة!');}else if(!steps)ctx.nudge('في حيطة جنب البلّية. جرّب اتجاه تاني.');else ctx.note(`البلّية مشيت ${ar(steps)} خانات.`);});
  reset.onclick=()=>{at=start;paint();ctx.note('');};paint();
 },
 'fit-mosaic'(ctx){
  const layout=b7Mirror(B7_MOSAICS[ctx.level],ctx.round),w=layout[0].length,raw=layout.join(''),letters=[...new Set(raw)].filter(k=>k!=='.').sort(),tones=['#ffd890','#cfc1ff','#9be0c6','#ffb5d0'],base=letters.map(k=>b7Normalize(range(raw.length).filter(i=>raw[i]===k).map(i=>[i%w,Math.floor(i/w)])));
  const turn=coords=>b7Normalize(coords.map(([x,y])=>[-y,x]));const orientations=letters.map((_,i)=>{let p=base[i];for(let j=0;j<(ctx.level+ctx.round+i)%4;j++)p=turn(p);return p;});
  let selected=0,placed=letters.map(()=>[]);
  ctx.show('اختار قطعة، ولفّها لو محتاج. اضغط على الخانة اللي تحطّ عندها ركن القطعة الشمال فوق.','',`<div class="b7-board b7-mosaic" dir="ltr" style="--cols:${w}">${range(raw.length).map(i=>`<button data-mosaic-tile="${i}" ${raw[i]==='.'?'disabled':''}></button>`).join('')}</div><div class="b7-pieces" dir="ltr">${letters.map((_,i)=>`<button data-piece="${i}" style="--paint:${tones[i]}"></button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-rotate-piece>لفّ القطعة</button></div>${b7Reset('امسح اللوحة')}`);
  const cells=[...ctx.area.querySelectorAll('[data-mosaic-tile]')],pieces=[...ctx.area.querySelectorAll('[data-piece]')],rotate=ctx.area.querySelector('[data-rotate-piece]'),reset=ctx.area.querySelector('[data-b7-reset]');
  function paint(){cells.forEach((b,i)=>{const owner=placed.findIndex(p=>p.includes(i));b.style.setProperty('--paint',tones[owner]||'');b.classList.toggle('painted',owner>=0);b.textContent=owner>=0?letters[owner]:raw[i]==='.'?'':'·';b.setAttribute('aria-label',`صف ${ar(Math.floor(i/w)+1)}، خانة ${ar(i%w+1)}${owner>=0?'، فيها قطعة':''}`);});pieces.forEach((b,i)=>{const p=orientations[i];b.setAttribute('aria-pressed',String(selected===i));b.setAttribute('aria-label',`القطعة ${ar(i+1)}${placed[i].length?'، على اللوحة':''}`);b.innerHTML=`<span class="b7-piece-shape">${p.map(([x,y])=>`<span style="grid-area:${y+1}/${x+1}"></span>`).join('')}</span><span class="b7-piece-name">${letters[i]} ${placed[i].length?'✓':''}</span>`;});}
  cells.forEach((b,i)=>b.onclick=()=>{const tx=i%w,ty=Math.floor(i/w),target=orientations[selected].map(([x,y])=>[x+tx,y+ty]);if(target.some(([x,y])=>x>=w||y>=layout.length||raw[y*w+x]==='.'||placed.some((p,j)=>j!==selected&&p.includes(y*w+x)))){ctx.nudge('القطعة مش راكبة هنا. لفّها أو جرّب خانة تانية.');return;}placed[selected]=target.map(([x,y])=>y*w+x);const pending=placed.findIndex(p=>!p.length);if(pending>=0){selected=pending;paint();ctx.note('حلو! اختار مكان للقطعة اللي بعدها.');}else{paint();ctx.area.querySelectorAll('button').forEach(x=>x.disabled=true);ctx.win('كمّلت رسمة الموزاييك!');}});
  pieces.forEach((b,i)=>b.onclick=()=>{selected=i;placed[i]=[];paint();ctx.note('');});rotate.onclick=()=>{placed[selected]=[];orientations[selected]=turn(orientations[selected]);paint();ctx.note('');};reset.onclick=()=>{placed=letters.map(()=>[]);selected=0;paint();ctx.note('');};paint();
 }
});


;

'use strict';
GAMES.push(
 {id:'pixel-clues',title:'الرسمة بالأرقام',icon:'🖼️',category:'count',tone:3,desc:'لوّن خانات بعدد المربعات اللي جنب الصفوف والأعمدة'},
 {id:'garden-zones',title:'ورد مش شبه جاره',icon:'🌷',category:'think',tone:1,desc:'ازرع الورد من غير وردتين شبه بعض جنب بعض'},
 {id:'last-star',title:'النجمة الأخيرة',icon:'🌟',category:'think',tone:5,desc:'خُد نجمة أو أكتر في دورك، وحاول تاخد آخر واحدة'},
 {id:'leaf-trail',title:'ممرّات ورقة الشجر',icon:'🍃',category:'moves',tone:2,desc:'امشِ على كل خط مرّة واحدة من غير ما تكرّر واحد'},
 {id:'little-fence',title:'سوّر الحديقة',icon:'🪴',category:'think',tone:2,desc:'اختار مكان الحديقة بحيث يلمّ كل الزرع ويسيب الصخر برّه'},
 {id:'hat-detective',title:'مين لابس القبّعة؟',icon:'🎩',category:'look',tone:4,desc:'اقرأ المواصفات واستبعد اللي مش مناسب'},
 {id:'make-equation',title:'ركّب مسألة',icon:'🔢',category:'count',tone:0,desc:'استعمل كروت الأرقام والعلامات عشان تعمل نفس الناتج'},
 {id:'lighthouse-row',title:'منارات على الشطّ',icon:'💡',category:'think',tone:5,desc:'اختار مكان لكل منارة من غير منارتين على نفس الخط'}
);
const B8_PIXELS=[['.x.','xxx','x..'],['.xx.','xxxx','..x.','.xx.'],['.xxx.','xx..x','xx..x','.xxx.','..x..']];
function b8CellBoard(n,attr,inner){return `<div class="b8-board" style="--cols:${n}" dir="ltr">${range(n*n).map(i=>`<button ${attr}="${i}" aria-label="صف ${ar(Math.floor(i/n)+1)}، خانة ${ar(i%n+1)}">${inner?inner(i):''}</button>`).join('')}</div>`;}
function b8Pos(n,i){return [i%n,Math.floor(i/n)];}
function b8Button(ctx,s,fn){const b=ctx.area.querySelector(s);b.onclick=fn;return b;}
function b8All(ctx,s){return [...ctx.area.querySelectorAll(s)];}
function b8End(ctx,msg){b8All(ctx,'button').forEach(b=>b.disabled=true);ctx.win(msg);}
const B8_FLOWERS=['✿','✦','●','◆'];
const B8_COLORS=['#f7c0c5','#ffe0a0','#aee2ed','#cbbbfb'];
const B8_TRAILS=[
 {xs:[[17,74],[50,16],[83,74]],edges:[[0,1],[1,2],[2,0]],start:0},
 {xs:[[14,50],[35,18],[65,18],[86,50],[65,83],[35,83]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,4]],start:1},
 {xs:[[15,48],[34,17],[66,17],[85,48],[66,81],[34,81],[50,48]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[6,3],[5,6],[6,2],[0,2]],start:3}
];
const B8_FENCE=[
 {plants:[0,1],rocks:[3,6],width:2,height:1},
 {plants:[1,6,10],rocks:[0,7,12],width:2,height:3},
 {plants:[6,13,18,11],rocks:[0,4,9,15,24],width:3,height:3}
];
const B8_LAMPS=[[0,4,1,3],[0,2,4,1,3],[1,3,5,0,2,4]];
Object.assign(ENGINES,{
 'pixel-clues'(ctx){
  const target=b7Mirror(B8_PIXELS[ctx.level],ctx.round),n=target.length;const active=new Set();
  function clues(s){return s.split('.').filter(Boolean).map(x=>ar(x.length)).join(' · ')||'٠';}
  const rows=target.map(clues),columns=range(n).map(c=>clues(target.map(r=>r[c]).join('')));
  const clueDigits=(label,side)=>`<span class="b8-pixel-clue ${side}">${label.split(' · ').map(x=>`<bdi dir="ltr">${x}</bdi>`).join('')}</span>`;
  ctx.show('اقرأ الصف من الشمال، والعمود من فوق. كل رقم مجموعة مربعات، وبين المجموعات خانة فاضية.','',`<div class="b8-pixels" dir="ltr" style="--cols:${n}"><i></i>${columns.map(x=>clueDigits(x,'col')).join('')}${rows.map((x,y)=>`${clueDigits(x,'row')}${range(n).map(c=>`<button data-pixel="${y*n+c}" aria-pressed="false" aria-label="صف ${ar(y+1)} خانة ${ar(c+1)}"></button>`).join('')}`).join('')}</div><div class="batch-controls"><button data-pixel-check class="pill">اختبر الرسمة</button></div>${b7Reset('امسح الرسمة')}`);
  const cells=b8All(ctx,'[data-pixel]');function paint(){cells.forEach((b,i)=>b.setAttribute('aria-pressed',String(active.has(i))));}
  cells.forEach((b,i)=>b.onclick=()=>{if(active.has(i))active.delete(i);else active.add(i);paint();});
  b8Button(ctx,'[data-b7-reset]',()=>{active.clear();paint();ctx.note('');});
  b8Button(ctx,'[data-pixel-check]',()=>{const actual=range(n).map(y=>range(n).map(c=>active.has(y*n+c)?'x':'.').join(''));if(actual.map(clues).join('|')===rows.join('|')&&range(n).map(c=>clues(actual.map(r=>r[c]).join(''))).join('|')===columns.join('|'))b8End(ctx,'الأرقام كلها ظبَطت!');else ctx.nudge('عدّ كل مجموعة مربعات في الصفوف والأعمدة.');});
 },
 'garden-zones'(ctx){
  const n=ctx.level+3,nColors=ctx.level?4:3,cycle=ctx.round+1;
  const correct=range(n*n).map(i=>(i%n+Math.floor(i/n)+cycle)%nColors);
  const pre=correct.map((x,i)=>((i*2+Math.floor(i/n)+ctx.round)%(ctx.level===0?3:ctx.level===1?4:5)===0?x:-1));
  let placed=[...pre],pick=0;
  ctx.show('اختار وردة وازرعها. الوردتين اللي ليهم ضلع مشترك لازم يبقوا شكلين مختلفين.','',`${b8CellBoard(n,'data-flower-cell')}<div class="b8-select" dir="ltr">${range(nColors).map(i=>`<button data-flower="${i}" style="--paint:${B8_COLORS[i]}" aria-label="الوردة ${ar(i+1)}">${B8_FLOWERS[i]}</button>`).join('')}</div>${b7Reset()}`);
  const cells=b8All(ctx,'[data-flower-cell]'),palette=b8All(ctx,'[data-flower]');const neighbors=i=>[i>=n?i-n:-1,i%n?i-1:-1,i%n<n-1?i+1:-1,i<n*(n-1)?i+n:-1].filter(j=>j>=0);
  function paint(){cells.forEach((b,i)=>{const x=placed[i];b.innerText=x>=0?B8_FLOWERS[x]:'·';b.style.setProperty('--paint',B8_COLORS[x]||'');b.disabled=pre[i]>=0;b.classList.toggle('fixed',b.disabled);});palette.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===pick)));}
  palette.forEach((b,i)=>b.onclick=()=>{pick=i;paint();});cells.forEach((b,i)=>b.onclick=()=>{if(neighbors(i).some(x=>placed[x]===pick)){ctx.nudge('في وردة زيها في خانة جنبها. جرّب وردة تانية.');return;}placed[i]=placed[i]===pick?-1:pick;paint();ctx.note('');if(!placed.includes(-1))b8End(ctx,'الحديقة كلها اتمَلَت بأشكال مختلفة!');});b8Button(ctx,'[data-b7-reset]',()=>{placed=[...pre];paint();ctx.note('');});paint();
 },
 'last-star'(ctx){
  const limit=ctx.level===2?3:2,total=[[4,5,7],[7,8,10],[9,10,11]][ctx.level][ctx.round];let count=total;
  ctx.show(`آخر واحد ياخد نجمة يكسب. في كل دور خد من ${ar(1)} لحد ${ar(limit)} نجوم.`, '',`<div class="b8-stars"></div><div class="batch-controls">${range(limit).map(i=>`<button class="pill soft" data-take="${i+1}">خُد ${ar(i+1)}</button>`).join('')}</div>${b7Reset('العب الجولة من الأول')}`);
  const pool=ctx.area.querySelector('.b8-stars'),btns=b8All(ctx,'[data-take]');
  function paint(){pool.innerHTML=range(count).map(()=>`<span aria-hidden="true">${pic('🌟')}</span>`).join('')+`<output>فاضل ${ar(count)} نجوم</output>`;btns.forEach((b,i)=>b.disabled=i>=count);}
  btns.forEach((b,i)=>b.onclick=()=>{count-=i+1;paint();if(!count){b8End(ctx,'أخدت آخر نجمة!');return;}const optimal=count%(limit+1),bot=ctx.level===0?1:optimal||1;count-=Math.min(count,bot);paint();if(!count){btns.forEach(a=>a.disabled=true);ctx.nudge(`صاحب النجوم أخد ${ar(bot)} وكسب الجولة. ممكن تبدأ من الأول.`);}else ctx.note(`صاحب النجوم أخد ${ar(bot)}. دورك!`);});b8Button(ctx,'[data-b7-reset]',()=>{count=total;paint();ctx.note('');});paint();
 },
 'leaf-trail'(ctx){
  const map=B8_TRAILS[ctx.level],xs=map.xs.map(([x,y])=>[ctx.round===1?100-x:x,ctx.round===2?100-y:y]),edges=map.edges;let at=map.start,used=new Set();
  ctx.show('ابدأ من النقطة الملوّنة. اضغط نقطة جنبها وامشِ على كل خط مرّة واحدة.','',`<div class="b8-graph" dir="ltr"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${edges.map(([a,b],i)=>`<line data-leaf-edge="${i}" x1="${xs[a][0]}" y1="${xs[a][1]}" x2="${xs[b][0]}" y2="${xs[b][1]}"/>`).join('')}</svg>${xs.map(([x,y],i)=>`<button data-leaf-dot="${i}" style="--x:${x}%;--y:${y}%" aria-label="نقطة ${ar(i+1)}">${ar(i+1)}</button>`).join('')}</div>${b7Reset()}`);
  const dots=b8All(ctx,'[data-leaf-dot]'),paths=b8All(ctx,'[data-leaf-edge]');
  const way=(a,b)=>edges.findIndex(([x,y])=>a===x&&b===y||a===y&&b===x);
  function paint(){paths.forEach((p,i)=>p.classList.toggle('used',used.has(i)));dots.forEach((b,i)=>b.setAttribute('aria-pressed',String(at===i)));}
  dots.forEach((b,i)=>b.onclick=()=>{const p=way(at,i);if(p<0||used.has(p)){ctx.nudge('اختار نقطة على خط لسه ما مشيتش عليه.');return;}used.add(p);at=i;paint();if(used.size===edges.length)b8End(ctx,'عدّيت على كل الخطوط مرّة واحدة!');else if(!edges.some(([a,b],j)=>(a===at||b===at)&&!used.has(j)))ctx.nudge('مفيش خط جديد من هنا. ارجع للبداية وجرّب طريق تاني.');else ctx.note(`فاضل ${ar(edges.length-used.size)} خطوط.`);});b8Button(ctx,'[data-b7-reset]',()=>{at=map.start;used.clear();paint();ctx.note('');});paint();
 },
 'little-fence'(ctx){
  const n=ctx.level+3,model=B8_FENCE[ctx.level],flip=i=>{const [x,y]=b8Pos(n,i);return ctx.round===1?y*n+n-x-1:ctx.round===2?(n-y-1)*n+x:i;},plants=model.plants.map(flip),rocks=model.rocks.map(flip);let start=null,end=null;
  const icon=i=>plants.includes(i)?'✿':rocks.includes(i)?'◆':'·';
  ctx.show(`اختار ركنين متقابلين لسور عرضه ${ar(model.width)} وطوله ${ar(model.height)}. الزرع كله جوّه، والصخر كله برّه.`, '',`${b8CellBoard(n,'data-fence',icon)}${b7Reset('امسح السور')}`);
  const cells=b8All(ctx,'[data-fence]');cells.forEach((b,i)=>{if(plants.includes(i))b.classList.add('flower');if(rocks.includes(i))b.classList.add('rock');});
  function paint(){cells.forEach((b,i)=>{b.classList.toggle('selected',i===start);b.classList.remove('in-fence');});if(end===null)return [];
   const [a,b]=b8Pos(n,start),[c,d]=b8Pos(n,end),lo=Math.min(a,c),hi=Math.max(a,c),top=Math.min(b,d),bottom=Math.max(b,d);const subset=range(n*n).filter(i=>{const [x,y]=b8Pos(n,i);return x>=lo&&x<=hi&&y>=top&&y<=bottom;});subset.forEach(i=>cells[i].classList.add('in-fence'));return [subset,hi-lo+1,bottom-top+1];}
  cells.forEach((b,i)=>b.onclick=()=>{if(start===null||end!==null){start=i;end=null;paint();ctx.note('اختار دلوقتي الركن التاني.');return;}end=i;const [subset,w,h]=paint();if(w!==model.width||h!==model.height)ctx.nudge(`خلي السور بعرض ${ar(model.width)} وطول ${ar(model.height)}.`);else if(!plants.every(x=>subset.includes(x))||rocks.some(x=>subset.includes(x)))ctx.nudge('لازم الزرع يبقى جوّه والصخر يبقى برّه.');else b8End(ctx,'الزرع كله اتجمع جوّه السور!');});b8Button(ctx,'[data-b7-reset]',()=>{start=end=null;paint();ctx.note('');});
 },
 'hat-detective'(ctx){
  const animals=[['🐱','قطّة'],['🐰','أرنب'],['🐸','ضفدعة'],['🦊','ثعلب'],['🐵','قرد'],['🐧','بطريق'],['🐥','كتكوت'],['🐢','سلحفاة']];
  const hats=['دايرة','معيّن','مثلّث'],badge=['من غير نقطة','عليها نقطة'],band=['شريطة واحدة','شريطتين'];
  const labels=(i,x)=>(i===0?hats:i===1?badge:band)[x];const target=[(ctx.round+ctx.level)%3,ctx.round%2,ctx.level%2],factor=ctx.level+1;
  const distractors=range((1<<factor)-1).map(i=>target.map((v,j)=>((i+1)&(1<<j))?(v+1)%(j?2:3):v));
  const extras=shuffled([...distractors,target.map((v,j)=>j?v:(v+2)%3)]).slice(0,7);
  const options=shuffled([target,...extras]);
  const correct=options.indexOf(target);const symbols=['●','◆','▲'];
  quiz(ctx,'اختار الحيوان اللي لابس القبّعة بالمواصفات دي.',`<span class="b8-clue-tags">${target.slice(0,factor).map((x,j)=>`<span>${labels(j,x)}</span>`).join('')}</span>`,options.map(([s,p,b],i)=>({label:`${animals[i][1]}: ${hats[s]}، ${badge[p]}، ${band[b]}`,html:`<span class="b8-suspect"><span class="b8-hat"><span>${symbols[s]}${p?'•':''}</span><span>${b?'═':'─'}</span></span>${pic(animals[i][0])}</span>`})),correct);
 },
 'make-equation'(ctx){
  const data=[[[2,3,1],[1,4,2],[3,3,1]],[[6,3,2],[7,5,1],[8,4,3]],[[4,2,3,1],[5,3,2,4],[7,4,2,5]]][ctx.level][ctx.round],goal=ctx.level===0?data[0]+data[1]:ctx.level===1?data[0]-data[1]:data[0]+data[1]-data[2];
  const cards=shuffled(data.map((n,i)=>[i,n])),want=ctx.level===2?3:2;let shown=[],ops=[];
  ctx.show(`استخدم ${ar(want)} كروت رقم واعمل مسألة ناتجها ${ar(goal)}.`, `<span class="number">${ar(goal)}</span>`, `<div class="b8-equation" dir="ltr"></div><div class="b8-select" dir="ltr">${cards.map(([i,n])=>`<button data-eq-num="${i}">${ar(n)}</button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-eq-op="+">+</button>${ctx.level?'<button class="pill soft" data-eq-op="−">−</button>':''}<button class="pill" data-test-eq>اختبر المسألة</button></div>${b7Reset('امسح المسألة')}`);
  const out=ctx.area.querySelector('.b8-equation'),nums=b8All(ctx,'[data-eq-num]'),signs=b8All(ctx,'[data-eq-op]');
  function paint(){out.textContent=[...Array(want)].map((_,i)=>(shown[i]===undefined?'□':ar(data[shown[i]]))+(i<want-1?' '+(ops[i]||'?')+' ':'')).join('');nums.forEach(b=>b.disabled=shown.length>ops.length||shown.length>=want||shown.includes(+b.dataset.eqNum));signs.forEach(b=>b.disabled=shown.length!==ops.length+1||shown.length>=want);}
  nums.forEach(b=>b.onclick=()=>{shown.push(+b.dataset.eqNum);paint();});signs.forEach(b=>b.onclick=()=>{ops.push(b.dataset.eqOp);paint();});b8Button(ctx,'[data-b7-reset]',()=>{shown=[];ops=[];paint();ctx.note('');});b8Button(ctx,'[data-test-eq]',()=>{if(shown.length!==want){ctx.nudge('كمّل الخانات الأول.');return;}const sum=shown.slice(1).reduce((x,id,i)=>x+(ops[i]==='+'?1:-1)*data[id],data[shown[0]]);if(sum===goal)b8End(ctx,`وصلت للناتج ${ar(goal)}!`);else ctx.nudge(`الناتج طلع ${ar(sum)}. امسح المسألة وجرّب تاني.`);});paint();
 },
 'lighthouse-row'(ctx){
  const n=ctx.level+4,base=ctx.level===0?[1,3,0,2]:B8_LAMPS[ctx.level],correct=(ctx.round===2?[...base].reverse():base).map(x=>ctx.round===1?n-x-1:x),fixed=new Set(ctx.level===0?[0,2]:ctx.level===1?[1,3]:[0]);let placed=[];
  const start=()=>range(n).map(y=>fixed.has(y)?correct[y]:-1);placed=start();
  ctx.show('حطّ منارة واحدة في كل صف. منارتين ما ينفعوش يبقوا في نفس العمود أو على خط مايل واحد.','',`${b8CellBoard(n,'data-lamp')}${b7Reset()}`);
  const cells=b8All(ctx,'[data-lamp]');function paint(){cells.forEach((b,i)=>{const [x,y]=b8Pos(n,i);b.textContent=placed[y]===x?'✦':'·';b.classList.toggle('lamp-on',placed[y]===x);b.disabled=fixed.has(y);b.classList.toggle('fixed',b.disabled);});}
  cells.forEach((b,i)=>b.onclick=()=>{const [x,y]=b8Pos(n,i);if(placed[y]===x){placed[y]=-1;paint();return;}if(placed.some((c,r)=>r!==y&&c>=0&&(c===x||Math.abs(c-x)===Math.abs(r-y)))){ctx.nudge('مكانها على نفس الخط مع منارة تانية.');return;}placed[y]=x;paint();ctx.note('');if(!placed.includes(-1))b8End(ctx,'كل المنارات في أماكنها!');});b8Button(ctx,'[data-b7-reset]',()=>{placed=start();paint();ctx.note('');});paint();
 }
});


;

'use strict';
GAMES.push(
 {id:'color-layers',title:'ورقتين فوق بعض',icon:'🟪',category:'look',tone:4,desc:'اختار ورقتين يطلعوا نفس الرسمة لما تحطهم فوق بعض'},
 {id:'day-plan',title:'مواعيد يومنا',icon:'📅',category:'think',tone:3,desc:'اقرأ التلميحات ورتّب أحداث اليوم من بدري لمتأخر'},
 {id:'color-wave',title:'موجة الألوان',icon:'🌊',category:'think',tone:2,desc:'خلّي الموجة تلوّن كل اللوحة بعدد قليل من الخطوات'},
 {id:'block-views',title:'مكعبات من ناحيتين',icon:'🧊',category:'count',tone:5,desc:'عدّل ارتفاع الأبراج عشان تعمل نفس المنظر من قدّام ومن الجنب'},
 {id:'turn-discs',title:'لفّ الدواير',icon:'🎡',category:'think',tone:1,desc:'لفّ كل مجموعة دواير عشان الأشكال تيجي قدّام الأسهم'},
 {id:'two-hoops',title:'مكان بين طوقين',icon:'⭕',category:'look',tone:0,desc:'حطّ كل شكل في الطوق الصح، أو في النص لو ينفع للتنين'},
 {id:'rail-switches',title:'محوّل سكة القطر',icon:'🚂',category:'moves',tone:3,desc:'غيّر اتجاه السكك عشان القطر يوصل للمحطة المطلوبة'},
 {id:'rest-beats',title:'دقّة وسكتة',icon:'🥁',category:'moves',tone:4,desc:'امشِ بالإيقاع نقطة نقطة. دقّة عند النغمة وسكتة عند الفراغ'}
);
const B9_TONES=['#f5c2da','#bfe9de','#ffe6a5','#c9bbf5'];
const B9_LAYER_DECK=[[1,3,7,9],[2,4,6,9],[0,2,7,9],[2,4,5,8]];
const B9_DAY=[['🌅','الفطار'],['📚','القراية'],['🎨','التلوين'],['🧸','اللعب'],['🌙','الحدوتة']];
const B9_BLOCKS=[[[1,0],[0,2]],[[2,0,1],[1,2,0],[0,1,1]],[[3,1,0],[0,2,3],[2,0,1]]];
function b9ColorNeighbors(n,i){const x=i%n;return [i>=n?i-n:-1,x?i-1:-1,x<n-1?i+1:-1,i<n*(n-1)?i+n:-1].filter(j=>j>=0);}
function b9Flood(tiles,n,color){const out=[...tiles],queue=[0],old=out[0];out[0]=color;if(old!==color)for(const i of queue)for(const j of b9ColorNeighbors(n,i))if(out[j]===old){out[j]=color;queue.push(j);}return out;}
function b9Wave(l,r){const n=l+3,palette=l===0?3:4;return range(n*n).map(i=>{const [x,y]=b8Pos(n,i);return (x+y+x*y+(x%2)*r+r) % palette;});}
const B9_BEATS=[['1.1','11.','1..1'],['1.2.1','12.21','2..12'],['1.2.12','21.12.','1.2..21']];
Object.assign(ENGINES,{
 'color-layers'(ctx){
  const count=ctx.level+2,mods=B9_LAYER_DECK.map(xs=>xs.map(i=>(i+ctx.round*2)%16)),a=mods.slice(0,count),b=[...mods].reverse().slice(0,count).map(xs=>xs.map(i=>(i+3+ctx.level)%16));
  const pickA=(ctx.round+ctx.level)%count,pickB=(ctx.round+1)%count;
  const normalized=(x,y)=>range(16).map(i=>(x.includes(i)?1:0)+(y.includes(i)?2:0));
  const goal=normalized(a[pickA],b[pickB]);let pa=null,pb=null;
  const mini=(label,arr)=>`<span class="b9-mini" role="img" aria-label="${label}" dir="ltr">${arr.map(i=>`<span class="layer-${i}"></span>`).join('')}</span>`;
  ctx.show('اختار ورقة وردي وورقة تركواز. المربعات اللي فوق بعض لونها بنفسجي. خلّي الرسمة زي المثال.',mini('الرسمة المطلوبة',goal),`<div class="b9-paper">${[a,b].map((deck,j)=>`<div dir="ltr">${deck.map((set,i)=>`<button data-paper="${j}-${i}" aria-label="ورقة ${j?'تركواز':'وردي'} ${ar(i+1)}">${mini('',range(16).map(x=>set.includes(x)?j+1:0))}</button>`).join('')}</div>`).join('')}</div><div class="b9-layer-preview" aria-live="polite"></div>`);
  const keys=b8All(ctx,'[data-paper]'),preview=ctx.area.querySelector('.b9-layer-preview');
  function paint(){keys.forEach(z=>z.setAttribute('aria-pressed',String(z.dataset.paper===`0-${pa}`||z.dataset.paper===`1-${pb}`)));preview.innerHTML=mini('نتيجة الورقتين',normalized(a[pa]||[],b[pb]||[]));}
  keys.forEach(z=>z.onclick=()=>{const [j,i]=z.dataset.paper.split('-').map(Number);if(j)pb=i;else pa=i;paint();if(pa===null||pb===null)return;if(normalized(a[pa],b[pb]).join()===goal.join())b8End(ctx,'الورقتين عملوا نفس الرسمة!');else ctx.nudge('بُصّ على المربعات اللي اختلفت، وبدّل ورقة.');});paint();
 },
 'day-plan'(ctx){
  const n=ctx.level+3,order=range(n).map(i=>(i+ctx.round)%n),display=shuffled(range(n));let inserted=[],active=null;
  const hint=ctx.level===0?[`${B9_DAY[order[0]][1]} في الأول.`,`${B9_DAY[order[1]][1]} قبل ${B9_DAY[order[2]][1]}.`]:ctx.level===1?[`${B9_DAY[order[3]][1]} في الآخر.`,`${B9_DAY[order[1]][1]} بعد ${B9_DAY[order[0]][1]} على طول.`,`${B9_DAY[order[2]][1]} بعد ${B9_DAY[order[1]][1]}.`]:[`${B9_DAY[order[1]][1]} بعد ${B9_DAY[order[0]][1]} على طول.`,`${B9_DAY[order[3]][1]} بعد ${B9_DAY[order[2]][1]} على طول.`,`${B9_DAY[order[4]][1]} في الآخر.`,`${B9_DAY[order[0]][1]} قبل ${B9_DAY[order[2]][1]}.`];
  ctx.show('حطّ كل كارت في معاده. ابدأ من رقم واحد.',`<ul class="b9-hints">${hint.map(x=>`<li>${x}</li>`).join('')}</ul>`,`<div class="b9-plan" style="--cards:${n}">${range(n).map(i=>`<button data-plan-slot="${i}"></button>`).join('')}</div><div class="b9-plan" style="--cards:${n}">${display.map(i=>`<button data-event="${i}">${pic(B9_DAY[i][0])}<span>${B9_DAY[i][1]}</span></button>`).join('')}</div>${b7Reset()}`);
  const slots=b8All(ctx,'[data-plan-slot]'),events=b8All(ctx,'[data-event]');function paint(){slots.forEach((b,i)=>{const item=B9_DAY[inserted[i]];b.innerHTML=`<span>${ar(i+1)}</span>${item?`${pic(item[0])}<strong>${item[1]}</strong>`:'·'}`;});events.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.event===active)));}
  events.forEach(b=>b.onclick=()=>{active=+b.dataset.event;paint();});slots.forEach((b,i)=>b.onclick=()=>{if(active===null){ctx.nudge('اختار كارت الأول.');return;}inserted=inserted.map(v=>v===active?undefined:v);inserted[i]=active;active=null;paint();if(range(n).every(j=>inserted[j]===order[j]))b8End(ctx,'مواعيد اليوم اترتّبت!');else if(range(n).every(j=>inserted[j]!==undefined))ctx.nudge('في كارت مش في مكانه. راجع التلميحات وبدّل مكانه.');});b8Button(ctx,'[data-b7-reset]',()=>{inserted=[];active=null;paint();ctx.note('');});paint();
 },
 'color-wave'(ctx){
  const initial=b9Wave(ctx.level,ctx.round),n=ctx.level+3,palette=ctx.level===0?3:4,max=[4,6,7][ctx.level];let tiles=[...initial],turns=0;
  ctx.show(`الموجة بتبدأ من ركن الشمال فوق. اختار شكل عشان تضمّ الخانات اللي زيه جنب الموجة. عندك ${ar(max)} خطوات.`, '',`${b8CellBoard(n,'data-wave-cell')}<div class="b8-select" dir="ltr">${range(palette).map(i=>`<button data-wave="${i}" aria-label="الموجة ${ar(i+1)}">${B8_FLOWERS[i]}</button>`).join('')}</div><div class="b9-count" role="status"></div>${b7Reset()}`);
  const board=b8All(ctx,'[data-wave-cell]'),options=b8All(ctx,'[data-wave]'),count=ctx.area.querySelector('.b9-count');
  function paint(){board.forEach((b,i)=>{const c=tiles[i];b.textContent=B8_FLOWERS[c];b.style.setProperty('--paint',B9_TONES[c]);b.tabIndex=-1;b.disabled=true;b.classList.toggle('fixed',i===0);});options.forEach((b,i)=>{b.style.setProperty('--paint',B9_TONES[i]);b.disabled=i===tiles[0]||turns>=max;});count.textContent=`فاضل ${ar(max-turns)} خطوات`;}
  options.forEach((b,i)=>b.onclick=()=>{tiles=b9Flood(tiles,n,i);turns++;paint();if(tiles.every(x=>x===i))b8End(ctx,'الموجة لوّنت كل اللوحة!');else if(turns>=max)ctx.nudge('الخطوات خلصت. دوس ارجع للبداية وجرّب ترتيب تاني.');});b8Button(ctx,'[data-b7-reset]',()=>{tiles=[...initial];turns=0;paint();ctx.note('');});paint();
 },
 'block-views'(ctx){
  const blueprint=ctx.round===2?[...B9_BLOCKS[ctx.level]].reverse():B9_BLOCKS[ctx.level].map(r=>ctx.round===1?[...r].reverse():r);
  const n=blueprint.length,cap=ctx.level+2,front=range(n).map(x=>Math.max(...blueprint.map(r=>r[x]))),side=blueprint.map(r=>Math.max(...r)),count=blueprint.flat().reduce((a,b)=>a+b,0),tiles=range(n*n).map(()=>0);
  ctx.show('اضغط على مكان البرج عشان تعلّيه. أعلى برج في الصف والعمود لازم يطابق المثال.',`<span class="b9-count">عدد المكعبات المطلوب: ${ar(count)}</span>`,`<div class="b9-block-grid" style="--cols:${n}" dir="ltr"><i></i>${front.map(x=>`<span class="b9-block-clue">${ar(x)}</span>`).join('')}${side.map((x,y)=>`<span class="b9-block-clue">${ar(x)}</span>${range(n).map(i=>`<button data-build-block="${y*n+i}"></button>`).join('')}`).join('')}</div><div class="batch-controls"><button class="pill" data-check-build>اختبر الأبراج</button></div>${b7Reset()}`);
  const cells=b8All(ctx,'[data-build-block]');function paint(){cells.forEach((b,i)=>{const x=tiles[i];b.style.setProperty('--paint',B9_TONES[x]||'#ddd0f4');b.innerHTML=`<span class="b9-block-stack">${range(x).map(()=>'<i></i>').join('')}</span><strong>${ar(x)}</strong>`;b.setAttribute('aria-label',`صف ${ar(Math.floor(i/n)+1)} خانة ${ar(i%n+1)}: ${ar(x)} مكعب`);});}
  cells.forEach((b,i)=>b.onclick=()=>{tiles[i]=(tiles[i]+1)%(cap+1);paint();});b8Button(ctx,'[data-b7-reset]',()=>{tiles.fill(0);paint();ctx.note('');});b8Button(ctx,'[data-check-build]',()=>{const cols=front.every((v,x)=>v===Math.max(...range(n).map(y=>tiles[y*n+x]))),rows=side.every((v,y)=>v===Math.max(...tiles.slice(y*n,y*n+n)));if(cols&&rows&&tiles.reduce((a,b)=>a+b,0)===count)b8End(ctx,'ارتفاعات الأبراج وعدد المكعبات مظبوطين!');else ctx.nudge(cols&&rows?'الارتفاعات صحّ. راجع عدد المكعبات.':'راجع أعلى برج في كل صف وكل عمود.');});paint();
 },
 'turn-discs'(ctx){
  const n=ctx.level+2,phase=range(n).map(i=>((i+1)*(ctx.round+1)+i+ctx.level)%4),target=range(n).map(i=>(i+ctx.round)%4),start=[...phase],marks=['✿','✦','●','◆'];
  ctx.show('خلّي الشكل المطلوب يظهر قدّام سهم كل دايرة. زر واحد ممكن يلف أكتر من دايرة.', '',`<div class="b9-discs" dir="ltr">${range(n).map((i)=>`<div><span class="b9-disc-label">${marks[target[i]]} ⇩</span><span class="b9-disc" data-disc="${i}"></span><button class="pill soft" data-spin-disc="${i}">لُفّ ${ar(i+1)}</button></div>`).join('')}</div>${b7Reset()}`);
  const disks=b8All(ctx,'[data-disc]'),keys=b8All(ctx,'[data-spin-disc]');function paint(){disks.forEach((b,i)=>{b.textContent=marks[phase[i]];b.classList.toggle('lined',phase[i]===target[i]);b.dataset.phase=phase[i];b.setAttribute('aria-label',`دايرة ${ar(i+1)}: ${marks[phase[i]]}`);});}
  keys.forEach((b,i)=>b.onclick=()=>{phase[i]=(phase[i]+1)%4;if(ctx.level>0&&i+1<n)phase[i+1]=(phase[i+1]+1)%4;if(ctx.level===2&&i+2<n)phase[i+2]=(phase[i+2]+1)%4;paint();if(phase.every((x,j)=>x===target[j]))b8End(ctx,'الأشكال بقت كلّها قدّام أسهمها!');else ctx.note(ctx.level&&i+1<n?'الزر ده لفّ الدواير اللي بعده كمان.':'');});b8Button(ctx,'[data-b7-reset]',()=>{phase.splice(0,n,...start);paint();ctx.note('');});paint();
 },
 'two-hoops'(ctx){
  const paintNames=['وردي','تركواز','أصفر','بنفسجي'],formNames=['دايرة','نجمة','قلب','مربّع'],examples=shuffled(range(1<<2)).slice(0,4+ctx.level),goalC=ctx.round,goalF=(ctx.round+ctx.level)%4;
  const data=examples.map(j=>[j&1?goalC:(goalC+1)%4,j&2?goalF:(goalF+1)%4]);if(ctx.level===1)data.push([goalC,(goalF+2)%4]);if(ctx.level===2)data.push([(goalC+2)%4,goalF],[(goalC+2)%4,(goalF+2)%4]);
  const shapeIdx=[0,3,4,1];let item=0;
  const zones=['برّه الطوقين',`طوق اللون ${paintNames[goalC]}`,`طوق شكل ${formNames[goalF]}`,'الحتّة المشتركة'];
  ctx.show('الحاجة اللي ينفع تبقى في الطوقين، حُطّها في النص. اللي ما تنفعش لأي واحد حُطّها برّه.','',`<div class="b9-current-hoop"></div><div class="b9-hoops"><button data-hoop="1">${zones[1]}</button><button data-hoop="3">${zones[3]}</button><button data-hoop="2">${zones[2]}</button></div><div class="batch-controls"><button class="pill soft" data-hoop="0">${zones[0]}</button></div>`);
  const cue=ctx.area.querySelector('.b9-current-hoop');function paint(){const [c,f]=data[item];cue.innerHTML=`${glyph(shapes[shapeIdx[f]],B9_TONES[c])}<strong>${formNames[f]} ${paintNames[c]}</strong><span>${ar(item+1)} من ${ar(data.length)}</span>`;}
  b8All(ctx,'[data-hoop]').forEach(b=>b.onclick=()=>{const [c,f]=data[item],correct=(c===goalC?1:0)+(f===goalF?2:0);if(+b.dataset.hoop!==correct){ctx.nudge('بُصّ على اللون والشكل، وشوف لو ينطبق واحد أو الاتنين.');return;}item++;if(item===data.length)b8End(ctx,'كل شكل وصل للمكان المناسب!');else{paint();ctx.note('حلو! جرّب الشكل اللي بعده.');}});paint();
 },
 'rail-switches'(ctx){
  const lanes=ctx.level+3,stages=ctx.level+2,spawn=ctx.round%(lanes-1),slots=range(stages).map(i=>(i+spawn)%(lanes-1)),goal=Math.min(lanes-1,spawn+ctx.level+1);const swapped=range(stages).map(()=>false);
  let route=[];
  ctx.show(`كل محوّل يبدّل السّكتين اللي عنده. جَهّز طريق القطر للمحطّة ${ar(goal+1)}.`, '',`<div class="b9-rail-map" dir="ltr"></div><div class="b9-rail-switches">${range(stages).map(i=>`<button data-track-switch="${i}" class="pill soft">محوّل ${ar(i+1)}</button>`).join('')}</div><div class="batch-controls"><button class="pill" data-run-train>حرّك القطر</button></div>`);
  const map=ctx.area.querySelector('.b9-rail-map'),switches=b8All(ctx,'[data-track-switch]');function calc(){let current=spawn;return [spawn,...slots.map((a,i)=>{if(swapped[i]&&(current===a||current===a+1))current=2*a+1-current;return current;})];}
  function paint(){const unit=224/(lanes-1),xs=i=>20+unit*i,ys=i=>25+33*i;map.innerHTML=`<svg viewBox="0 0 290 ${50+stages*33}" aria-hidden="true">${slots.flatMap((a,i)=>range(lanes).map(x=>{const to=swapped[i]&&(x===a||x===a+1)?2*a+1-x:x;return `<line x1="${xs(x)}" y1="${ys(i)}" x2="${xs(to)}" y2="${ys(i+1)}"/>`;})).join('')}${slots.map((a,i)=>`<circle class="switch-dot" cx="${(xs(a)+xs(a+1))/2}" cy="${(ys(i)+ys(i+1))/2}" r="4.5"/><text class="switch-legend" x="276" y="${(ys(i)+ys(i+1))/2+4}" text-anchor="middle">${ar(i+1)}</text>`).join('')}${route.length?`<polyline points="${route.map((x,i)=>`${xs(x)},${ys(i)}`).join(' ')}"/>`:''}<circle class="engine" cx="${xs(spawn)}" cy="${ys(0)}" r="8"/>${range(lanes).map(i=>`<text x="${xs(i)}" y="${ys(stages)+19}" text-anchor="middle" class="${i===goal?'rail-goal':''}">${ar(i+1)}</text>`).join('')}</svg>`;switches.forEach((b,i)=>b.setAttribute('aria-pressed',String(swapped[i])));}
  switches.forEach((b,i)=>b.onclick=()=>{swapped[i]=!swapped[i];route=[];paint();ctx.note('');});b8Button(ctx,'[data-run-train]',()=>{route=calc();paint();if(route.at(-1)===goal)b8End(ctx,'القطر دخل المحطّة الصح!');else ctx.nudge(`القطر راح المحطّة ${ar(route.at(-1)+1)}. جرّب محوّل تاني.`);});paint();
 },
 'rest-beats'(ctx){
  const song=[...B9_BEATS[ctx.level][ctx.round]];let cursor=0;
  const marks={'1':'●','2':'◆','.':'·'},labels={'1':'دقّة دايرة','2':'دقّة معيّن','.':'سكتة'};
  ctx.show('اتبع العلامات من الشمال لليمين على مهلك. النقطة الصغيرة معناها سكتة.', '',`<div class="b9-beat-line" dir="ltr">${song.map(s=>`<span aria-label="${labels[s]}">${marks[s]}</span>`).join('')}</div><div class="b8-select">${(ctx.level?['1','2','.']:['1','.']).map(s=>`<button data-beat="${s}">${labels[s]}</button>`).join('')}</div>`);
  const steps=b8All(ctx,'.b9-beat-line span');function paint(){steps.forEach((s,i)=>{s.classList.toggle('done',i<cursor);s.classList.toggle('active',i===cursor);});}
  b8All(ctx,'[data-beat]').forEach(b=>b.onclick=()=>{if(b.dataset.beat!==song[cursor]){ctx.nudge('جرّب العلامة اللي عليها الإطار.');return;}cursor++;paint();if(cursor===song.length)b8End(ctx,'دقّيت وسكتّ في الأماكن الصح!');else ctx.note('');});paint();
 }
});


;

'use strict';
GAMES.push(
 {id:'silhouette',title:'خيال الرسمة',icon:'🌙',category:'look',tone:4,desc:'اختار الخيال اللي له نفس حدود الرسمة'},
 {id:'sizes',title:'صغير وكبير',icon:'🐢',category:'look',tone:2,desc:'المس الرسومات بالترتيب حسب حجمها'},
 {id:'missing-room',title:'إيه اللي اختفى؟',icon:'🧸',category:'think',tone:0,desc:'احفظ الحاجات اللي في الأوضة واعرف إيه اللي اختفى'},
 {id:'stop-go',title:'قف وامشي',icon:'🚗',category:'moves',tone:3,desc:'اتقدّم أو استنّى حسب الإشارة، من غير وقت'},
 {id:'copy-face',title:'وش زي الصورة',icon:'🐵',category:'look',tone:1,desc:'غيّر العينين والبُقّ لحدّ ما الوش يبقى زي النموذج'},
 {id:'color-mix',title:'معمل نور الألوان',icon:'🌈',category:'think',tone:4,desc:'نوّر الكشافات عشان تعمل لون زي النموذج'},
 {id:'closest-star',title:'المسافة للنجمة',icon:'🌟',category:'think',tone:5,desc:'اختار النقطة الأقرب أو الأبعد على خط مستقيم'},
 {id:'door-fit',title:'عدّي الصندوق',icon:'📦',category:'think',tone:3,desc:'لفّ الصندوق أو سيبه زي ما هو، واختار فتحة يقدر يعدّي منها'}
);
const B10_SHAPES=[
 ['مفتاح','<circle cx="27" cy="27" r="14"/><path d="M27 24h50v10H65v10H55V34H27z"/>'],
 ['مظلة','<path d="M9 42a31 30 0 0 1 62 0zm28-3h6v25c0 15 22 16 22-2h-6c0 8-16 10-16 0V41z"/>'],
 ['مركب','<path d="m14 60 12 13h35l11-13zM40 8v48H16zM44 23l21 33H44z"/>'],
 ['فراشة','<path d="M39 35C19 5 2 14 11 39c2 8 8 10 12 12C13 61 24 72 36 60l4-11 4 11c12 12 23 1 13-9 4-2 10-4 12-12C78 14 61 5 41 35z"/>'],
 ['كمثرى','<path d="M37 26c-1-16 9-20 17-18l-2 6c-7-1-10 3-9 12 6-1 12 8 16 14 16 28-4 34-19 34-18 0-35-10-20-35 5-7 12-14 17-13z"/>'],
 ['جرس','<path d="M34 17a6 6 0 0 1 12 0c14 4 16 14 16 30l7 10v7H11v-7l7-10c0-16 2-26 16-30zm-4 51h20c-4 10-16 10-20 0z"/>'],
 ['ساعة رمل','<path d="M19 10h42v8h-5c0 12-6 16-12 23 6 7 12 12 12 22h5v8H19v-8h5c0-10 6-15 12-22-6-7-12-11-12-23h-5z"/>']
];
const b10Icon=(shape,color)=>`<svg class="b10-solid" viewBox="0 0 80 80" aria-hidden="true" fill="${color}">${shape[1]}</svg>`;
const B10_LIGHTS=['#ff3352','#6be581','#565dff'];
const B10_MIX=[['من غير نور','#252540'],['أحمر','#ff3352'],['أخضر','#6be581'],['أصفر','#ffeb62'],['أزرق','#747cff'],['فوشيا','#fb83dc'],['سماوي','#8ff0fc'],['أبيض','#fff']];
const B10_ROAD=[['101','110','011'],['1021','2110','1201'],['10210','20112','12100']];
const B10_DOORS=[[[2,3],[4,2],[3,4]],[[2,4],[4,2],[3,5]],[[2,5],[5,2],[3,5]]];
const b10Room=(l,r)=>range(l+3).map(i=>collection[(r*5+i*3+l)%collection.length]);
const b10Gone=(l,r)=>(r*2+l)%(l+3);
const b10Face=(l,r)=>[(r+l)%3,(r*2+1)%3,l===2?(r+1)%3:0];
function b10MakeFace(vals){const [e,m,b]=vals;return `<svg class="b10-face" viewBox="0 0 104 104" aria-hidden="true"><circle cx="52" cy="52" r="46" fill="#ffe295" stroke="#594167" stroke-width="3"/><g fill="none" stroke="#44315b" stroke-width="3" stroke-linecap="round">${['<path d="M26 34h16m20 0h16"/>','<path d="m25 36 17-6m20 0 17 6"/>','<path d="M26 36q8-9 16 0m20 0q8-9 16 0"/>'][b]}${['<path d="M33 48v3m38-3v3" stroke-width="7"/>','<path d="M26 51q7-11 14 0m24 0q7-11 14 0"/>','<path d="M26 47q7 11 14 0m24 0q7 11 14 0"/>'][e]}${['<path d="M38 67q14 16 28 0"/>','<path d="M41 70h22"/>','<circle cx="52" cy="71" r="7"/>'][m]}</g><circle cx="28" cy="61" r="6" fill="#f7a2a5"/><circle cx="76" cy="61" r="6" fill="#f7a2a5"/></svg>`;}
Object.assign(ENGINES,{
 'silhouette'(ctx){const correct=B10_SHAPES[(ctx.level*2+ctx.round)%B10_SHAPES.length],opts=shuffled([correct,...shuffled(B10_SHAPES.filter(s=>s!==correct)).slice(0,ctx.level+1)]);
  quiz(ctx,'بُصّ على حدود الرسمة. اختار خيالها.',`<span role="img" aria-label="${correct[0]}">${b10Icon(correct,'#b881de')}</span>`,opts.map(s=>({label:`خيال ${s[0]}`,html:b10Icon(s,'#37264b')})),opts.indexOf(correct));},
 'sizes'(ctx){const n=ctx.level+3,descending=ctx.level===2&&ctx.round!==1,item=animals[(ctx.round+ctx.level*2)%animals.length],order=shuffled(range(n));let step=0;
  ctx.show(descending?'المسّ الأكبر الأول، وكمّل لحد الأصغر.':'المسّ الأصغر الأول، وكمّل لحد الأكبر.', '',`<div class="b10-size" style="--size-cols:${Math.min(n,3)}">${order.map(v=>`<button data-size="${v}" aria-label="حجم ${ar(v+1)}" style="--icon-size:${(ctx.level===0?26:23)+v*(ctx.level===0?15:8)}px">${pic(item.icon)}</button>`).join('')}</div>`);
  b8All(ctx,'[data-size]').forEach(b=>b.onclick=()=>{if(+b.dataset.size!==(descending?n-1-step:step)){ctx.nudge('بُصّ على أحجام الرسومات اللي لسه موجودة.');return;}step++;b.innerHTML='✓';b.disabled=true;b.classList.add('is-good');ctx.note('');if(step===n)b8End(ctx,'الرسومات اترتّبت بالحجم!');});},
 'missing-room'(ctx){const room=b10Room(ctx.level,ctx.round),removed=room[b10Gone(ctx.level,ctx.round)];let flipped=false;
  ctx.show('احفظ الحاجات اللي على الرّف. لما تبقى جاهز دوس «يَلّا».', '',`<div class="b10-room"></div><div class="batch-controls"><button class="pill" data-room-flip>يَلّا</button></div><div class="b10-room-choices"></div>`);
  const shelf=ctx.area.querySelector('.b10-room'),control=ctx.area.querySelector('[data-room-flip]'),choices=ctx.area.querySelector('.b10-room-choices');
  function paint(){shelf.innerHTML=room.filter(x=>!flipped||x!==removed).map(x=>tile(x)).join('');control.textContent=flipped?'بُصّ تاني':'يَلّا';if(!flipped){choices.innerHTML='';return;}
   const opts=shuffled([removed,...shuffled(collection.filter(x=>!room.includes(x))).slice(0,ctx.level+1)]);choices.innerHTML=`<p class="sub">إيه اللي كان على الرّف واختفى؟</p>${cellList(itemChoices(opts))}`;
   const keys=[...choices.querySelectorAll('[data-answer]')];keys.forEach((b,i)=>b.onclick=()=>{if(opts[i]===removed){b.classList.add('is-good');b8End(ctx,'افتكرت الحاجة اللي اختفت!');}else{b.disabled=true;ctx.nudge('جرّب حاجة تانية، أو بُصّ تاني على الرّف.');}});
  }control.onclick=()=>{flipped=!flipped;ctx.note('');paint();};paint();},
 'stop-go'(ctx){const plan=B10_ROAD[ctx.level][ctx.round];let i=0,pos=0;
  ctx.show('شوف الإشارة قبل كل خطوة. مفيش استعجال.', '',`<div class="b10-road" dir="ltr">${range([...plan].filter(x=>x!=='0').length+1).map(v=>`<span data-road-pos="${v}"></span>`).join('')}</div><div class="b10-signal" role="status"></div><div class="batch-controls"><button class="pill" data-road="1">امشي</button><button class="pill soft" data-road="0">استنّى</button>${ctx.level>0?'<button class="pill soft" data-road="2">امشي بالراحة</button>':''}</div>`);
  const signal=ctx.area.querySelector('.b10-signal'),tiles=b8All(ctx,'[data-road-pos]');function paint(){tiles.forEach((b,j)=>{b.innerHTML=j===pos?pic('🚗'):j<pos?'✓':'·';});signal.dataset.signal=plan[i]??'done';signal.textContent=({'0':'■ قف','1':'▲ امشي','2':'● امشي بالراحة'})[plan[i]]??'وصلت!';}
  b8All(ctx,'[data-road]').forEach(b=>b.onclick=()=>{if(b.dataset.road!==plan[i]){ctx.nudge('اقرأ الإشارة وجرّب تاني.');return;}if(plan[i]!=='0')pos++;i++;paint();ctx.note('');if(i===plan.length)b8End(ctx,'اتّبعت كل الإشارات!');});paint();},
 'copy-face'(ctx){const goal=b10Face(ctx.level,ctx.round),vals=[(goal[0]+1)%3,ctx.level?(goal[1]+1)%3:goal[1],0],labels=['العينين','البُقّ','الحواجب'],states=[['نقط','قوس لفوق','قوس لتحت'],['ابتسامة','خط','دايرة'],['مستقيمة','مائلة','مقوّسة']];
  const desc=v=>v.map((value,i)=>`${labels[i]}: ${states[i][value]}`).join('، ');
  ctx.show('غيّر الأجزاء لحدّ ما الوش يبقى زي الصورة.',`<span role="img" aria-label="${desc(goal)}">${b10MakeFace(goal)}</span>`,`<div class="b10-face-preview" role="img"></div><div class="batch-controls">${labels.slice(0,ctx.level+1).map((s,i)=>`<button class="pill soft" data-face-part="${i}">غيّر ${s}</button>`).join('')}</div>`);
  const art=ctx.area.querySelector('.b10-face-preview');function paint(){art.innerHTML=b10MakeFace(vals);art.setAttribute('aria-label',desc(vals));}b8All(ctx,'[data-face-part]').forEach((b,i)=>b.onclick=()=>{vals[i]=(vals[i]+1)%3;paint();if(vals.every((v,j)=>v===goal[j]))b8End(ctx,'الوش بقى زي الصورة!');});paint();},
 'color-mix'(ctx){const target=[[1,2,4],[3,5,6],[7,6,5]][ctx.level][ctx.round],start=ctx.level===2?(ctx.round?target^1:3):0;let bits=start;
  const swatch=i=>`<span class="b10-swatch" style="--light:${B10_MIX[i][1]}">${B10_MIX[i][0]}</span>`;
  ctx.show('دي ألوان نور على الشاشة. شغّل الكشافات أو اطفيها عشان تطلع نفس اللون.',swatch(target),`<div class="b10-mix" aria-live="polite"></div><div class="batch-controls">${B10_LIGHTS.map((c,i)=>`<button class="pill soft" data-light="${i}" style="--light:${c}"><i></i>${['أحمر','أخضر','أزرق'][i]}</button>`).join('')}</div><div class="batch-controls"><button class="pill" data-check-lights>جرّب اللون</button></div>`);
  const keys=b8All(ctx,'[data-light]'),sample=ctx.area.querySelector('.b10-mix');function paint(){sample.innerHTML=swatch(bits);keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(bits&(1<<i)))));}keys.forEach((b,i)=>b.onclick=()=>{bits^=1<<i;paint();ctx.note('');});b8Button(ctx,'[data-check-lights]',()=>{if(bits===target)b8End(ctx,'النور بقى نفس اللون!');else ctx.nudge('جرّب تشغّل كشاف أو تطفيه.');});paint();},
 'closest-star'(ctx){const n=9,star=[3,4,5][ctx.round],minus=ctx.round===0?1:-1,points=ctx.level===0?[star-minus*3,star+minus]:ctx.level===1?[star-minus*3,star+minus*2,star+minus]:[star-minus*3,star+minus*3,star+minus*2,star-minus];if(ctx.level===2&&ctx.round!==1)points[1]=star+minus*4;const far=ctx.level===2&&ctx.round!==1;
  const choice=points.reduce((best,p)=>far?(Math.abs(p-star)>Math.abs(best-star)?p:best):(Math.abs(p-star)<Math.abs(best-star)?p:best));
  ctx.show(far?'اختار أبعد علامة عن النجمة.':'اختار أقرب علامة للنجمة.', '',`<div class="b10-line" dir="ltr" style="--ticks:${n}">${range(n).map(i=>`<span>${i===star?pic('🌟'):points.includes(i)?'<strong>●</strong>':'·'}</span>`).join('')}</div><div class="b10-line-keys" dir="ltr">${[...points].sort((a,b)=>a-b).map((p,i)=>`<button data-near="${p}" aria-label="العلامة ${ar(i+1)}">${ar(i+1)}</button>`).join('')}</div>`);
  const slots=ctx.area.querySelectorAll('.b10-line span');[...points].sort((a,b)=>a-b).forEach((p,i)=>slots[p].innerHTML=`<strong>${ar(i+1)}</strong>`);b8All(ctx,'[data-near]').forEach(b=>b.onclick=()=>{if(+b.dataset.near===choice){b.classList.add('is-good');b8End(ctx,'حسبت المسافة صح!');}else{b.disabled=true;ctx.nudge('عُدّ المسافات على الخطّ بين كل علامة والنجمة.');}});},
 'door-fit'(ctx){const [w,h]=B10_DOORS[ctx.level][ctx.round],unique=[[w,h],[w-1,h],[w,h-1],[w-1,h+1]],rotated=ctx.level>0&&ctx.round!==1;
  if(rotated)unique[0]=[h,w];
  const opts=shuffled(unique.slice(0,ctx.level+2));let flip=false;
  const block=(a,b,c)=>`<span class="b10-block ${c}" style="--w:${a};--h:${b}" aria-label="العرض ${ar(a)}، الارتفاع ${ar(b)}" role="img">${range(a*b).map(()=>'<i></i>').join('')}</span>`;
  ctx.show('اختار فتحة تشيل الصندوق من غير ما يعوّج. تقدر تلفّ الصندوق لو احتجت.', '',`<div class="b10-box-preview"></div><div class="batch-controls"><button class="pill soft" data-turn-box>لفّ الصندوق</button></div><div class="b10-doors">${opts.map(([a,b],i)=>`<button data-door-option="${i}" aria-label="فتحة: العرض ${ar(a)}، الارتفاع ${ar(b)}">${block(a,b,'space')}</button>`).join('')}</div>`);
  const preview=ctx.area.querySelector('.b10-box-preview');function paint(){preview.innerHTML=block(flip?h:w,flip?w:h,'parcel');}b8Button(ctx,'[data-turn-box]',()=>{flip=!flip;paint();ctx.note('');});b8All(ctx,'[data-door-option]').forEach((b,i)=>b.onclick=()=>{let [a,d]=opts[i];if((flip?h:w)<=a&&(flip?w:h)<=d){b.classList.add('is-good');b8End(ctx,'الصندوق عَدّى من الفتحة!');}else ctx.nudge('قارن العرض والطول، أو لفّ الصندوق.');});paint();}
});


;

'use strict';
GAMES.push(
 {id:'fold-paper',title:'وَرقة متنيّة',icon:'✉️',category:'look',tone:0,desc:'تخيّل الخُرم هيظهر فين لما تفرد الورقة'},
 {id:'symbol-grid',title:'كل شكل له مكان',icon:'🔷',category:'think',tone:5,desc:'كمّل الخانات، وكل شكل يظهر مرّة في كل صف وعمود'},
 {id:'river-ferry',title:'المركب الصغير',icon:'⛵',category:'think',tone:2,desc:'عدّي بالحاجات الناحية التانية من غير ما تسيب اتنين لازم يفترقوا'},
 {id:'lamp-net',title:'سلك لكل بيت',icon:'💡',category:'think',tone:4,desc:'وصّل البيوت ببعض بأقصر طول من السلك'},
 {id:'exact-coins',title:'فكّة على القدّ',icon:'🪙',category:'count',tone:3,desc:'اختار عُملات لعب لحدّ ما تجمع العدد المطلوب'},
 {id:'picture-window',title:'رسمة ورا الشباك',icon:'🖼️',category:'look',tone:1,desc:'افتح الشبابيك الصغيرة على الرسمة وخمّن إيه المستخبّي'}
);
const B11_SIG=['●','▲','◆','✿'],B11_COL=['#dfcbf8','#f8c7d3','#ccecdf','#ffe8b0'];
function b11Fold(l,r){const n=l===0?4:6,axis=l===2?'both':r===1?'y':'x';const coords=[[r%2,1],[1+r%2,1],[0,2]].slice(0,l+1);return {n,axis,coords,holes:[...new Set(coords.flatMap(([x,y])=>{const xx=axis==='y'?[x]:[x,n-1-x],yy=axis==='x'?[y]:[y,n-1-y];return yy.flatMap(j=>xx.map(i=>j*n+i));}))]};}
function b11Latin(l,r){const n=l===0?3:4,vals=range(n*n).map(i=>(i%n+Math.floor(i/n)+r)%n);const empties=(l===0?[[0,5,7],[2,4,6],[1,3,8]]:l===1?[[0,2,5,7,8,11,13,14],[1,3,4,6,9,10,12,15],[0,3,5,6,9,10,12,15]]:[[0,1,3,4,6,7,8,9,11,12,14],[0,2,3,5,6,8,9,11,12,13,15],[0,1,2,4,7,8,9,10,11,13,14]])[r];return {n,vals,empties};}
const B11_PASS=[['🐸','ضفدعة'],['🐥','كتكوت'],['🌽','ذرة'],['🐱','قطّة']];
function b11Ferry(l,r){const n=l===2?4:3,edges=l===0?[[r,(r+1)%3]]:l===1?[[r,(r+1)%3],[(r+1)%3,(r+2)%3]]:[[[0,1],[1,2],[2,3]],[[0,1],[0,2],[0,3]],[[0,1],[1,2],[0,3]]][r];return {n,edges,capacity:l===2?2:1};}
function b11PassengerOK(state,n,edges){const side=(state>>n)&1;return !edges.some(([a,b])=>((state>>a)&1)!==side&&((state>>b)&1)!==side);}
const B11_WIRES=[[[0,1,1],[0,2,3],[1,2,2]],[[0,1,2],[0,2,1],[1,2,2],[1,3,3],[2,3,1],[0,3,4]],[[0,1,3],[0,2,1],[0,3,4],[1,2,2],[1,3,2],[1,4,3],[2,4,5],[3,4,1]]];
function b11Wires(l,r){const n=l+3,edges=B11_WIRES[l].map(([a,b,c],i)=>[a,b,1+(c+r*(i+1)-1)%5]);return {n,edges};}
function b11Connect(n,edges){const seen=new Set([0]);for(let i=0;i<n;i++)for(const [a,b] of edges){if(seen.has(a))seen.add(b);if(seen.has(b))seen.add(a);}return seen.size===n;}
function b11BestWire(n,edges){const q=edges.map(e=>[...e]).sort((a,b)=>a[2]-b[2]),group=range(n);let cost=0;for(const [a,b,c] of q){const x=group[a],y=group[b];if(x!==y){for(let i=0;i<n;i++)if(group[i]===y)group[i]=x;cost+=c;}}return cost;}
const B11_COINS=[[[1,1,2,2],[1,2,2,3],[1,1,1,3]],[[1,2,2,3,5],[1,1,3,4,5],[1,2,3,4,5]],[[1,2,3,5,7,8],[2,3,3,5,6,8],[1,3,4,4,5,9]]];
const B11_TOTAL=[[3,5,4],[7,8,9],[13,14,15]];
const B11_WINDOWS=[['🍎','🍌','🍇','🍊','🍓'],['🚗','🚂','🚲','🚀','🚌'],['🐸','🐰','🐢','🐱','🦊']];
Object.assign(ENGINES,{
 'fold-paper'(ctx){const {n,axis,coords,holes}=b11Fold(ctx.level,ctx.round),picked=new Set(),mark=new Set(coords.map(([x,y])=>y*n+x));
  const cut=i=>`${axis!=='y'&&i%n===n/2-1?' fold-right':''}${axis!=='x'&&Math.floor(i/n)===n/2-1?' fold-down':''}`;
  ctx.show('الورقة اتنت وخدنا فيها خُروم. ورّينا هتبقى فين بعد ما نفرد كل ناحية.',`<span>عدد الخُروم بعد الفرد: ${ar(holes.length)}</span>`,`<div class="b11-fold" style="--n:${n}" dir="ltr">${range(n*n).map(i=>`<button type="button" data-hole="${i}" class="${cut(i)}${mark.has(i)?' punched':''}" aria-label="صف ${ar(Math.floor(i/n)+1)}، خانة ${ar(i%n+1)}" aria-pressed="${mark.has(i)}" ${mark.has(i)?'disabled':''}>${mark.has(i)?'●':'·'}</button>`).join('')}</div><p class="sub">النقط الغامقة بتورّيك الخُروم اللي شايفينها قبل الفرد. الخط بيوضّح مكان التَّنية.</p><div class="batch-controls"><button class="pill" data-fold-check>افرد الورقة</button> <button class="pill soft" data-fold-reset>امسح اختياراتي</button></div>`);
  const keys=b8All(ctx,'[data-hole]');function paint(){keys.forEach((b,i)=>{if(mark.has(i))return;b.setAttribute('aria-pressed',String(picked.has(i)));b.textContent=picked.has(i)?'●':'·';});}keys.forEach((b,i)=>b.onclick=()=>{picked.has(i)?picked.delete(i):picked.add(i);paint();ctx.note('');});b8Button(ctx,'[data-fold-check]',()=>{if(picked.size+mark.size===holes.length&&holes.every(i=>picked.has(i)||mark.has(i)))b8End(ctx,'الخُروم ظهرت في المكان الصحّ!');else ctx.nudge('الخُرم بيظهر على الناحية التانية من خطّ التَّنية على نفس المسافة.');});b8Button(ctx,'[data-fold-reset]',()=>{picked.clear();paint();ctx.note('');});},
 'symbol-grid'(ctx){const {n,vals,empties}=b11Latin(ctx.level,ctx.round),state=vals.map((v,i)=>empties.includes(i)?-1:v);let active=0;
  ctx.show('كمّل الخانات الفاضية. كل شكل لازم يبقى موجود مرّة واحدة في كل صف وعمود.', '',`<div class="b11-symbol" style="--n:${n}" dir="ltr">${state.map((v,i)=>`<button data-tile-symbol="${i}" ${v<0?'':'disabled class="locked"'}></button>`).join('')}</div><div class="batch-controls">${range(n).map(i=>`<button data-pick-symbol="${i}" class="pill soft" aria-label="${['دايرة','مثلّث','مُعيّن','وردة'][i]}">${B11_SIG[i]}</button>`).join('')}</div><div class="batch-controls"><button class="pill" data-symbol-check>اختبر الأشكال</button><button class="pill soft" data-symbol-reset>ابدأ تاني</button></div>`);
  const keys=b8All(ctx,'[data-tile-symbol]'),tool=b8All(ctx,'[data-pick-symbol]');function paint(){keys.forEach((b,i)=>{const v=state[i];b.style.setProperty('--ink',B11_COL[v]||'#fff');b.textContent=B11_SIG[v]||'·';b.setAttribute('aria-label',`صف ${ar(Math.floor(i/n)+1)} خانة ${ar(i%n+1)}: ${['دايرة','مثلّث','مُعيّن','وردة'][v]||'فاضية'}`);});tool.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));}tool.forEach((b,i)=>b.onclick=()=>{active=i;paint();});keys.forEach((b,i)=>b.onclick=()=>{state[i]=state[i]===active?-1:active;paint();ctx.note('');});b8Button(ctx,'[data-symbol-check]',()=>{const fine=a=>a.every(v=>v>=0)&&new Set(a).size===n;if(range(n).every(i=>fine(state.slice(i*n,i*n+n))&&fine(range(n).map(j=>state[j*n+i]))))b8End(ctx,'كل شكل في مكانه!');else ctx.nudge('دوّر على صف أو عمود فيه شكل متكرّر أو خانة فاضية.');});b8Button(ctx,'[data-symbol-reset]',()=>{empties.forEach(i=>state[i]=-1);paint();ctx.note('');});paint();},
 'river-ferry'(ctx){const {n,edges,capacity}=b11Ferry(ctx.level,ctx.round),goal=(1<<(n+1))-1;let state=0,cargo=0;
  ctx.show(`عدّي بالركّاب الناحية التانية. المركب يشيل ${ar(capacity)} معاك. مَتسيبش أي اتنين من الأزواج دي لوحدهم على شطّ وإنت بعيد.`,`<div class="b11-pairs">${edges.map(([a,b])=>`<span>${B11_PASS[a][1]} + ${B11_PASS[b][1]}</span>`).join('')}</div>`,`<div class="b11-banks"><div><strong>ناحية البداية</strong><div data-bank="0"></div></div><div><strong>الناحية التانية</strong><div data-bank="1"></div></div></div><div class="batch-controls"><button class="pill" data-row>${pic('⛵')} عدّي بالمركب</button><button class="pill soft" data-ferry-reset>ارجع للبداية</button></div>`);
  function paint(){const boat=(state>>n)&1;for(let side=0;side<2;side++){const bank=ctx.area.querySelector(`[data-bank="${side}"]`);bank.innerHTML=`<span class="b11-boat">${side===boat?`${pic('⛵')} المركب هنا`:'·'}</span>`+range(n).filter(i=>((state>>i)&1)===side).map(i=>`<button data-passenger="${i}" ${side===boat?'':'disabled'} aria-pressed="${Boolean(cargo&(1<<i))}">${pic(B11_PASS[i][0])}<span>${B11_PASS[i][1]}</span></button>`).join('');}
   b8All(ctx,'[data-passenger]').forEach(b=>b.onclick=()=>{const i=+b.dataset.passenger,bit=1<<i;if(!(cargo&bit)&&range(n).filter(j=>cargo&(1<<j)).length>=capacity){ctx.nudge('المركب مليان. شيل راكب قبل ما تختار غيره.');return;}cargo^=bit;const keys=b8All(ctx,'[data-passenger]');keys.forEach(k=>k.setAttribute('aria-pressed',String(Boolean(cargo&(1<<+k.dataset.passenger)))));ctx.note('');});
  }b8Button(ctx,'[data-row]',()=>{const move=state^cargo^(1<<n);if(!b11PassengerOK(move,n,edges)){ctx.nudge('في زوج مينفعش يتساب من غيرك. جرّب تاخد راكب تاني.');return;}state=move;cargo=0;paint();ctx.note('');if(state===goal)b8End(ctx,'كل الركّاب وصلوا للناحية التانية!');});b8Button(ctx,'[data-ferry-reset]',()=>{state=cargo=0;paint();ctx.note('');});paint();},
 'lamp-net'(ctx){const {n,edges}=b11Wires(ctx.level,ctx.round),limit=b11BestWire(n,edges),sites=[[38,65],[126,36],[216,69],[175,145],[75,155]],chosen=new Set();
  ctx.show('اختار الأسلاك اللي توصّل كل البيوت ببعض. مش لازم كل بيت يتوصل بكل بيت لو في طريق بينهما.',`<strong>أقصى طول للسلك: ${ar(limit)}</strong>`,`<svg class="b11-network" viewBox="0 0 255 195" role="img" aria-label="خريطة البيوت مرقّمة">${edges.map(([a,b],i)=>`<path data-wire-line="${i}" d="M${sites[a].join(' ')} ${sites[b].join(' ')}"/>`).join('')}${sites.slice(0,n).map(([x,y],i)=>`<g><circle cx="${x}" cy="${y}" r="16"/><text x="${x}" y="${y+6}">${ar(i+1)}</text></g>`).join('')}</svg><div class="b11-wires">${edges.map(([a,b,c],i)=>`<button class="pill soft" data-wire="${i}"><strong>${ar(a+1)} ↔ ${ar(b+1)}</strong><small>طول ${ar(c)}</small></button>`).join('')}</div><p class="b11-cost sub" role="status"></p><div class="batch-controls"><button class="pill" data-wires-check>وصل النور</button></div>`);
  const cost=()=>[...chosen].reduce((s,i)=>s+edges[i][2],0),keys=b8All(ctx,'[data-wire]'),lines=b8All(ctx,'[data-wire-line]');function paint(){keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(chosen.has(i))));lines.forEach((s,i)=>s.classList.toggle('on',chosen.has(i)));ctx.area.querySelector('.b11-cost').textContent=`طول الأسلاك المختارة: ${ar(cost())}`;}keys.forEach((b,i)=>b.onclick=()=>{chosen.has(i)?chosen.delete(i):chosen.add(i);paint();ctx.note('');});b8Button(ctx,'[data-wires-check]',()=>{if(cost()>limit)ctx.nudge('السلك أطول من المطلوب. جرّب تبدّل سلك طويل بواحد أقصر.');else if(!b11Connect(n,[...chosen].map(i=>edges[i])))ctx.nudge('لسّه فيه بيت مش متوصّل بباقي البيوت.');else b8End(ctx,'النور وصل لكل البيوت!');});paint();},
 'exact-coins'(ctx){const coins=B11_COINS[ctx.level][ctx.round],goal=B11_TOTAL[ctx.level][ctx.round],active=new Set(),total=()=>[...active].reduce((s,i)=>s+coins[i],0);
  ctx.show('اختار عُملات اللعب اللي مجموعها بالضبط يساوي الرقم المطلوب.',`<strong>المطلوب: ${ar(goal)}</strong>`,`<div class="b11-coins">${coins.map((v,i)=>`<button data-coin="${i}" aria-pressed="false">${ar(v)}</button>`).join('')}</div><p class="b11-cost sub" role="status"></p><div class="batch-controls"><button class="pill" data-coin-check>احسب الفكّة</button></div>`);
  const keys=b8All(ctx,'[data-coin]');function paint(){keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(active.has(i))));ctx.area.querySelector('.b11-cost').textContent=`معاك دلوقتي: ${ar(total())}`;}keys.forEach((b,i)=>b.onclick=()=>{active.has(i)?active.delete(i):active.add(i);paint();ctx.note('');});b8Button(ctx,'[data-coin-check]',()=>{if(total()===goal)b8End(ctx,'الفكّة تمام على القدّ!');else ctx.nudge(total()>goal?'المجموع زاد. جرّب تشيل عملة.':'المجموع أقلّ. جرّب تزود عملة.');});paint();},
 'picture-window'(ctx){const n=ctx.level===0?2:3,icons=B11_WINDOWS[ctx.round],answer=icons[(ctx.level*2+ctx.round)%icons.length];const names=['تفّاحة','موزة','عنب','برتقانة','فرولة','عربيّة','قطر','عجلة','صاروخ','أتوبيس','ضفدعة','أرنب','سلحفاة','قطّة','ثعلب'];const key=x=>names[B11_WINDOWS.flat().indexOf(x)],opts=shuffled([answer,...shuffled(icons.filter(x=>x!==answer)).slice(0,ctx.level+1)]);let clueCount=0;
  ctx.show('افتح حتّة من الشباك وشوف ممكن تكون رسمة إيه. تقدر تفتح أكتر لو محتاج.', '',`<div class="b11-peek" style="--n:${n}" dir="ltr"><div class="b11-portrait" aria-hidden="true">${pic(answer)}</div><div class="b11-covers">${range(n*n).map(i=>`<button type="button" data-peek="${i}" aria-label="افتح شباك ${ar(i+1)}">${ar(i+1)}</button>`).join('')}</div></div><p class="b11-cost sub" role="status"></p>${cellList(opts.map(x=>({label:key(x),html:pic(x)})))}`);
  const counters=b8All(ctx,'[data-peek]'),choices=b8All(ctx,'[data-answer]'),c=ctx.area.querySelector('.b11-cost');function paint(){c.textContent=clueCount?`فتحت ${ar(clueCount)} شباك`:'اختار شباك تفتحه الأول.';if(clueCount===n*n)c.textContent+=`، الرسمة: ${key(answer)}`;choices.forEach(b=>{if(!b.classList.contains('is-bad'))b.disabled=!clueCount;});}counters.forEach((b,i)=>b.onclick=()=>{b.disabled=true;b.classList.add('opened');b.setAttribute('aria-label',`شباك ${ar(i+1)} مفتوح`);clueCount++;paint();});choices.forEach((b,i)=>b.onclick=()=>{if(opts[i]===answer){b.classList.add('is-good');b8End(ctx,'أيوه، دي الرسمة!');}else{b.disabled=true;b.classList.add('is-bad');ctx.nudge('جرّب تفتح شباك تاني وشوف باقي الرسمة.');}});paint();}
});


;

'use strict';
GAMES.push({id:'sound-length',title:'صوت طويل ولا قصير؟',icon:'🎵',category:'listen',tone:2,desc:'اسمع مدّة النغمة واختار قصيرة أو طويلة، أو العب من غير صوت'});
const B12_LENGTHS=[[.27,.87],[.34,.76],[.41,.72]];
const B12_SOUND_MAP=[[0,1,0],[1,0,1],[1,0,0]];
function b12SoundConfig(l,r){return {target:B12_SOUND_MAP[l][r],time:B12_LENGTHS[l][B12_SOUND_MAP[l][r]],pitch:[300,425,360][r]};}
ENGINES['sound-length']=function(ctx){
 const {target,time,pitch}=b12SoundConfig(ctx.level,ctx.round);let active=false,closed=false,osc=null,seq=0;
 ctx.show('النغمة قعدت شوية صغيرة ولا شوية أطول؟ شغّلها أو شوفها بالعين.', '',`<div class="batch-controls"><button class="pill" data-length-audio>${play} اسمع النغمة</button><button class="pill soft" data-length-visual>ورّيني من غير صوت</button></div><div class="b12-length-demo" role="status">اختار طريقة الأول.</div>${cellList([{label:'قصيرة',html:'<span class="b12-bar short"></span><strong>قصيرة</strong>'},{label:'طويلة',html:'<span class="b12-bar long"></span><strong>طويلة</strong>'}])}`);
 const sound=ctx.area.querySelector('[data-length-audio]'),visual=ctx.area.querySelector('[data-length-visual]'),demo=ctx.area.querySelector('.b12-length-demo'),keys=b8All(ctx,'[data-answer]');keys.forEach(b=>{b.disabled=true;b.classList.add('b12-option');});
 function cancel(){seq++;active=false;if(osc){try{osc.stop();}catch{}osc=null;}sound.disabled=false;visual.disabled=false;}
 disposeScreen=()=>{closed=true;cancel();};
 function allow(){keys.forEach(b=>{if(!b.classList.contains('is-bad'))b.disabled=false;});}
 sound.onclick=async()=>{if(active)return;const ticket=++seq;active=true;sound.disabled=true;visual.disabled=true;demo.textContent='اسمع لحدّ ما النغمة تقف.';
  try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Audio unavailable');const ac=playTones.ac ||= new Audio();if(ac.state==='suspended')await ac.resume();if(closed||ticket!==seq)return;
   const tone=ac.createOscillator(),amp=ac.createGain(),now=ac.currentTime+.02;osc=tone;tone.type='sine';tone.frequency.value=pitch;amp.gain.setValueAtTime(0,now);amp.gain.linearRampToValueAtTime(.09,now+.03);amp.gain.setValueAtTime(.09,now+time-.07);amp.gain.linearRampToValueAtTime(0,now+time);tone.connect(amp).connect(ac.destination);tone.start(now);tone.stop(now+time+.01);
   tone.onended=()=>{tone.disconnect();amp.disconnect();if(closed||ticket!==seq)return;osc=null;cancel();demo.textContent='النغمة وقفت. كانت قصيرة ولا طويلة؟';allow();};
  }catch{if(closed||ticket!==seq)return;cancel();demo.textContent='الصوت مش متاح هنا. جرّب «ورّيني من غير صوت».';}
 };
 visual.onclick=()=>{if(active)return;demo.innerHTML=`<span class="b12-bar ${target?'long':'short'}" aria-label="شريط ${target?'طويل':'قصير'}" role="img"></span><span>قارن طول الشريط بالشريطين تحت.</span>`;allow();};
 keys.forEach((b,i)=>b.onclick=()=>{if(active)return;if(i===target){cancel();b.classList.add('is-good');b8End(ctx,'عرفت طول النغمة!');}else{b.classList.add('is-bad');b.disabled=true;ctx.nudge('اسمع تاني، أو شوف الشريط وقارنه.');}});
};
GAMES.push(
 {id:'cake-fractions',title:'جزء من التورتة',icon:'🍓',category:'count',tone:3,desc:'لوّن حِتّت من التورتة عشان تعمل نصّ أو تلت أو أكتر'},
 {id:'glider-wind',title:'هَوَا وطيّارة ورق',icon:'🪁',category:'moves',tone:2,desc:'زوّق الطيّارة خطوة قبل الهوا عشان تعدّي من الممرّ'},
 {id:'animal-tracks',title:'أثر مشية الحيوان',icon:'🐾',category:'look',tone:5,desc:'قارن عدد الصوابع وشكل الأثر، واختار الحيوان اللي مشي هنا'},
 {id:'bundles-ten',title:'الحزمة فيها عشرة',icon:'📦',category:'count',tone:0,desc:'بدّل كل عشر عيدان بحزمة، واقرأ العشرات والآحاد'},
 {id:'cube-roll',title:'مكعّب بيتدحرج',icon:'🧊',category:'think',tone:4,desc:'اتعلّم إزّاي وشوش المكعّب بتلف لما يتدحرج، وطلّع الشكل فوق'}
);
const B12_CAKES=[[[2,1,'نُصّ'],[3,1,'تُلْت'],[4,1,'رُبع']],[[4,2,'اتنين على أربعة'],[5,3,'تلاتة على خمسة'],[6,2,'اتنين على ستّة']],[[6,4,'تلتين'],[8,6,'تلات أرباع'],[8,5,'خمسة على تمنية']]];
function b12Sector(i,n){const p=x=>[100+88*Math.sin(x*2*Math.PI/n),100-88*Math.cos(x*2*Math.PI/n)];return `M100 100L${p(i).join(' ')}A88 88 0 0 1 ${p(i+1).join(' ')}Z`;}
const B12_WINDS=[
 [[1,1,-1],[0,-1,-1],[1,0,1]], [[1,-1,0,1],[-1,1,1,0],[0,1,-1,1]], [[-1,1,0,1,-1],[1,0,-1,1,0],[0,-1,1,-1,1]]];
function b12Glider(l,r){const wind=B12_WINDS[l][r],n=l+4,start=l+1;let cur=start;const goals=wind.map((dir,i)=>{let base=cur+dir,option=[base,base-1,base+1].filter(x=>x>=0&&x<n);const end=option[(i+r+l)%option.length];cur=end;return end;});return {wind,n,start,goals};}
const B12_TRACKS=[
 {name:'بطّة',emoji:'🦆',toes:3,web:true,pad:'web'}, {name:'قطّة',emoji:'🐱',toes:4,web:false,pad:'round'},
 {name:'عصفور',emoji:'🐦',toes:3,web:false,pad:'back'}, {name:'خروف',emoji:'🐑',toes:2,web:false,pad:'split'},
 {name:'كلب',emoji:'🐶',toes:4,web:false,pad:'claws'}, {name:'أرنب',emoji:'🐰',toes:4,web:false,pad:'long'}];
const B12_TRACK_CHOICES=[[[0,1],[2,3],[1,4]],[[2,0,3],[0,4,2],[4,1,3]],[[5,1,4,3],[0,2,1,5],[3,4,2,0]]];
function b12Print(t){const angles=t.toes===4?[-55,-18,18,55]:t.toes===3?[-43,0,43]:[-23,23];const main={round:'<ellipse cx="40" cy="55" rx="15" ry="12"/>',back:'<path d="M37 35h6v25l-9 8-3-4 6-8z"/>',split:'<path d="M37 39c-18 0-15 25 0 25zm6 0c18 0 15 25 0 25z"/>',long:'<ellipse cx="40" cy="56" rx="11" ry="18"/>',claws:'<path d="M24 60c0-12 7-16 16-16s16 4 16 16c-11 8-21 8-32 0z"/>',web:'<path d="M18 27q11 2 22-7 11 9 22 7L46 59H34Z"/>'}[t.pad];
 return `<svg viewBox="0 0 80 80" class="b12-print" aria-hidden="true"><g fill="#6a4b76">${main}${angles.map(a=>`<g transform="rotate(${a} 40 49)"><ellipse cx="40" cy="24" rx="5" ry="8"/>${t.pad==='claws'?'<path d="m38 12 2-6 2 6z"/>':''}</g>`).join('')}</g></svg>`;}
const B12_BUNDLES=[[11,15,20],[24,36,43],[56,68,79]];
const B12_FACES=['✿','●','▲','◆','★','♥'];
const B12_ROLLS={up:[3,2,0,1,4,5],down:[2,3,1,0,4,5],left:[5,4,2,3,0,1],right:[4,5,2,3,1,0]};
function b12Cube(l,r){const base=range(6).map(i=>(i+r)%6);const solution=[[['left'],['down'],['right']],[['up','up'],['left','left'],['down','down']],[['left','up','left'],['down','right','down'],['right','down','right']]][l][r];const desired=solution.reduce((a,d)=>B12_ROLLS[d].map(i=>a[i]),base);return {base,desired,max:solution.length};}
Object.assign(ENGINES,{
 'cake-fractions'(ctx){const [n,k,name]=B12_CAKES[ctx.level][ctx.round];const on=new Set();
  ctx.show(`لوّن ${name} من التورتة. كل الحتّت قدّ بعض.`, `<strong>${ar(k)} من ${ar(n)} حِتّت</strong>`,`<div class="b12-cake" dir="ltr"><svg viewBox="0 0 200 200" aria-hidden="true">${range(n).map(i=>`<path data-slice="${i}" d="${b12Sector(i,n)}"/><text x="${100+57*Math.sin((i+.5)*2*Math.PI/n)}" y="${105-57*Math.cos((i+.5)*2*Math.PI/n)}">${ar(i+1)}</text>`).join('')}</svg></div><div class="b12-slices" dir="ltr">${range(n).map(i=>`<button data-piece="${i}" aria-label="الحِتّة ${ar(i+1)}">${ar(i+1)}</button>`).join('')}</div><p class="b11-cost sub" role="status"></p><div class="batch-controls"><button class="pill" data-cake-check>اختبر التورتة</button></div>`);
  const keys=b8All(ctx,'[data-piece]'),sectors=b8All(ctx,'[data-slice]');function paint(){keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(on.has(i))));sectors.forEach((p,i)=>p.classList.toggle('iced',on.has(i)));ctx.area.querySelector('.b11-cost').textContent=`لوّنت ${ar(on.size)} من ${ar(n)} حِتّت.`;}function toggle(i){on.has(i)?on.delete(i):on.add(i);paint();ctx.note('');}
  keys.forEach((b,i)=>b.onclick=()=>toggle(i));sectors.forEach((p,i)=>p.onclick=()=>{if(!keys[i].disabled)toggle(i);});b8Button(ctx,'[data-cake-check]',()=>{if(on.size===k)b8End(ctx,'الحِتّت ملوّنة على القدّ!');else ctx.nudge(on.size<k?'زوّد حتّة وشوف العدد.':'شيل حتّة وشوف العدد.');});paint();
 },
 'glider-wind'(ctx){const {wind,n,start,goals}=b12Glider(ctx.level,ctx.round);let at=start,i=0;
  ctx.show('اختار حركة الطيّارة، وبعدها الهوا هيزوّقها. خليك جوّه الممرّ الأخضر في كل خطوة.','',`<div class="b12-glider-status" role="status"></div><div class="b12-field" dir="ltr" style="--n:${n}"></div><div class="batch-controls" dir="ltr"><button class="pill soft" data-glider="-1">شمال</button><button class="pill soft" data-glider="0">ثبّت</button><button class="pill soft" data-glider="1">يمين</button></div>${b7Reset()}`);
  const field=ctx.area.querySelector('.b12-field'),status=ctx.area.querySelector('.b12-glider-status'),buttons=b8All(ctx,'[data-glider]');
  function paint(){const active=wind[i]??0,goal=goals[i]??goals.at(-1);status.textContent=i===wind.length?'وصلت!':`خطوة ${ar(i+1)} من ${ar(wind.length)} • الهوا ${active<0?'← رايح شمال':active>0?'→ رايح يمين':'هادي'}`;field.innerHTML=range(n).map(j=>`<span class="${j===goal?'gate':''}" role="img" aria-label="مسار ${ar(j+1)}${j===goal?'، الممرّ':''}${j===at?'، الطيّارة':''}">${j===at?pic('🪁'):j===goal?'◉':'·'}</span>`).join('');}
  buttons.forEach(b=>b.onclick=()=>{const next=at+Number(b.dataset.glider)+wind[i];if(next!==goals[i]){ctx.nudge('مكان الطيّارة بعد حركتك وبعد الهوا مش جوّه الممرّ. جرّب حركة تانية.');return;}at=next;i++;paint();ctx.note('');if(i===wind.length)b8End(ctx,'الطيّارة عدّت من الممرّات كلها!');});b8Button(ctx,'[data-b7-reset]',()=>{i=0;at=start;paint();ctx.note('');});paint();
 },
 'animal-tracks'(ctx){const idx=B12_TRACK_CHOICES[ctx.level][ctx.round],target=B12_TRACKS[idx[0]],options=shuffled(idx.map(k=>B12_TRACKS[k])),names={web:'صوابع متوصّلة',round:'كعب مدوّر',back:'صباع لورا',split:'حافر متقسّم نصّين',claws:'مخالب قدّام الصوابع',long:'كعب طويل'};
  quiz(ctx,'دي رسومات بسيطة لآثار الحيوان. مين ساب الأثر ده؟',`<span class="b12-track-cue" role="img" aria-label="${ar(target.toes)} صوابع، ${names[target.pad]}">${b12Print(target)}</span>`,options.map(t=>({label:`${t.name}: ${ar(t.toes)} صوابع، ${names[t.pad]}`,html:`<span>${pic(t.emoji)} ${t.name}</span>${b12Print(t)}`,variant:'b12-track-option'})),options.indexOf(target));
 },
 'bundles-ten'(ctx){const goal=B12_BUNDLES[ctx.level][ctx.round];let units=goal,tens=0;
  ctx.show('كُلّ عشرة عيدان يبقوا حزمة واحدة. خلّي العيدان اللي برا أقلّ من عشرة.',`<strong>${ar(goal)} عود</strong>`,`<div class="b12-tens"><div><strong>العشرات</strong><span data-ten-count></span></div><div><strong>الآحاد</strong><span data-unit-count></span></div></div><div class="batch-controls"><button class="pill" data-bundle>اعمل حزمة من ١٠</button><button class="pill soft" data-unbundle>فُكّ حزمة</button></div><p class="b11-cost sub" role="status"></p><div class="batch-controls"><button class="pill soft" data-tens-check>اختبر العدد</button></div>`);
  const pack=ctx.area.querySelector('[data-bundle]'),unpack=ctx.area.querySelector('[data-unbundle]');function paint(){ctx.area.querySelector('[data-ten-count]').innerHTML=`<b>${ar(tens)}</b><span class="b12-sticks">${range(tens).map(()=>'<i class="bundle"></i>').join('')}</span>`;ctx.area.querySelector('[data-unit-count]').innerHTML=`<b>${ar(units)}</b><span class="b12-sticks">${range(units).map(()=>'<i></i>').join('')}</span>`;ctx.area.querySelector('.b11-cost').textContent=`${ar(tens)} عشرات و${ar(units)} آحاد`;pack.disabled=units<10;unpack.disabled=!tens;}
  pack.onclick=()=>{if(units<10)return;units-=10;tens++;paint();ctx.note('');};unpack.onclick=()=>{if(!tens)return;units+=10;tens--;paint();ctx.note('');};b8Button(ctx,'[data-tens-check]',()=>{if(units<10&&tens*10+units===goal)b8End(ctx,'كل العشرات في حزم!');else ctx.nudge('لسّه تقدر تلفّ عشرة في حزمة كمان.');});paint();
 },
 'cube-roll'(ctx){const {base,desired,max}=b12Cube(ctx.level,ctx.round);let tiles=[...base],steps=0;
  const labels=['فوق','تحت','قدّام','ورا','شمال','يمين'];
  ctx.show(`دحرج المكعّب عشان تبدّل الوشوش. معاك ${ar(max)} حركات.`,`<strong>المطلوب: فوق ${B12_FACES[desired[0]]}${ctx.level?`، قدّام ${B12_FACES[desired[2]]}`:''}${ctx.level===2?`، يمين ${B12_FACES[desired[5]]}`:''}</strong>`,`<div class="b12-cube" dir="ltr"></div><div class="batch-controls" dir="ltr">${[['left','←','شمال'],['up','↑','ورا'],['down','↓','قدّام'],['right','→','يمين']].map(([d,s,label])=>`<button class="pill soft" data-cube-dir="${d}" aria-label="دحرج ${label}">${s}</button>`).join('')}</div><p class="b11-cost sub" role="status"></p>${b7Reset()}`);
  const box=ctx.area.querySelector('.b12-cube'),keys=b8All(ctx,'[data-cube-dir]');function paint(){box.innerHTML=[3,4,0,5,2,1].map(i=>`<span data-cube-face="${i}" class="f-${i}"><b>${B12_FACES[tiles[i]]}</b><small>${labels[i]}</small></span>`).join('');ctx.area.querySelector('.b11-cost').textContent=`فاضل ${ar(max-steps)} حركة`;keys.forEach(b=>b.disabled=steps>=max);}
  keys.forEach(b=>b.onclick=()=>{tiles=B12_ROLLS[b.dataset.cubeDir].map(i=>tiles[i]);steps++;paint();if(tiles[0]===desired[0]&&(ctx.level===0||tiles[2]===desired[2])&&(ctx.level<2||tiles[5]===desired[5]))b8End(ctx,'وشوش المكعّب بقت في أماكنها!');else if(steps>=max)ctx.nudge('جرّب من البداية بدحرجة مختلفة.');});b8Button(ctx,'[data-b7-reset]',()=>{steps=0;tiles=[...base];paint();ctx.note('');});paint();
 }
});


;

'use strict';
GAMES.push(
 {id:'atlas-coordinate',title:'عنوان على الخريطة',icon:'🗺️',category:'look',tone:5,desc:'اقرأ اسم الصف والعمود وحدّد مكان البيت على الخريطة'},
 {id:'bead-palindrome',title:'عِقد رايح جاي',icon:'🌸',category:'think',tone:0,desc:'كمّل عِقد الخرز عشان يبقى نفس الترتيب من الناحيتين'},
 {id:'color-islands',title:'جزر الألوان',icon:'🎨',category:'think',tone:4,desc:'عدّ المجموعات المتوصّلة من لون معيّن، مش عدد المربعات'},
 {id:'see-through',title:'أشوف من وراه؟',icon:'🔎',category:'look',tone:2,desc:'اقرأ وصف الحاجة واختار اللي تقدر تشوف صورة واضحة من وراها'},
 {id:'pattern-runs',title:'بريد المربعات',icon:'📦',category:'count',tone:3,desc:'حوّل كل مجموعة مربعات جنب بعض لرسالة فيها اللون والعدد'},
 {id:'bouncing-ray',title:'شعاع بيخبط ويرجع',icon:'🌟',category:'think',tone:5,desc:'اتبع شعاع ماشي بالورب وشوف هيروح فين بعد ما يرجع من الحيطة'},
 {id:'elapsed-line',title:'عدّى كام دقيقة؟',icon:'⏰',category:'count',tone:3,desc:'حطّ علامة على شريط الوقت واحسب الفرق بين البداية والنهاية'},
 {id:'mail-carousel',title:'طابور العلب',icon:'📦',category:'think',tone:2,desc:'لفّ طابور العلب من الناحيتين وابعتهم بالترتيب بأقل لفّات'}
);
const B13_MAP=[[[1,0],[0,1],[1,1]],[[1,2],[0,1],[2,0]],[[2,3],[3,1],[1,2]]];
const B13_ROW=['أ','ب','ج','د'];
function b13Success(ctx,s){b8End(ctx,s);}
function b13ButtonRows(ctx){return b8All(ctx,'[data-b13-slot]');}
ENGINES['atlas-coordinate']=ctx=>{
 const {level:l,round:r}=ctx,n=l+2,[y,x]=B13_MAP[l][r];
 ctx.show('كل بيت له عنوان: حرف للصف ورقم للعمود. اضغط على البيت المطلوب.',`الصف ${B13_ROW[y]} · العمود ${ar(x+1)}`,`<div class="b13-atlas" dir="ltr" style="--gridcols:${n}"><span></span>${range(n).map(i=>`<span class="b13-map-axis">${ar(i+1)}</span>`).join('')}${range(n).map(j=>`<span class="b13-map-axis">${B13_ROW[j]}</span>${range(n).map(i=>`<button type="button" data-b13-slot="${j*n+i}" aria-label="الصف ${B13_ROW[j]}، العمود ${ar(i+1)}">${pic('🏠')}</button>`).join('')}`).join('')}</div>`);
 b13ButtonRows(ctx).forEach((b,i)=>b.onclick=()=>{if(i===y*n+x){b.classList.add('b13-found');b13Success(ctx,'لقيت العنوان!');}else{b.classList.add('b13-miss');ctx.nudge('اتبع الصف والعمود لحدّ ما يتقابلوا.');}});
};
const B13_BEADS=[['🌸','وردة','#e898bc'],['🌟','نجمة','#ffd674'],['🍃','ورقة','#a6db9f'],['💧','نقطة ميّه','#9cd8f5']];
const B13_BEAD_HALVES=[[[0,1],[1,0],[1,1]],[[0,1,2],[1,2,0],[2,0,1]],[[3,2,0,1],[1,2,1,3],[0,3,2,3]]];
function b13Necklace(l,r){const half=B13_BEAD_HALVES[l][r],target=half.concat(half.slice(0,l===0?half.length:-1).reverse()),gaps=[l===0?[3]:l===1?[0,3]:[0,4,5],l===0?[1]:l===1?[1,4]:[0,2,5],l===0?[2]:l===1?[0,3]:[1,2,6]][r];return {target,gaps,opts:l+2};}
const b13Bead=(i,cls='')=>i<0?'<span class="b13-blanc">؟</span>':`<span class="b13-bead ${cls}" style="--bead:${B13_BEADS[i][2]}">${pic(B13_BEADS[i][0])}</span>`;
ENGINES['bead-palindrome']=ctx=>{
 const {target,gaps,opts}=b13Necklace(ctx.level,ctx.round),state=target.map((x,i)=>gaps.includes(i)?-1:x);let at=gaps[0];
 ctx.show('من أي طرف تبدأ، العِقد لازم يقرا بنفس الترتيب. اختار خرزة للمكان اللي عليه إطار.', '', `<div class="b13-neck" dir="ltr"></div><div class="batch-controls b13-neck-opts">${range(opts).map(i=>`<button class="pill soft" type="button" data-bead="${i}" aria-label="${B13_BEADS[i][1]}">${b13Bead(i)}</button>`).join('')}</div><div class="batch-controls"><button class="pill" data-bead-check>اختبر العِقد</button><button class="pill soft" data-bead-reset>ابدأ من جديد</button></div>`);
 const line=ctx.area.querySelector('.b13-neck');function paint(){line.innerHTML=state.map((c,i)=>gaps.includes(i)?`<button type="button" data-b13-slot="${i}" aria-label="مكان ${ar(i+1)}: ${c<0?'فاضي':B13_BEADS[c][1]}" aria-pressed="${at===i}">${b13Bead(c)}</button>`:`<span class="b13-fixed" role="img" aria-label="${B13_BEADS[c][1]}">${b13Bead(c)}</span>`).join('');b13ButtonRows(ctx).forEach(b=>b.onclick=()=>{at=+b.dataset.b13Slot;paint();line.querySelector(`[data-b13-slot="${at}"]`).focus({preventScroll:true});});ctx.area.querySelector('[data-bead-check]').disabled=state.includes(-1);}
 b8All(ctx,'[data-bead]').forEach(b=>b.onclick=()=>{state[at]=+b.dataset.bead;at=gaps.find(i=>state[i]<0)??at;paint();ctx.note();});
 ctx.area.querySelector('[data-bead-reset]').onclick=()=>{gaps.forEach(i=>state[i]=-1);at=gaps[0];paint();ctx.note();};
 ctx.area.querySelector('[data-bead-check]').onclick=()=>state.every((x,i)=>x===target[i])?b13Success(ctx,'نفس ترتيب الخرز من الناحيتين!'):ctx.nudge('قارن كل خرزة بالخرزة اللي قصادها من الطرف التاني.');paint();
};
const B13_FLOOD=[
 [['011','021','222'],['000','112','122'],['022','011','011']],
 [['0013','0213','2233','2113'],['0122','0123','1123','0333'],['0133','0113','0223','2233']],
 [['00231','01131','02122','22330','23300'],['01331','01231','00221','13001','13311'],['00122','23122','23130','22230','01300']]
];
const B13_PAINT=[['وردي','#f0aecb','●'],['أخضر','#a9dbb6','▰'],['أصفر','#ffdc83','▲'],['سماوي','#9bc9f1','◆']];
const B13_ISLAND_TONES=[[0,1,2],[3,1,2],[3,2,0]];
function b13Islands(l,r){const tiles=[...B13_FLOOD[l][r].join('')].map(Number),n=l+3,c=B13_ISLAND_TONES[l][r],groups=[],seen=new Set();
 for(let i=0;i<tiles.length;i++){if(tiles[i]!==c||seen.has(i))continue;const part=[i];seen.add(i);for(const k of part)for(const j of [k%n?k-1:-1,k%n<n-1?k+1:-1,k-n,k+n])if(tiles[j]===c&&!seen.has(j)){seen.add(j);part.push(j);}groups.push(part);}
 return {tiles,n,c,groups};
}
ENGINES['color-islands']=ctx=>{
 const {tiles,n,c,groups}=b13Islands(ctx.level,ctx.round),marked=new Set();let revealed=false;
 ctx.show('المربّعات اللي بتلمس بعض من الجنب بتعمل جزيرة واحدة. دوس أي مربع من كل جزيرة عشان تعلّمها.',`علِّم جزر اللون ${B13_PAINT[c][0]} ${B13_PAINT[c][2]} بس. اللمسة من الركن مش كفاية.`,`<div class="b13-islands" dir="ltr" style="--gridcols:${n}">${tiles.map((i,k)=>`<button type="button" data-b13-slot="${k}" class="b13-pixel" style="--paint:${B13_PAINT[i][1]}" aria-label="${B13_PAINT[i][0]}، صف ${ar(Math.floor(k/n)+1)}، عمود ${ar(k%n+1)}" aria-pressed="false">${B13_PAINT[i][2]}</button>`).join('')}</div><p class="b13-island-count sub" role="status"></p><div class="batch-controls"><button class="pill" data-island-check>خلصت تعليم</button><button class="pill soft" data-island-reset>امسح العلامات</button></div>`);
 const slots=b13ButtonRows(ctx);function paint(){slots.forEach((b,i)=>{const g=groups.findIndex(set=>set.includes(i));b.setAttribute('aria-pressed',String(marked.has(g)));b.classList.toggle('b13-start',marked.has(g));b.classList.toggle('b13-ray-hint',revealed&&!marked.has(g)&&groups[g]?.[0]===i);});ctx.area.querySelector('.b13-island-count').textContent=`علّمت ${ar(marked.size)} جزيرة.`;}
 slots.forEach((b,i)=>b.onclick=()=>{const g=groups.findIndex(set=>set.includes(i));if(g<0){ctx.nudge('دي من لون تاني.');return;}if(marked.has(g))marked.delete(g);else marked.add(g);paint();ctx.note();});
 ctx.area.querySelector('[data-island-reset]').onclick=()=>{marked.clear();revealed=false;paint();ctx.note();};ctx.area.querySelector('[data-island-check]').onclick=()=>{if(marked.size===groups.length){b13Success(ctx,`لقيت الجزر كلها: ${ar(groups.length)}!`);return;}revealed=true;paint();ctx.nudge('لسّه فيه جزيرة تانية. حوّطنا مربع من كل جزيرة ناقصة.');};paint();
};
const B13_MATERIAL=[['زجاج شُبّاك نضيف','◫','أيوه، الصورة واضحة من وراه.'],['خشب','▤','الخشب بيحجب الصورة.'],['كوباية شفّافة','♜','أيوه، تقدر تشوف من خلال الجزء الشفّاف.'],['ورقة كرتون','▧','الكرتون بيغطّي الصورة.'],['ورقة نص شفّافة','░','النور بيعدّي، بس تفاصيل الصورة مش واضحة.'],['لوح بلاستيك شفّاف من غير لون','◇','البلاستيك الشفّاف الصافي بيخلّيك تشوف الصورة.'],['قماشة سميكة','▩','القماش السميك بيغطّي الصورة.'],['زجاج مُصنفَر','▨','شوية نور بيعدّوا، بس التفاصيل مش واضحة.'],['لوح معدن','▬','المعدن بيحجب الصورة.'],['ورقة شفّافة زي غلاف الدفتر','▱','في الجزء الشفّاف منها الصورة تفضل واضحة.']];
const B13_SEE=[[[0,1],[3,2],[1,5]],[[6,9,4],[0,4,8],[7,5,6]],[[4,8,0,7],[7,4,5,3],[8,9,4,6]]];
const b13ClearMaterial=i=>[0,2,5,9].includes(i);
ENGINES['see-through']=ctx=>{
 const set=B13_SEE[ctx.level][ctx.round];ctx.show('أنهي حاجة تخلّيك تشوف الرسمة اللي وراها بوضوح؟','بنختار حاجة شفّافة ونقدر نشوف من وراها.',cellList(set.map(i=>{const [name,icon]=B13_MATERIAL[i];return {label:name,html:`<span class="b13-swatch swatch-${i}">${icon}</span><strong>${name}</strong>`};}),'b13-material'));
 b8All(ctx,'[data-answer]').forEach((b,j)=>b.onclick=()=>{const i=set[j];if(b13ClearMaterial(i)){b.classList.add('is-good');b13Success(ctx,B13_MATERIAL[i][2]);}else{b.classList.add('is-bad');b.disabled=true;ctx.nudge(B13_MATERIAL[i][2]);}});
};
const B13_RUNS=[['001','1001','0111'],['001120','220011','100222'],['00333221','22001103','13330011']];
function b13Runs(s){const out=[];for(const ch of s){const last=out.at(-1);if(last?.c===+ch)last.n++;else out.push({c:+ch,n:1});}return out;}
const b13Pixel=i=>`<span class="b13-pixel" style="--paint:${B13_PAINT[i][1]}" role="img" aria-label="${B13_PAINT[i][0]}">${B13_PAINT[i][2]}</span>`;
ENGINES['pattern-runs']=ctx=>{
 const s=B13_RUNS[ctx.level][ctx.round],runs=b13Runs(s);let at=0,answer=[];
 ctx.show('اقرا من الشمال لليمين. كل مجموعة جنب بعض تبعت لونها وعددها.','لو اللون رجع بعد لون تاني، دي مجموعة جديدة.',`<div class="b13-run-track" dir="ltr">${[...s].map(b13Pixel).join('')}</div><p class="b13-run-line sub" role="status"></p><div class="batch-controls"><label class="b13-choose">اللون<select data-run-color>${B13_PAINT.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select></label><label class="b13-choose">العدد<select data-run-count>${[1,2,3,4].map(i=>`<option value="${i}">${ar(i)}</option>`).join('')}</select></label></div><div class="batch-controls"><button class="pill" data-run-add>ابعت المجموعة</button><button class="pill soft" data-run-reset>ابدأ من جديد</button></div>`);
 const track=b8All(ctx,'.b13-run-track .b13-pixel'),msg=ctx.area.querySelector('.b13-run-line'),color=ctx.area.querySelector('[data-run-color]'),num=ctx.area.querySelector('[data-run-count]'),add=ctx.area.querySelector('[data-run-add]');function paint(){let offset=0;for(let i=0;i<at;i++)offset+=runs[i].n;track.forEach((t,i)=>t.classList.toggle('b13-current',i===offset));msg.textContent=answer.length?answer.join('، ثم '):'ابدأ بالمربع اللي عليه إطار.';}
 add.onclick=()=>{const cur=runs[at];if(!cur)return;if(+color.value!==cur.c||+num.value!==cur.n){ctx.nudge('ابدأ من المربع اللي عليه إطار. كمل لحدّ ما اللون يتغيّر.');return;}answer.push(`${ar(cur.n)} ${B13_PAINT[cur.c][0]}`);at++;paint();if(at===runs.length){color.disabled=num.disabled=true;b13Success(ctx,'الرسالة وصلت بكل المجموعات!');}else ctx.note();};ctx.area.querySelector('[data-run-reset]').onclick=()=>{at=0;answer=[];color.value='0';num.value='1';paint();ctx.note();};paint();
};
const B13_RAYS=[[[0,1,1,-1,2],[2,1,-1,1,3],[1,0,-1,1,2]],[[3,1,-1,-1,4],[0,2,1,1,5],[1,2,1,-1,3]],[[1,4,1,-1,6],[4,3,-1,1,7],[2,4,1,-1,8]]];
function b13Ray(l,r){const n=l+3,[sx,sy,dx,dy,steps]=B13_RAYS[l][r];let x=sx,y=sy,a=dx,b=dy;const path=[[x,y]];for(let i=0;i<steps;i++){if(x+a<0||x+a>=n)a=-a;if(y+b<0||y+b>=n)b=-b;x+=a;y+=b;path.push([x,y]);}return {n,sx,sy,steps,dx,dy,x,y,path};}
ENGINES['bouncing-ray']=ctx=>{
 const {n,sx,sy,steps,dx,dy,x,y,path}=b13Ray(ctx.level,ctx.round);let shown=false;
 const angle={"1,1":45,"1,-1":-45,"-1,1":135,"-1,-1":-135}[`${dx},${dy}`];
 ctx.show('الشعاع ماشي بالورب. أول ما الخطوة تخرّجه من الحيطة، بيبدّل اتجاه الناحية دي. فين نقطة الوصول؟',`${ar(steps)} خطوات من النجمة. السهم بيورّيك الاتجاه الأول.`,`<div class="b13-ray" dir="ltr" style="--gridcols:${n}">${range(n*n).map(i=>{const px=i%n,py=Math.floor(i/n);return `<button type="button" data-b13-slot="${i}" aria-label="صف ${ar(py+1)}، عمود ${ar(px+1)}">${px===sx&&py===sy?`<span class="b13-ray-start">${pic('🌟')}<span style="transform:rotate(${angle}deg)" aria-hidden="true">➜</span></span>`:'·'}</button>`;}).join('')}</div><div class="batch-controls"><button class="pill soft" data-ray-hint>ورّيني أوّل خطوة</button></div>`);
 const slots=b13ButtonRows(ctx);slots.forEach((b,i)=>b.onclick=()=>{if(i===y*n+x){b.classList.add('b13-found');b13Success(ctx,'الشعاع وصل للنقطة دي!');}else{b.classList.add('b13-miss');ctx.nudge('عدّ الخطوات واحدة واحدة. عند الركن، الناحيتين ممكن يرجعوا.');}});
 ctx.area.querySelector('[data-ray-hint]').onclick=()=>{if(shown)return;shown=true;const [fx,fy]=path[1];slots[fy*n+fx].classList.add('b13-ray-hint');ctx.note('المربّع المحوّط هو أوّل خطوة. كمّل منها.');};
};
const B13_TIME=[[[1,3,5,1],[0,3,5,1],[2,5,5,1]],[[2,5,7,5],[1,6,7,5],[3,7,7,5]],[[2,8,10,5],[3,10,10,5],[1,10,10,5]]];
ENGINES['elapsed-line']=ctx=>{
 const [start,end,max,by]=B13_TIME[ctx.level][ctx.round];let marked=-1;const target=(end-start)*by,choices=[target+by,target,Math.max(0,target-by),target+2*by].filter((_,i)=>i<(ctx.level===0?3:4));choices.push(...choices.splice(0,(ctx.level+ctx.round)%choices.length));
 ctx.show('حُط علامة على وقت النهاية، وبعدها احسب الدقايق اللي عدّت من وقت البداية.',`البداية ${ar(start*by)} · النهاية ${ar(end*by)} دقيقة على الشريط`,`<div class="b13-time" dir="ltr" style="--gridcols:${max+1}">${range(max+1).map(i=>`<button type="button" data-b13-slot="${i}" class="${i===start?'b13-time-start':''}" aria-label="${ar(i*by)} دقيقة${i===start?'، البداية':''}">${ar(i*by)}</button>`).join('')}</div><p class="b13-time-status sub" role="status">اضغط وقت النهاية الأول.</p>${cellList(choices.map(x=>({label:`${ar(x)} دقيقة`,html:`<strong>${ar(x)}</strong><span>دقيقة</span>`})),'b13-time-answer')}`);
 const buttons=b8All(ctx,'[data-answer]'),ticks=b13ButtonRows(ctx);buttons.forEach(b=>b.disabled=true);ticks.forEach((b,i)=>b.onclick=()=>{marked=i;ticks.forEach((t,j)=>{t.classList.toggle('b13-found',j===i&&i===end);t.classList.toggle('b13-time-between',marked===end&&j>start&&j<end);});buttons.forEach(t=>t.disabled=i!==end);ctx.area.querySelector('.b13-time-status').textContent=i===end?`من ${ar(start*by)} لـ ${ar(end*by)}، بين كل علامتين ${ar(by)} دقيقة.`:'دي مش علامة النهاية. جرّب تاني.';ctx.note();});buttons.forEach((b,i)=>b.onclick=()=>{if(marked===end&&choices[i]===target){b.classList.add('is-good');b13Success(ctx,`عدّى ${ar(target)} دقيقة!`);}else ctx.nudge('احسب الخطوات بين العلامتين ووزوّد دقايق كل خطوة.');});
};
const B13_MAIL_PARCELS=[['🌸','ورد'],['🌟','نجوم'],['🍃','ورق'],['💧','ميّه'],['🍎','تفّاح'],['🥕','جزر']];
const B13_MAIL_GOAL=[[[1,0,2],[2,1,0],[1,2,0]],[[2,0,1,3],[3,1,2,0],[1,3,0,2]],[[3,1,4,2,0],[3,5,2,0,4,1],[2,4,0,5,1,3]]];
function b13Mail(l,r){const goal=B13_MAIL_GOAL[l][r],init=range(goal.length),state=[...init];let min=0;
 for(const p of goal){const i=state.indexOf(p);min+=Math.min(i,state.length-i);state.push(...state.splice(0,i));state.shift();}
 return {goal,init,limit:min+(2-l)};
}
function b13MailChip(i){return `<span class="b13-mail-chip" role="img" aria-label="${B13_MAIL_PARCELS[i][1]}">${pic(B13_MAIL_PARCELS[i][0])}</span>`;}
ENGINES['mail-carousel']=ctx=>{
 const {goal,init,limit}=b13Mail(ctx.level,ctx.round);let line=[...init],sent=0,used=0;
 ctx.show('العلب بتتِبعت من أول الطابور. لفّه يمين أو شمال عشان توصل العلبة الصح للأول.', 'اقرا طلبات البريد من الشمال لليمين.',`<div class="b13-mail-label sub">المطلوب بالترتيب</div><div class="b13-mail-goal" dir="ltr"></div><div class="b13-mail-label sub">الطابور دلوقتي</div><div class="b13-mail-line" dir="ltr"></div><div class="b13-mail-status sub" role="status"></div><div class="batch-controls" dir="ltr"><button class="pill soft" data-mail-left>لفّ شمال</button><button class="pill soft" data-mail-right>لفّ يمين</button></div><div class="batch-controls"><button class="pill" data-mail-send>ابعَت أول علبة</button><button class="pill soft" data-mail-reset>ابدأ من جديد</button></div>`);
 const g=ctx.area.querySelector('.b13-mail-goal'),q=ctx.area.querySelector('.b13-mail-line'),status=ctx.area.querySelector('.b13-mail-status'),left=ctx.area.querySelector('[data-mail-left]'),right=ctx.area.querySelector('[data-mail-right]');
 function paint(){g.innerHTML=goal.map((p,i)=>`<span class="${i<sent?'b13-mailed':i===sent?'b13-next-mail':''}">${b13MailChip(p)}${i<sent?'<small aria-label="اتعمل">✓</small>':''}</span>`).join('');q.innerHTML=line.map((p,i)=>`<span class="${i===0?'b13-next-mail':''}">${b13MailChip(p)}</span>`).join('');status.textContent=`فاضل ${ar(limit-used)} لفّات.`;left.disabled=right.disabled=line.length<2||used>=limit;}
 function turn(dir){if(line.length<2||used>=limit)return;if(dir===1)line.unshift(line.pop());else line.push(line.shift());used++;paint();ctx.note();if(used===limit&&line[0]!==goal[sent])ctx.nudge('اللفّات خلصت. ابدأ تاني وجرّب تلفّ من الناحية الأقرب.');}
 left.onclick=()=>turn(-1);right.onclick=()=>turn(1);
 ctx.area.querySelector('[data-mail-send]').onclick=()=>{if(line[0]!==goal[sent]){ctx.nudge('دي مش العلبة المطلوبة. خلّي العلبة اللي عليها إطار تيجي الأول.');return;}line.shift();sent++;paint();if(sent===goal.length)b13Success(ctx,'كل العلب وصلت بالترتيب!');else if(used===limit&&line[0]!==goal[sent])ctx.nudge('اللفّات خلصت. جرّب تلفّ من الناحية الأقرب المرة الجاية.');else ctx.note();};
 ctx.area.querySelector('[data-mail-reset]').onclick=()=>{line=[...init];sent=used=0;paint();ctx.note();};paint();
};


;

'use strict';
GAMES.push(
 {id:'first-letter-picture',title:'الصورة تبدأ بإيه؟',icon:'📚',category:'look',tone:2,desc:'اقرا أو اسمع من حدّ كبير اسم الصورة، ووصّلها بأول حرف'},
 {id:'tally-basket',title:'شُرَط على الدفتر',icon:'🔢',category:'count',tone:3,desc:'اقرأ علامات العدّ، وكل خط مَيل على أربعة يخليهم خمسة'},
 {id:'rule-machine',title:'ماكينة الأرقام',icon:'⚙️',category:'count',tone:5,desc:'بُصّ على الأرقام اللي دخلت وطلعت واعرف الماكينة بتعمل إيه'},
 {id:'shape-openings',title:'شبابيك جوّه الشكل',icon:'⭕',category:'look',tone:0,desc:'اكتشف الفتحات المقفولة من كل ناحية، وفرّق بينها وبين الفتحات اللي بتوصل لبرّه'},
 {id:'tables-for-two',title:'اتنين على كل ترابيزة',icon:'🌸',category:'count',tone:4,desc:'وزّع الأكواب اتنين اتنين وشوف هل هيفضل كوب لوحده'},
 {id:'flower-sets',title:'بوكيهات ببُطاقات',icon:'🌷',category:'think',tone:2,desc:'اعمل كل البوكيهات اللي فيها وردة من كل سلّة، من غير مكرّرات'}
);
const B14_LETTERS=[['🍎','تفّاحة',['ب','ت']],['🐱','قطّة',['ق','ك']],['🌟','نجمة',['ب','ن']],['🦋','فراشة',['ق','ف','م']],['🌙','هلال',['ح','ه','خ']],['📚','كُتُب',['ك','م','ب']],['⛺','خيمة',['ج','ح','خ','غ']],['🧀','جبنة',['ح','ج','ك','خ']],['🥁','طبلة',['ت','ظ','ض','ط']]];
function b14Choices(ctx,list,matches,fail,done){const buttons=b8All(ctx,'[data-answer]');buttons.forEach((b,i)=>b.onclick=()=>{if(matches(list[i])){b.classList.add('is-good');b8End(ctx,done(list[i]));}else{b.classList.add('is-bad');b.disabled=true;ctx.nudge(fail(list[i]));}});}
ENGINES['first-letter-picture']=ctx=>{
 const [icon,word,letters]=B14_LETTERS[ctx.level*3+ctx.round],ans=word[0];
 ctx.show('قول اسم الصورة مع حدّ كبير، وبعدين اختار أول حرف فيها.',`<span class="b14-hero-icon" role="img" aria-label="${word}">${pic(icon)}</span><button class="pill soft" data-first-reveal>ورّيني الاسم</button><b class="b14-first-word" hidden>${word}</b>`,cellList(letters.map(x=>({label:x,html:`<strong class="b14-letter">${x}</strong>`})),'b14-first'));
 const revealed=root.querySelector('.b14-first-word'),btn=root.querySelector('[data-first-reveal]');btn.onclick=()=>{revealed.hidden=false;btn.hidden=true;revealed.setAttribute('tabindex','-1');revealed.focus({preventScroll:true});};
 b14Choices(ctx,letters,x=>x===ans,()=>`قول «${word}» واحدة واحدة من الأول.`,()=>`${word} بتبدأ بحرف ${ans}!`);
};
const B14_TALLY=[[2,3,4],[5,7,8],[10,12,14]];
function b14TallyMark(n){const x=Array.from({length:Math.min(n,4)},(_,i)=>`<path d="M${7+i*9} 9v28"/>`).join('');return `<svg viewBox="0 0 42 46" class="b14-tally-icon" aria-hidden="true"><g stroke="#584070" stroke-width="3.5" stroke-linecap="round" fill="none">${x}${n===5?'<path d="M3 32L38 11" stroke="#a14b7d"/>':''}</g></svg>`;}
function b14Tally(l,r){const n=B14_TALLY[l][r],set=[n,n+1,n-1,n+2].slice(0,l+2),shift=(l+r+1)%set.length;return {n,options:[...set.slice(shift),...set.slice(0,shift)],groups:[...range(Math.floor(n/5)).map(()=>5),...(n%5?[n%5]:[])]};}
ENGINES['tally-basket']=ctx=>{
 const {n,options,groups}=b14Tally(ctx.level,ctx.round);
 ctx.show('عدّ علامات الدفتر. أربع شُرَط واقفة وخط مايل عليهم يعني خمسة.', '',`<div dir="ltr" class="b14-tally-row">${groups.map((g,i)=>`<span role="img" aria-label="مجموعة ${ar(i+1)}، ${ar(Math.min(g,4))} خطوط واقفة${g===5?' وخط مايل':''}">${b14TallyMark(g)}</span>`).join('')}</div>${cellList(options.map(x=>({label:ar(x),html:`<strong>${ar(x)}</strong>`})))}`);
 b14Choices(ctx,options,x=>x===n,()=> 'عدّ المجموعة اللي عليها خط مايل خمسة، وبعدها كمّل الشُرَط لوحدها.',()=> `العلامات كلها ${ar(n)}!`);
};
const B14_RULES=[
 ['زوّد واحد',n=>n+1],['زوّد اتنين',n=>n+2],['قلّل واحد',n=>n-1],['ضاعف العدد',n=>n*2],['زوّد تلاتة',n=>n+3],['قلّل اتنين',n=>n-2],['ضاعف وزوّد واحد',n=>2*n+1],['ضاعف وقلّل واحد',n=>2*n-1],['ضاعف وزوّد اتنين',n=>2*n+2]];
const B14_RULE_OPTIONS=[[[1,0],[2,1],[2,0]],[[3,0,4],[1,4,3],[2,4,5]],[[3,6,0,7],[6,5,7,8],[7,8,6,3]]];
function b14Rule(l,r){const target=l*3+r,base=3+(r+l)%3,samples=[base,base+2,...(l===2?[base+3]:[])];return {target,samples,query:base+4,options:B14_RULE_OPTIONS[l][r]};}
ENGINES['rule-machine']=ctx=>{
 const {target,samples,query,options}=b14Rule(ctx.level,ctx.round),f=B14_RULES[target][1];
 ctx.show('الماكينة بتعمل نفس الحركة مع كل رقم. اعرف الحركة من الأمثلة، وقل لنا هي إيه.',`لو دخّلنا ${ar(query)}، الماكينة هتعمل فيه نفس الحركة.`,`<div class="b14-machine" dir="rtl">${samples.map(x=>`<div><span>دخل <b>${ar(x)}</b></span><i aria-hidden="true">←</i><span>طلع <b>${ar(f(x))}</b></span></div>`).join('')}</div>${cellList(options.map(i=>({label:B14_RULES[i][0],html:`<strong>${B14_RULES[i][0]}</strong>`})),'b14-rule-answer')}`);
 b14Choices(ctx,options,i=>i===target,()=> 'جرّب الحركة على كل رقم دخل. لازم تدي نفس الرقم اللي طلع كل مرّة.',()=> `صح! لو دخل ${ar(query)}، هيطلع ${ar(f(query))}.`);
};
const B14_HOLES=[
 [[['ring'],1],[['solid','cut'],0],[['ring','ring'],2]],
 [[['cut','ring','ring'],2],[['ring','cut','solid'],1],[['ring','cut','ring','ring'],3]],
 [[['double','cut','ring'],3],[['double','double','cut'],4],[['ring','double','solid','ring','ring'],5]]
];
function b14Opening(kind,i){const fill=['#a6d9d3','#f8c4cc','#cbb7f7','#b7d7ff','#ffd7a0'][i%5];const path={ring:'M45 2a43 43 0 1 0 0 86 43 43 0 1 0 0-86M45 26a19 19 0 1 1 0 38 19 19 0 1 1 0-38',double:'M16 2H74Q88 2 88 16v58q0 14-14 14H16Q2 88 2 74V16Q2 2 16 2M45 13a13 13 0 1 1 0 26 13 13 0 1 1 0-26M45 50a13 13 0 1 1 0 26 13 13 0 1 1 0-26',solid:'M45 2a43 43 0 1 0 0 86 43 43 0 1 0 0-86',cut:'M48 2a43 43 0 1 0 40 47H65a21 21 0 1 1-17-24z'}[kind];return `<svg viewBox="0 0 90 90" role="img" aria-label="${{ring:'شكل بيحُوط فتحة',double:'شكل بيحُوط فتحتين',solid:'شكل مليان',cut:'فراغه مفتوح على برّه'}[kind]}"><path fill="${fill}" stroke="#63497d" stroke-width="2" fill-rule="evenodd" d="${path}"/></svg>`;}
ENGINES['shape-openings']=ctx=>{
 const [shapes,n]=B14_HOLES[ctx.level][ctx.round],list=[n,n+1,Math.max(0,n-1),n+2].filter((x,i,a)=>a.indexOf(x)===i).slice(0,ctx.level+2);list.push(list.shift());
 ctx.show('عدّ كل فتحة الشكل حاوطها من كل ناحية. الفراغ المفتوح لبرّه ما يتحسبش.', '',`<div class="b14-doors">${shapes.map(b14Opening).join('')}</div>${cellList(list.map(i=>({label:ar(i),html:`<strong>${ar(i)}</strong>`})))}`);
 b14Choices(ctx,list,i=>i===n,()=> 'لو تقدر تخرج من الفتحة لبرّه من غير ما تعدّي فوق الشكل، ما تحسبهاش.',()=> `عدد الفتحات المقفولة ${ar(n)}!`);
};
const B14_PAIR_COUNT=[[4,3,5],[6,7,8],[9,12,11]];
ENGINES['tables-for-two']=ctx=>{
 const n=B14_PAIR_COUNT[ctx.level][ctx.round];let grouped=0;
 ctx.show('كل ترابيزة تشيل كوبين. اختار تركّب الترابيزات لحدّ ما يفضل كوب أو ميفضلش.', '',`<div class="b14-pairs" role="status"></div><div class="batch-controls"><button class="pill soft" data-pair-add>حط كوبين سوا</button><button class="pill soft" data-pair-reset>ابدأ من جديد</button></div>${cellList([{label:'مفيش كوب لوحده',html:'<strong>مفيش كوب لوحده</strong>'},{label:'فيه كوب لوحده',html:'<strong>فيه كوب لوحده</strong>'}],'b14-pair-answer')}`);
 const area=ctx.area.querySelector('.b14-pairs'),add=ctx.area.querySelector('[data-pair-add]'),opts=b8All(ctx,'[data-answer]');
 function paint(){const left=n-2*grouped;area.innerHTML=`<div class="b14-table-collection" aria-label="${ar(grouped)} ترابيزات">${range(grouped).map(()=>`<span class="b14-table">${pic('☕')}${pic('☕')}</span>`).join('')}</div><div class="b14-cups" aria-label="${ar(left)} أكواب برّه الترابيزات">${left?range(left).map(()=>pic('☕')).join(''):'مفيش أكواب برّه الترابيزات.'}</div>`;add.disabled=left<2;opts.forEach(b=>b.disabled=left>=2);}
 add.onclick=()=>{if(n-2*grouped>=2){grouped++;paint();ctx.note();}};ctx.area.querySelector('[data-pair-reset]').onclick=()=>{grouped=0;paint();ctx.note();};opts.forEach((b,i)=>b.onclick=()=>{if(i===n%2){b.classList.add('is-good');b8End(ctx,n%2?'كوب واحد فضل برّه. العدد فردي.':'كل الأكواب اتجمّعت اتنين اتنين. العدد زوجي.');}else ctx.nudge('بُصّ على الأكواب اللي برّه الترابيزات.');});paint();
};
const B14_FLOWERS_LEFT=[['🌷','توليب'],['🌻','عبّاد الشمس'],['🌹','وردة حمرا']];
const B14_FLOWERS_RIGHT=[['🌸','زهرة وردي'],['🌼','زهرة صفرا'],['🌺','زهرة كركديه']];
const B14_SET_SIZES=[[[1,2],[2,1],[2,2]],[[2,2],[2,3],[3,2]],[[3,2],[2,3],[3,3]]];
ENGINES['flower-sets']=ctx=>{
 const [a,b]=B14_SET_SIZES[ctx.level][ctx.round],ls=B14_FLOWERS_LEFT.slice(0,a),rs=B14_FLOWERS_RIGHT.slice(0,b),picked=new Set();let left=-1,right=-1;
 function flower([icon,name],i,side){return `<button data-${side}-flower="${i}" type="button" aria-label="${name}" aria-pressed="false">${pic(icon)}</button>`;}
 ctx.show('اعمل كل البوكيهات: اختار وردة من السلّة الأولى ووردة من التانية. كل زوج مرّة واحدة.', '',`<div class="b14-baskets"><div><b>سلّة ١</b>${ls.map((x,i)=>flower(x,i,'left')).join('')}</div><div><b>سلّة ٢</b>${rs.map((x,i)=>flower(x,i,'right')).join('')}</div></div><div class="batch-controls"><button class="pill" data-flower-add>اعمِل البوكيه</button><button class="pill soft" data-flower-reset>ابدأ من جديد</button></div><p class="b14-bouquet-status sub" role="status"></p><div class="b14-bouquets"></div>`);
 const add=ctx.area.querySelector('[data-flower-add]'),lefts=b8All(ctx,'[data-left-flower]'),rights=b8All(ctx,'[data-right-flower]');function paint(){add.disabled=left<0||right<0;lefts.forEach((x,i)=>x.setAttribute('aria-pressed',String(i===left)));rights.forEach((x,i)=>x.setAttribute('aria-pressed',String(i===right)));ctx.area.querySelector('.b14-bouquet-status').textContent=`عملت ${ar(picked.size)} من ${ar(a*b)} بوكيهات.`;ctx.area.querySelector('.b14-bouquets').innerHTML=[...picked].map(k=>`<span role="img" aria-label="${ls[Math.floor(k/b)][1]} و${rs[k%b][1]}">${pic(ls[Math.floor(k/b)][0])}${pic(rs[k%b][0])}</span>`).join('');}
 lefts.forEach((button,i)=>button.onclick=()=>{left=i;paint();ctx.note();});rights.forEach((button,i)=>button.onclick=()=>{right=i;paint();ctx.note();});add.onclick=()=>{if(left<0||right<0)return;const k=left*b+right;if(picked.has(k)){ctx.nudge('عملنا البوكيه ده. بدّل وردة واحدة عشان يبقى جديد.');return;}picked.add(k);paint();if(picked.size===a*b)b8End(ctx,'عملت كل البوكيهات من غير تكرار!');else ctx.note();};
 ctx.area.querySelector('[data-flower-reset]').onclick=()=>{left=right=-1;picked.clear();paint();ctx.note();};paint();
};


;

'use strict';
GAMES.push(
 {id:'gear-neighbors',title:'التروس بتلفّ إزّاي؟',icon:'⚙️',category:'think',tone:5,desc:'اتبع التروس اللي جنب بعض واعرف اتجاه آخر ترس'},
 {id:'star-chance',title:'أنهي كيس فرصته أكبر؟',icon:'🌟',category:'count',tone:3,desc:'قارن فرصة تطلّع نجمة من كل كيس من غير ما تبُصّ'},
 {id:'number-roof',title:'سقف الأرقام',icon:'🏠',category:'count',tone:0,desc:'اجمع كل رقمين جنب بعض عشان تبني السقف ولحدّ القمّة'},
 {id:'puppet-right',title:'يمين الدبدوب',icon:'🧸',category:'look',tone:4,desc:'اختار إيد الدبدوب اليمين أو الشمال حسب الاتجاه اللي باصص له'},
 {id:'window-view',title:'فين شايف الشُبّاك؟',icon:'🔎',category:'look',tone:2,desc:'شوف من أنهي مكان تقدر تبُصّ للشُبّاك في خط مستقيم من غير حواجز'},
 {id:'box-net',title:'وشوش من ورقة واحدة',icon:'🧊',category:'think',tone:5,desc:'اتخيّل طيّ الورقة لمكعّب. اختار المربّع اللي هيبقى عكس الوش المحدّد'},
 {id:'two-switch-rule',title:'لمبة بشرطين',icon:'💡',category:'think',tone:3,desc:'شغّل مفتاح أو اتنين حسب الشرط، وشوف اللمبة هتنور ولا لأ'},
 {id:'sentence-marks',title:'علامة آخر الكلام',icon:'📚',category:'look',tone:0,desc:'اختار النقطة أو علامة السؤال أو علامة التعجّب حسب معنى الجملة'},
 {id:'family-tree',title:'شجرة عيلة الحكايات',icon:'🌳',category:'think',tone:2,desc:'بُصّ على شجرة العيلة الخيالية واعرف صلة الشخصيات ببعض'},
 {id:'tone-texture',title:'صوت ناعم ولا مُزنزن؟',icon:'🎵',category:'listen',tone:4,desc:'قارن طابع نغمتين على نفس الدرجة، أو قارن شكل الموجة من غير صوت'}
);
const B15_GEARS=[[[2,0],[3,1],[2,1]],[[3,0],[4,1],[5,0]],[[6,1],[5,1],[6,0]]];
const B15_SPIN=['مع عقارب الساعة','عكس عقارب الساعة'];
const b15SpinIcon=i=>i===0?'↻':'↺';
function b15Gear(l,r){const [n,start]=B15_GEARS[l][r];return {n,start,target:(start+n-1)%2,options:(r+l)%2?[0,1]:[1,0]};}
const b15GearSvg=`<svg viewBox="0 0 44 44" aria-hidden="true"><path fill="currentColor" d="m18 2-2 6-4 2-6-2-4 7 5 4v6l-5 4 4 7 6-2 4 2 2 6h8l2-6 4-2 6 2 4-7-5-4v-6l5-4-4-7-6 2-4-2-2-6z"/><circle cx="22" cy="22" r="8" fill="#fff9ff"/></svg>`;
ENGINES['gear-neighbors']=ctx=>{
 const {n,start,target,options}=b15Gear(ctx.level,ctx.round);
 ctx.show('كل ترس بيلفّ عكس اللي جنبه. شوف الترس الأول، واعرف آخر ترس هيلفّ فين.',`الأول ${B15_SPIN[start]} ${b15SpinIcon(start)}`,`<div class="b15-gears" dir="ltr">${range(n).map(i=>`<span style="--gear:${i%2?'#70a6b2':'#a078c0'}" aria-label="الترس ${ar(i+1)}">${b15GearSvg}<b>${i===0?b15SpinIcon(start):i===n-1?'؟':'·'}</b></span>`).join('')}</div>${cellList(options.map(i=>({label:B15_SPIN[i],html:`<b>${b15SpinIcon(i)}</b><strong>${B15_SPIN[i]}</strong>`})),'b15-spin-choices')}`);
 b14Choices(ctx,options,i=>i===target,()=> 'بُصّ على كل ترسين جنب بعض. كل مرة بدّل اتجاه السهم.',i=>`آخر ترس ${B15_SPIN[i]}!`);
};
const B15_CHANCE=[[[[1,3],[2,3]],[[3,4],[1,4]],[[2,4],[3,4]]],[[[2,4],[1,3]],[[2,5],[3,5]],[[3,8],[2,4]]],[[[3,6],[4,6],[3,4]],[[4,7],[3,5],[2,6]],[[3,7],[2,8],[4,8]]]];
function b15Chance(l,r){const set=B15_CHANCE[l][r];return {set,winner:set.reduce((best,[k,n],i)=>k*set[best][1]>set[best][0]*n?i:best,0)};}
ENGINES['star-chance']=ctx=>{
 const {set,winner}=b15Chance(ctx.level,ctx.round);
 ctx.show('لو سحبت شكل من غير ما تبصّ، وكل شكل له نفس الفرصة جوّه كيسه، أنهي كيس فرصته أكبر يطلّع نجمة؟','قارن النجوم بالنسبة لكل الأشكال جوّه كل كيس.',cellList(set.map(([stars,n],i)=>({label:`الكيس ${ar(i+1)}: ${ar(stars)} نجوم من ${ar(n)} أشكال`,html:`<span class="b15-bag-faces" aria-hidden="true">${range(n).map(j=>j<stars?'★':'●').map((x,j)=>`<i class="${j<stars?'bstar':'bdot'}">${x}</i>`).join('')}</span><strong>${ar(stars)} من ${ar(n)}</strong>`})),'b15-bags'));
 b8All(ctx,'[data-answer]').forEach((b,i)=>b.onclick=()=>{if(i===winner){b.classList.add('is-good');b8End(ctx,'الكيس ده فيه أكبر نصيب للنجوم! وده مش معناه إن النجمة مضمونة.');}else{b.classList.add('is-bad');b.disabled=true;ctx.nudge('ممكن كيس فيه نجوم كتير، بس فيه دواير أكتر كمان. قارن الكل.');}});
};
const B15_ROOFS=[[[1,2],[2,2],[2,3]],[[1,2,2],[2,3,1],[2,1,4]],[[1,2,1,2],[3,1,2,1],[1,2,2,3]]];
function b15Roof(l,r){const levels=[B15_ROOFS[l][r]];while(levels.at(-1).length>1){const row=levels.at(-1);levels.push(row.slice(1).map((x,i)=>row[i]+x));}return levels;}
ENGINES['number-roof']=ctx=>{
 const levels=b15Roof(ctx.level,ctx.round);let row=1,col=0;
 ctx.show('كل طوبة فوق تساوي مجموع الطوبتين اللي تحتها. ابدأ من الصف اللي فوق القاعدة.', '',`<div class="b15-roof" dir="ltr"></div><div class="b15-roof-control"></div>`);
 const image=ctx.area.querySelector('.b15-roof'),control=ctx.area.querySelector('.b15-roof-control');
 function paint(){image.innerHTML=[...levels].reverse().map((xs,j)=>{const k=levels.length-1-j;return `<div>${xs.map((x,i)=>{const complete=k<row||(k===row&&i<col),active=row===k&&col===i,member=k===row-1&&(i===col||i===col+1);return `<span class="${active?'active':member?'member':''}" aria-label="${complete?ar(x):'فاضي'}">${complete?ar(x):'؟'}</span>`;}).join('')}</div>`;}).join('');if(row>=levels.length)return;
  const n=levels[row][col],opts=[n,n-1,n+1];opts.push(...opts.splice(0,(row+col+ctx.round)%3));control.innerHTML=cellList(opts.map(x=>({label:ar(x),html:`<strong>${ar(x)}</strong>`})));b8All(ctx,'[data-answer]').forEach((btn,i)=>btn.onclick=()=>{if(opts[i]!==n){ctx.nudge('اجمع الطوبتين اللي تحت والمُحوّطين.');return;}col++;if(col>=levels[row].length){row++;col=0;}paint();if(row>=levels.length)b8End(ctx,'وصلت للقمّة!');else {ctx.note();control.querySelector('[data-answer]')?.focus({preventScroll:true});}});
 }paint();
};
const B15_PUPPET=[[[0,1],[1,0],[0,0]],[[1,1],[0,0],[1,0]],[[0,1],[1,1],[0,0]]]; // facing: 0 away, 1 facing the player; right hand flag
const b15Puppet=(l,r)=>{const [faces,right]=B15_PUPPET[l][r];return {faces,right,index:faces===right?0:1};};
function b15PuppetArt(facing){return `<svg viewBox="0 0 210 120" aria-hidden="true"><g stroke="#79456e" stroke-width="3" stroke-linejoin="round"><path d="M83 65Q48 69 24 59l-9 11q3 8 13 9l45-1M127 65q36 4 59-6l9 11q-3 8-13 9l-45-1" fill="#deac93"/><path d="M83 75h44q13 19 7 31-11 9-29 8-19 0-29-8-4-14 7-31z" fill="#deac93"/><circle cx="76" cy="21" r="16" fill="#d09b86"/><circle cx="134" cy="21" r="16" fill="#d09b86"/><ellipse cx="105" cy="49" rx="39" ry="35" fill="#e1ad95"/>${facing?'<ellipse cx="105" cy="64" rx="18" ry="13" fill="#ffe2cd"/><circle cx="91" cy="46" r="3" fill="#51355c"/><circle cx="119" cy="46" r="3" fill="#51355c"/><path d="M100 59h10l-5 5z" fill="#9a647a"/>':'<path d="M90 40q15-9 30 0" fill="none" stroke="#ad776d"/>'}</g></svg>`;}
ENGINES['puppet-right']=ctx=>{
 const {faces,right,index}=b15Puppet(ctx.level,ctx.round);
 ctx.show(`اختار إيد الدبدوب ${right?'اليمين':'الشمال'}.`,faces?'هو باصص ناحيتك. يمينه هيبقى عكس يمينك.':'هو مُدّيلك ضهره. يمينه في نفس ناحية يمينك.',`<div class="b15-puppet">${b15PuppetArt(faces)}</div><div class="batch-controls b15-puppet-choices" dir="ltr"><button class="pill soft" data-puppet="0">الإيد على شمال الشاشة</button><button class="pill soft" data-puppet="1">الإيد على يمين الشاشة</button></div>`);
 b8All(ctx,'[data-puppet]').forEach((b,i)=>b.onclick=()=>{if(i===index)b8End(ctx,`دي إيد الدبدوب ${right?'اليمين':'الشمال'}.`);else ctx.nudge(faces?'لما يبصّ لك، الناحيتين بيبدّلوا بالنسبة لك.':'لما يكون ضهره ليك، نفس ناحيتك هي ناحيته.');});
};
const B15_VIEW=[
 [ ['.W.','...','ab.'], ['W..','.#.','a.b'], ['..W','.#.','a.b'] ],
 [ ['..W.','...#','.a..','b.cd'], ['.W..','..#.','..#.','.abc'], ['.W..','....','#.#.','.abc'] ],
 [ ['W....','...#.','.#...','..#..','a.bcd'], ['...W.','....#','.#...','..#..','a.bcd'], ['W....','.....','..#..','.....','ab.cd'] ]
];
function b15View(l,r){const lines=B15_VIEW[l][r],n=lines.length,tiles=lines.join(''),window=tiles.indexOf('W'),seats=[...tiles].map((c,i)=>/[a-d]/.test(c)?i:-1).filter(i=>i>=0),ok=seats.filter(i=>{const x=i%n,y=Math.floor(i/n),tx=window%n,ty=Math.floor(window/n),dx=Math.sign(tx-x),dy=Math.sign(ty-y);if(x!==tx&&y!==ty&&Math.abs(x-tx)!==Math.abs(y-ty))return false;let px=x,py=y;while(px!==tx||py!==ty){px+=dx;py+=dy;if(tiles[py*n+px]==='#')return false;}return true;});return {n,tiles,seats,ok};}
ENGINES['window-view']=ctx=>{
 const {n,tiles,seats,ok}=b15View(ctx.level,ctx.round);const names=['أ','ب','ج','د'];let selected=new Set();
 ctx.show('من أنهي كرسي شايف الشُبّاك؟ اختار كل الكراسي اللي لها خط مستقيم من غير حيطة.', 'خط بالطول، أو بالعرض، أو بالورب زي المربّعات.',`<div class="b15-view" dir="ltr" style="--b15:${n}">${[...tiles].map((c,i)=>seats.includes(i)?`<button type="button" data-view-seat="${i}" aria-label="كرسي ${names[seats.indexOf(i)]}" aria-pressed="false">${names[seats.indexOf(i)]}</button>`:`<span class="${c==='#'?'wall':c==='W'?'window':''}" role="img" aria-label="${c==='#'?'حيطة':c==='W'?'شُبّاك':'أرض فاضية'}">${c==='#'?'▩':c==='W'?'◫':'·'}</span>`).join('')}</div><div class="batch-controls"><button class="pill" data-view-check>اختبر الكراسي</button><button class="pill soft" data-view-clear>امسح الاختيار</button></div>`);
 const buttons=b8All(ctx,'[data-view-seat]'),check=ctx.area.querySelector('[data-view-check]');function paint(){buttons.forEach(b=>b.setAttribute('aria-pressed',String(selected.has(+b.dataset.viewSeat))));}
 buttons.forEach(b=>b.onclick=()=>{const i=+b.dataset.viewSeat;if(selected.has(i))selected.delete(i);else selected.add(i);paint();ctx.note();});check.onclick=()=>selected.size===ok.length&&ok.every(i=>selected.has(i))?b8End(ctx,'اخترت الكراسي اللي شايفة الشُبّاك.'):ctx.nudge('امشِ بعينك من الكرسي للشباك. لو قابلت حيطة أو الخط اتعوج، ما تختارش الكرسي.');ctx.area.querySelector('[data-view-clear]').onclick=()=>{selected.clear();paint();ctx.note();};paint();
};
const B15_NETS=[['.a..','bcde','.f..'],['.a..','.b..','cde.','..f.'],['.a.','bcd','.e.','.f.']];
const B15_NET_ASK=[['a','b','c'],['b','d','f'],['a','c','d']];
const B15_SIGNS=['●','✿','▲','◆','★','♥'];
function b15Net(l,r){const raw=B15_NETS[l],w=raw[0].length,h=raw.length;const grid=raw.join(''),at=grid.indexOf('a');const axes=new Map([[at,[[1,0,0],[0,1,0],[0,0,1]]]]),queue=[at],neg=a=>a.map(x=>-x);const ask=grid.indexOf(B15_NET_ASK[l][r]);
 while(queue.length){const i=queue.shift(),[u,v,n]=axes.get(i),x=i%w,y=Math.floor(i/w);const next=[[x<w-1?i+1:-1,[neg(n),v,u]],[x>0?i-1:-1,[n,v,neg(u)]],[y<h-1?i+w:-1,[u,neg(n),v]],[y>0?i-w:-1,[u,n,neg(v)]]];for(const [j,face] of next)if(j>=0&&grid[j]!=='.'&&!axes.has(j)){axes.set(j,face);queue.push(j);}}
 const [opposite]=[...axes].find(([,face])=>face[2].join()===neg(axes.get(ask)[2]).join())||[];return {grid,w,ask,opposite,normals:[...axes.values()].map(x=>x[2].join())};}
ENGINES['box-net']=ctx=>{
 const {grid,w,ask,opposite}=b15Net(ctx.level,ctx.round);
 ctx.show('لما تطوي الورقة على الخطوط وتعمل مكعّب، أنهي وش هيبقى قصاد الوش الملوّن؟','الوش اللي قصاده مش هيلمس حوافّه.',`<div class="b15-net" dir="ltr" style="--b15:${w}">${[...grid].map((c,i)=>c==='.'?'<span aria-hidden="true"></span>':i===ask?`<strong aria-label="الوش الملوّن ${c}">${B15_SIGNS[c.charCodeAt(0)-97]}</strong>`:`<button data-net="${i}" aria-label="${c.toUpperCase()}">${B15_SIGNS[c.charCodeAt(0)-97]}</button>`).join('')}</div>`);
 b8All(ctx,'[data-net]').forEach(b=>b.onclick=()=>{if(+b.dataset.net===opposite){b.classList.add('is-good');b8End(ctx,'الوشّين دول قصاد بعض بعد الطيّ.');}else{b.classList.add('is-bad');b.disabled=true;ctx.nudge('تخيّل إن الأوجه بتتقفّل واحدة واحدة حوالين المكعّب.');}});
};
const B15_LOGIC=[[[1,'and',1],[2,'and',0],[2,'and',2]],[[2,'or',0],[2,'or',1],[2,'or',2]],[[2,'one',2],[2,'one',0],[2,'one',1]]];
const B15_CONDITION={and:'كل المفاتيح شغّالة',or:'مفتاح واحد على الأقل شغّال',one:'مفتاح واحد بس شغّال'};
function b15Logic(l,r){const [n,rule,mode]=B15_LOGIC[l][r];const bitsets=n===1?[mode]:mode===2?[3]:mode===0?[0]:[2];return {n,rule,bitsets,target:rule==='and'?mode===n:rule==='or'?mode>0:mode===1};}
ENGINES['two-switch-rule']=ctx=>{
 const {n,rule,bitsets,target}=b15Logic(ctx.level,ctx.round),wanted=bitsets[0];let state=0;
 const labelOn='هتنور',labelOff='هتفضل مطفيّة';
 ctx.show(`شرط اللمبة: تنور لما يكون ${B15_CONDITION[rule]}.`,wanted===0?'سيب المفاتيح مقفولة، وخمّن النتيجة.':wanted===3?'شغّل المفتاحين، وخمّن النتيجة.':`شغّل المفتاح ${n===1?'الوحيد':'اللي عليه مثلّث بس'}، وخمّن النتيجة.`,`<div class="b15-lamp" aria-hidden="true"><svg viewBox="0 0 60 60"><path d="M20 40c0-7-8-12-8-21a18 18 0 0 1 36 0c0 9-8 14-8 21zm2 6h16m-13 6h10" fill="#f3dfff" stroke="#7e5991" stroke-width="3" stroke-linecap="round"/></svg></div><div class="b15-switches">${range(n).map(i=>`<button class="pill soft" data-lamp-switch="${i}" aria-pressed="false">${i?'▲ مثلّث':'● دايرة'}</button>`).join('')}</div><p class="sub b15-switch-text" role="status"></p>${cellList([{label:labelOff,html:`<strong>${labelOff}</strong>`},{label:labelOn,html:`<strong>${labelOn}</strong>`}])}`);
 const switches=b8All(ctx,'[data-lamp-switch]'),status=ctx.area.querySelector('.b15-switch-text');
 function paint(){switches.forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(state&(1<<i)))));status.textContent=switches.map((b,i)=>`${i?'المثلّث':'الدايرة'} ${state&(1<<i)?'شغّال':'مقفول'}`).join(' • ');}
 switches.forEach((b,i)=>b.onclick=()=>{state^=1<<i;paint();ctx.note();});b8All(ctx,'[data-answer]').forEach((btn,i)=>btn.onclick=()=>{if(state!==wanted){ctx.nudge('ظبّط المفاتيح زي المكتوب قبل ما تختار.');return;}if(Boolean(i)!==target){ctx.nudge(`بُصّ على الشرط: ${B15_CONDITION[rule]}.`);return;}ctx.area.querySelector('.b15-lamp').classList.toggle('lit',target);b8End(ctx,`صح، اللمبة ${target?labelOn:labelOff}.`);});paint();
};
const B15_PUNCT=['.','؟','!'];
const B15_LINES=[ [['القطة نامت',0],['فين الكورة',1],['ياااه، دي نجمة كبيرة أوي',2]], [['هوّ إحنا هنمشي إمتى',1],['أنا خلّصت الرسمة',0],['برافو يا أبطال',2]], [['يا سلام، رسمك حلو أوي',2],['هوّ ده صوت المطر',1],['سمعت صوت المطر',0]] ];
ENGINES['sentence-marks']=ctx=>{
 const [line,answer]=B15_LINES[ctx.level][ctx.round],labels=['نقطة','علامة سؤال','علامة تعجّب'];const options=shuffled([0,1,2]);
 ctx.show('أنهي علامة تنفع في آخر الكلام؟','النقطة في آخر جملة عاديّة، والسؤال بيستنى إجابة، والتعجّب فيه دهشة أو حماس.',`<div class="b15-sentence" dir="rtl">${esc(line)}<span aria-label="مكان العلامة">ـ</span></div>${cellList(options.map(i=>({label:labels[i],html:`<b>${B15_PUNCT[i]}</b><strong>${labels[i]}</strong>`})),'b15-punctuation')}`);
 b14Choices(ctx,options,i=>i===answer,()=> 'جرّب تقراها بصوتك وتسمع: كلام عادي، ولا سؤال، ولا تعجّب؟',i=>`هي دي ${labels[i]}.`);
};
const B15_QUERIES=[
 [['مين أمّ ليلى؟','مريم',['ليلى','مريم','ريم']],['مين أخو ليلى؟','زياد',['عمر','رامي','زياد']],['مين بنت عمر؟','ريم',['ريم','ليلى','مريم']]],
 [['مين خال زياد؟','عمر',['رامي','عمر','زياد']],['مين عمّ رامي في الشجرة؟','مفيش أخ لأبوه',['زياد','مفيش أخ لأبوه','عمر']],['مين عمّة ريم؟','مريم',['مريم','ليلى','ريم']]],
 [['مين ابن خال ليلى؟','رامي',['رامي','زياد','عمر']],['مين حفيدة نوال وأخت رامي؟','ريم',['ليلى','ريم','زياد']],['مين بنت عمّة ريم؟','ليلى',['مريم','ليلى','ريم']]]
];
ENGINES['family-tree']=ctx=>{
 const [question,answer,options]=B15_QUERIES[ctx.level][ctx.round];
 ctx.show(question,'كل فرع نازل من الأمّ أو الأب للأولاد. الأسماء من حكاية خيالية.',`<div class="b15-family" dir="rtl" role="img" aria-label="نوال هي الأم لمريم وعمر. مريم أم ليلى وزياد. عمر أب ريم ورامي."><div><b>نوال</b></div><div><div><b>مريم</b><div><span>ليلى</span><span>زياد</span></div></div><div><b>عمر</b><div><span>ريم</span><span>رامي</span></div></div></div></div>${cellList(options.map(label=>({label,html:`<strong>${label}</strong>`})),'b15-family-choices')}`);
 b14Choices(ctx,options,x=>x===answer,()=> 'اتتبّع الفرع من الطفل للأمّ أو الأب، وبعدين اطلع للجدّة لو محتاج.',x=>x===answer&&x.startsWith('مفيش')?`${x}، صح.`:`صح، ${x}.`);
};
const B15_TEXTURE=[[[0,1,0],[0,1,1],[1,0,0]],[[2,1,1],[0,2,0],[1,2,1]],[[2,0,3,3],[3,2,0,0],[1,3,2,2]]];
const B15_WAVES=['sine','sawtooth','triangle','square'];
const B15_WAVE_SVG=['M0 22Q10 0 20 22T40 22T60 22T80 22','M0 34L20 10V34L40 10V34L60 10V34L80 10','M0 22L10 10L30 34L50 10L70 34L80 22','M0 22V10H20V34H40V10H60V34H80V22'];
function b15Wave(i){return `<svg class="b15-wave" viewBox="0 0 84 44" aria-hidden="true"><path d="M2 22H82" stroke="#decde4" fill="none"/><path d="${B15_WAVE_SVG[i]}" transform="translate(2 0)" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;}
ENGINES['tone-texture']=ctx=>{
 const pair=B15_TEXTURE[ctx.level][ctx.round],options=pair.slice(0,-1),target=pair.at(-1);let playNodes=[],done=false,ticket=0,visual=false;const heard=new Set();
 const labels=['خطّ متموّج','سنون طالعة','مثلّثات','درجات مربّعة'];
 ctx.show('أنهي نغمة شبه النغمة اللي بندوّر عليها؟','نفس الدرجة، بس طابع الصوت مختلف. ينفع تلعب من غير صوت.',`<div class="batch-controls"><button class="pill" data-wave-play="${target}">${play} اسمع النغمة المطلوبة</button><button class="pill soft" data-wave-view>العب من غير صوت</button></div><div class="b15-wave-demo" role="status">شغّل النغمة أو شوف شكلها.</div><div class="b15-wave-options">${options.map((i,j)=>`<div><button class="pill soft" data-wave-play="${i}" aria-label="اسمع اختيار ${ar(j+1)}">${play} ${ar(j+1)}</button><div class="b15-wave-shape" data-wave-shape="${i}" hidden>${b15Wave(i)}<span>${labels[i]}</span></div><button class="pill" data-wave-pick="${i}">اختار ${ar(j+1)}</button></div>`).join('')}</div>`);
 const demo=ctx.area.querySelector('.b15-wave-demo'),keys=b8All(ctx,'[data-wave-pick]');
 function stop(){ticket++;playNodes.forEach(o=>{try{o.stop();}catch{}});playNodes=[];}
 disposeScreen=()=>{done=true;stop();};
 b8All(ctx,'[data-wave-play]').forEach(btn=>btn.onclick=async()=>{stop();const mine=ticket,type=+btn.dataset.wavePlay;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Audio unavailable');const ac=playTones.ac ||= new Audio();if(ac.state==='suspended')await ac.resume();if(done||mine!==ticket)return;const o=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime;o.type=B15_WAVES[type];o.frequency.value=[300,340,380][ctx.round];g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(type===0?.055:type===2?.048:.028,now+.035);g.gain.setTargetAtTime(0,now+.31,.07);o.connect(g).connect(ac.destination);o.onended=()=>{o.disconnect();g.disconnect();playNodes=playNodes.filter(x=>x!==o);};playNodes.push(o);o.start(now);o.stop(now+.58);heard.add(type);if(!visual)demo.textContent='اسمع الفرق في الطابع.';}catch{if(!done&&!visual)demo.textContent='الصوت مش متاح هنا. اختار «العب من غير صوت».';}});
 ctx.area.querySelector('[data-wave-view]').onclick=()=>{stop();visual=true;demo.innerHTML=`<span>الموجة المطلوبة: ${labels[target]}</span>${b15Wave(target)}`;b8All(ctx,'[data-wave-shape]').forEach(x=>x.hidden=false);};
 keys.forEach(btn=>btn.onclick=()=>{if(!visual&&(!heard.has(target)||![...heard].some(i=>i!==target))){ctx.nudge('اسمع النغمة المطلوبة ونغمة من الاختيارات، أو العب من غير صوت.');return;}if(+btn.dataset.wavePick===target){stop();btn.classList.add('is-good');b8End(ctx,'دي نفس النغمة!');}else{btn.classList.add('is-bad');ctx.nudge('قارن الصوت أو شكل الموجة مرّة كمان.');}});
};


;

'use strict';
GAMES.push(
 {id:'calendar-steps',title:'ميعاد على الروزنامة',icon:'📅',category:'count',tone:2,desc:'امش على الروزنامة لأيام قدّام أو ورا، واحسب لما تعبر صفّ الأسبوع'},
 {id:'rhyming-words',title:'كلمتين على نفس النغمة',icon:'📚',category:'look',tone:4,desc:'اقرأ الكلمتين بصوتك، ودوّر على النهاية اللي بتتقال بنفس الطريقة'},
 {id:'single-line-bridges',title:'جسر واحد مرّة واحدة',icon:'🌉',category:'think',tone:2,desc:'عدّي على كل جسر مرّة. ينفع تزور نفس الجزيرة تاني'}
);
const B17_CAL=[[[2,3],[5,3],[8,2]],[[7,-3],[11,4],[10,-6]],[[9,12],[23,-8],[15,13]]];
function b17Cal(l,r){const [start,steps]=B17_CAL[l][r];const first=(l*2+r)%5,n=[14,21,30][l];return {start,steps,first,n,target:start+steps};}
const B17_WEEK=['سبت','حدّ','اتنين','تلات','أربع','خميس','جمعة'];
ENGINES['calendar-steps']=ctx=>{
 const {start,steps,first,n,target}=b17Cal(ctx.level,ctx.round);let picked=0;
 ctx.show(`لو النهارده يوم ${ar(start)} في الشهر، هنكون في يوم كام ${steps>0?'بعد':'قبل'} ${Math.abs(steps)===2?'يومين':`${ar(Math.abs(steps))} ${Math.abs(steps)>10?'يوم':'أيّام'}`}؟`,'يوم البداية مش محسوب. اقرأ الصفّ من اليمين للشمال.',`<div class="b17-cal" role="group" aria-label="الروزنامة">${B17_WEEK.map(w=>`<span class="sub" aria-label="${w}">${w}</span>`).join('')}${range(first).map(()=>'<span aria-hidden="true"></span>').join('')}${range(n).map(i=>`<button data-date="${i+1}" ${i+1===start?'class="today" aria-current="date"':''} aria-label="يوم ${ar(i+1)}" aria-pressed="false">${ar(i+1)}</button>`).join('')}</div><div class="batch-controls"><button class="pill" data-date-check disabled>اختبر اليوم</button></div>`);
 const buttons=b8All(ctx,'[data-date]'),check=ctx.area.querySelector('[data-date-check]');buttons.forEach((b,i)=>b.onclick=()=>{picked=i+1;buttons.forEach((x,j)=>x.setAttribute('aria-pressed',String(j===i)));check.disabled=false;ctx.note();});check.onclick=()=>{if(picked===target)b8End(ctx,`وصلنا ليوم ${ar(target)}.`);else ctx.nudge('ابدأ العدّ من اليوم اللي جنب البداية، مش يوم البداية نفسه.');};
};
const B17_RHYME=[
 [['شَمْس','هَمْس','عِنَب','كِتَاب'],['بَيْت','زَيْت','سَمَك','وَرْد'],['بُوم','نُجُوم','قِطَار','حِصَان']],
 [['حِصَان','بُسْتَان','حُوت','وَلَد'],['دَار','نَار','جَبَل','بَاب'],['فُول','طُول','مَوْز','تَمْر']],
 [['رِيم','نَسِيم','رَجُل','ضُيُوف'],['رَغِيف','خَفِيف','رَفّ','حَرْف'],['قَطَار','نَهَار','تَمْر','دُولَاب']]
];
ENGINES['rhyming-words']=ctx=>{
 const [cue,target,...rest]=B17_RHYME[ctx.level][ctx.round];const options=shuffled([target,...rest.slice(0,ctx.level===0?1:2)]);
 ctx.show('اقرأ الكلمة: أنهي اختيار آخر صوته شبه آخر صوت الكلمة؟',`<span class="b17-word">${cue}</span>`,cellList(options.map(word=>({label:word,html:`<strong>${word}</strong>`})),'b17-rhymes'));
 b14Choices(ctx,options,w=>w===target,()=> 'قول الكلمتين ورا بعض. اسمع آخر حتّة من كل كلمة.',w=>`«${cue}» و«${w}» آخرهم شبه بعض.`);
};
const B17_BRIDGES=[
 [[0,1,2],[1,0,2],[2,1,0]],
 [[0,1,2,3,1],[0,2,1,3,2],[2,3,1,0,3]],
 [[0,1,2,0,3,4,2],[2,1,0,3,1,4,0],[1,0,4,2,3,0,2]]
];
const B17_ISLES=[[32,64],[92,22],[151,52],[133,123],[43,123]];
function b17Bridge(l,r){const walk=B17_BRIDGES[l][r],edges=walk.slice(1).map((v,i)=>[Math.min(v,walk[i]),Math.max(v,walk[i])]);return {walk,edges,n:Math.max(...walk)+1};}
ENGINES['single-line-bridges']=ctx=>{
 const {walk,edges,n}=b17Bridge(ctx.level,ctx.round);let at=walk[0],used=[];const labels=['أ','ب','ج','د','هـ'];
 ctx.show('انطلق من الجزيرة الملوّنة وعدّي كل جسر مرّة. ممكن ترجع لنفس الجزيرة من جسر تاني.',`تقاطع الخطّين مش جزيرة. عدد الجسور ${ar(edges.length)}.`,`<div class="b17-bridges"></div><div class="batch-controls b17-bridge-controls"></div><p class="b17-bridge-note sub" role="status"></p><div class="batch-controls"><button class="pill soft" data-bridge-undo>ارجع خطوة</button><button class="pill soft" data-bridge-reset>من الأول</button></div>`);
 const picture=ctx.area.querySelector('.b17-bridges'),controls=ctx.area.querySelector('.b17-bridge-controls'),status=ctx.area.querySelector('.b17-bridge-note');const ariaLabels=B17_ISLES.slice(0,n).map((_,i)=>labels[i]);
 function paint(focus=false){const next=edges.map(([a,b],i)=>({i,a,b,other:a===at?b:a})).filter(({i,a,b})=>!used.some(x=>x.i===i)&&(a===at||b===at));
  picture.innerHTML=`<svg viewBox="0 0 190 148" role="img" aria-label="مكانك جزيرة ${labels[at]}. الجسور الجاية: ${next.map(x=>labels[x.other]).join('، ')}"><rect x="2" y="1" width="186" height="146" rx="13" fill="#e1f4f4"/>${edges.map(([a,b],i)=>{const p=B17_ISLES[a],q=B17_ISLES[b],active=used.some(x=>x.i===i);return `<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="${active?'#9ca2a8':'#9067a9'}" stroke-width="6" stroke-dasharray="${active?'3 5':'none'}"/>`;}).join('')}${B17_ISLES.slice(0,n).map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="13" fill="${i===at?'#dd8eab':'#f6d397'}" stroke="#60446f" stroke-width="2"/><text x="${x}" y="${y+4}" text-anchor="middle" fill="#452c50" font-size="10" font-weight="bold">${ariaLabels[i]}</text>`).join('')}</svg>`;
  status.textContent=`عدّيت ${ar(used.length)} من ${ar(edges.length)}.`;
  controls.innerHTML=next.map(x=>`<button class="pill" data-bridge-step="${x.i}">للجزيرة ${labels[x.other]}</button>`).join('');
  b8All(ctx,'[data-bridge-step]').forEach((b,i)=>b.onclick=()=>{used.push({i:next[i].i,from:at});at=next[i].other;paint(true);if(used.length===edges.length)b8End(ctx,'عدّيت كل جسر مرة!');else if(!controls.children.length)ctx.nudge('الطريق قفل. ارجع خطوة وجرّب جسر تاني.');else ctx.note();});
  const undo=ctx.area.querySelector('[data-bridge-undo]');undo.disabled=!used.length;if(focus)(controls.firstElementChild||undo).focus({preventScroll:true});
 }
 ctx.area.querySelector('[data-bridge-undo]').onclick=()=>{if(used.length){at=used.pop().from;paint(true);ctx.note();}};
 ctx.area.querySelector('[data-bridge-reset]').onclick=()=>{at=walk[0];used=[];paint(true);ctx.note();};paint();
};
GAMES.push(
 {id:'recipe-for-guests',title:'وصفة للضيوف',icon:'🍎',category:'count',tone:0,desc:'لو عدد الضيوف زاد، احسب كل مكوّن محتاج يتكرّر كام مرّة'},
 {id:'turn-angle',title:'فَتحة بين خطّين',icon:'🔷',category:'look',tone:4,desc:'قارن فتحة الزاوية بزاوية ركن الورقة، من غير ما تقيس طول الخطّين'},
 {id:'word-opposites',title:'اعمل العكس',icon:'🌀',category:'look',tone:1,desc:'اقرأ حركة أو وصف، واختار الكلمة اللي معناها العكس'},
 {id:'park-votes',title:'تصويت في الجنينة',icon:'🔢',category:'count',tone:3,desc:'اقرأ أعمدة الأصوات وقارنها، أو احسب الفرق بين اتنين'},
 {id:'makes-its-light',title:'نور منين؟',icon:'💡',category:'think',tone:5,desc:'ميّز الحاجة اللي بتطلع نور بنفسها عن اللي بنشوفها عشان نور تاني واقع عليها'}
);
const B17_RECIPES=[[[2,1,2],[1,3,2],[2,2,2]],[[2,1,3],[1,3,3],[2,3,3]],[[2,3,4],[3,2,4],[3,1,5]]];
const B17_ING=[['🍎','قطع تفّاح'],['🍌','قطع موز']];
function b17Recipe(l,r){const [a,b,n]=B17_RECIPES[l][r];return {base:[a,b],n,goal:[a*n,b*n]};}
ENGINES['recipe-for-guests']=ctx=>{
 const {base,n,goal}=b17Recipe(ctx.level,ctx.round);let amounts=[0,0];
 ctx.show(`حضّر نفس طبق الفاكهة لـ${ar(n)} ضيوف. كل ضيف له نفس الكميّة.`,`في الطبق الواحد: تفّاح ${ar(base[0])} • موز ${ar(base[1])}.`,`<div class="b17-recipe">${B17_ING.map(([icon,name],i)=>`<div><strong>${pic(icon)} ${name}</strong><div><button class="pill soft" data-ingredient="${i}:-1" aria-label="قلّل ${name}">−</button><output data-ingredient-count="${i}" aria-label="عدد ${name}"></output><button class="pill soft" data-ingredient="${i}:1" aria-label="زوّد ${name}">+</button></div></div>`).join('')}</div><div class="batch-controls"><button class="pill" data-recipe-check>اختبر الكميّة</button></div>`);
 const keys=b8All(ctx,'[data-ingredient]'),out=b8All(ctx,'[data-ingredient-count]');function paint(){out.forEach((o,i)=>o.textContent=ar(amounts[i]));keys.forEach(b=>{const [i,d]=b.dataset.ingredient.split(':').map(Number);b.disabled=d<0?amounts[i]===0:amounts[i]>=20;});}
 keys.forEach(b=>b.onclick=()=>{const [i,d]=b.dataset.ingredient.split(':').map(Number);amounts[i]+=d;paint();ctx.note();});ctx.area.querySelector('[data-recipe-check]').onclick=()=>amounts.every((x,i)=>x===goal[i])?b8End(ctx,'كل الضيوف لهم نفس الطبق!'):ctx.nudge('احسب كل نوع لوحده. كرّر كمية طبق واحد قدّ عدد الضيوف.');paint();
};
const B17_ANGLES=[[[30,0,49,49],[90,0,49,49],[140,0,49,49]],[[120,24,36,53],[60,32,51,38],[90,-43,45,39]],[[77,20,58,35],[104,-16,37,55],[90,36,34,55]]];
const B17_ANGLE_LABELS=['أضيق من الركن','زيّ الركن','أوسع من الركن'];
function b17Angle(l,r){const [angle,tilt,w,h]=B17_ANGLES[l][r];return {angle,tilt,w,h,target:angle<90?0:angle===90?1:2};}
function b17AngleArt(angle,tilt,w,h){const ray=(a,n)=>{const b=(a-tilt)*Math.PI/180;return [71+Math.cos(b)*n,67-Math.sin(b)*n];};const x=ray(0,w),y=ray(angle,h),p=ray(0,16),q=ray(angle,16);return `<svg viewBox="0 0 142 128" aria-hidden="true"><path d="M${x.join(' ')}L71 67L${y.join(' ')}" stroke="#6462ad" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M${p.join(' ')}A16 16 0 0 0 ${q.join(' ')}" stroke="#9a578b" stroke-width="2.5" fill="none"/></svg>`;}
ENGINES['turn-angle']=ctx=>{
 const {angle,tilt,w,h,target}=b17Angle(ctx.level,ctx.round);const options=shuffled([0,1,2]);
 ctx.show('قارن الفتحة بين الخطّين بركن الورقة. ركّز على الفتحة مش طول الخط.', '',`<div class="b17-angle"><div aria-label="زاوية الرسم" role="img">${b17AngleArt(angle,tilt,w,h)}<strong>الفتحة</strong></div><div aria-label="زاوية الركن" role="img">${b17AngleArt(90,0,52,52)}<strong>ركن الورقة</strong></div></div>${cellList(options.map(i=>({label:B17_ANGLE_LABELS[i],html:`<strong>${B17_ANGLE_LABELS[i]}</strong>`})),'b17-angle-choices')}`);
 b14Choices(ctx,options,i=>i===target,()=> 'تخيّل إنك بتلفّ الرسمة لحد خط منها يبقى أفقي. الخط التاني راح فين؟',i=>`الفتحة ${B17_ANGLE_LABELS[i]}.`);
};
const B17_OPP=[
 [['افتح','اقفل','عدّ'],['ادخل','اخرج','نام'],['شغّل','اطفي','زُقّ']],
 [['اطلع','انزل','استنّى','لفّ'],['امسك','سيب','بُصّ','قول'],['قرّب','بعّد','دوّر','اكتب']],
 [['ساكت','بيتكلم','بيفكّر','بيمشي'],['فاضي','مليان','مفتوح','ضَيّق'],['قديم','جديد','قصير','متنيّ']]
];
ENGINES['word-opposites']=ctx=>{
 const [word,opposite,...rest]=B17_OPP[ctx.level][ctx.round],options=shuffled([opposite,...rest]);
 ctx.show('أنهي كلمة معناها عكس دي؟',`<span class="b17-word">${word}</span>`,cellList(options.map(x=>({label:x,html:`<strong>${x}</strong>`})),'b17-rhymes'));
 b14Choices(ctx,options,x=>x===opposite,()=> 'تخيّل بتعمل الكلمة، وبعدين تخيّل بتعكسها.',x=>`عكس «${word}» هو «${x}».`);
};
const B17_VOTES=[[[[2,5],0],[[4,1],0],[[2,4],1]],[[[5,3,6],0],[[4,2,7],1],[[3,5,1],0]],[[[4,9,6],2],[[9,6,2],2],[[3,8,6],2]]];
const B17_IDEAS=['زَحليقة','أُرجوحة','رَسمة'];
function b17Votes(l,r){const [counts,kind]=B17_VOTES[l][r],target=kind===2?Math.abs(counts[0]-counts[1]):counts.indexOf(kind===0?Math.max(...counts):Math.min(...counts));const options=kind===2?[target-1,target,target+1]:range(counts.length);return {counts,kind,target,options};}
ENGINES['park-votes']=ctx=>{
 const {counts,kind,target,options}=b17Votes(ctx.level,ctx.round),opts=shuffled(options);
 ctx.show(kind===2?'كام صوت الفرق بين الزحليقة والأرجوحة؟':kind===0?'أنهي فكرة أخدت أكبر عدد من الأصوات؟':'أنهي فكرة أخدت أقلّ عدد من الأصوات؟','كل مربّع في العمود معناه صوت واحد.',`<div class="b17-votes">${counts.map((c,i)=>`<div role="img" aria-label="${B17_IDEAS[i]}: ${ar(c)} أصوات"><span class="b17-tally" aria-hidden="true" style="--col:${['#c0a1ec','#efb1cc','#a2d8ba'][i]}">${range(c).map(()=>'<i></i>').join('')}</span><strong aria-hidden="true">${B17_IDEAS[i]}</strong></div>`).join('')}</div>${cellList(opts.map(i=>({label:kind===2?ar(i):B17_IDEAS[i],html:`<strong>${kind===2?ar(i):B17_IDEAS[i]}</strong>`})),'b17-angle-choices')}`);
 b14Choices(ctx,opts,i=>i===target,()=> 'ابدأ العدّ من تحت. كل مربّع بصوت.',i=>kind===2?`الفرق ${ar(i)} أصوات.`:`صح، اختاروا ${B17_IDEAS[i]}.`);
};
const B17_LIGHT_ITEMS=[['☀️','الشمس',true],['🌙','القمر',false],['💡','لمبة شغّالة',true],['📚','كتاب',false],['🌟','نجمة حقيقية',true],['🪞','مراية',false],['lamp-off','لمبة مطفيّة',false],['screen','شاشة منوّرة',true],['🌈','قوس قزح',false],['🖼️','صورة للشمس',false],['🔦','كشّاف شغّال',true]];
function b17LightIcon(icon){if(icon==='lamp-off')return '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M10 20c0-4-5-6-5-11a9 9 0 0 1 18 0c0 5-5 7-5 11zm1 4h6" fill="#d9dae4" stroke="#746883" stroke-width="2"/></svg>';if(icon==='screen')return '<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="5" y="1" width="18" height="26" rx="4" fill="#6d568a"/><rect x="7" y="5" width="14" height="16" rx="2" fill="#aee3ed"/><circle cx="14" cy="24" r="1" fill="#fff"/></svg>';return pic(icon);}
const B17_LIGHT_SETS=[[[0,3],[1,2],[7,5]],[[4,6,3],[0,1,9],[3,5,10]],[[0,1,4,8],[2,5,6,7],[9,10,4,8]]];
ENGINES['makes-its-light']=ctx=>{
 const items=B17_LIGHT_SETS[ctx.level][ctx.round].map(i=>B17_LIGHT_ITEMS[i]);let chosen=new Set();
 ctx.show('اختار كل حاجة بتطلع نور بنفسها.', 'حاجة ممكن تبان لامعة من غير ما تطلّع نور، زي المراية لما نور يقع عليها.',`<div class="b17-light">${items.map(([icon,name],i)=>`<button class="answer" data-light-made="${i}" aria-pressed="false"><span aria-hidden="true">${b17LightIcon(icon)}</span><strong>${name}</strong></button>`).join('')}</div><div class="batch-controls"><button class="pill" data-light-check>اختبر اختياراتك</button></div>`);
 const buttons=b8All(ctx,'[data-light-made]');buttons.forEach((b,i)=>b.onclick=()=>{chosen.has(i)?chosen.delete(i):chosen.add(i);b.setAttribute('aria-pressed',String(chosen.has(i)));ctx.note();});
 ctx.area.querySelector('[data-light-check]').onclick=()=>{if(items.every((x,i)=>x[2]===chosen.has(i))){b8End(ctx,'حدّدت الحاجات اللي بتطلع نور.');}else{ctx.nudge('لو كلّ النور اللي حوالين الحاجة اختفى، هل لسه هي بتطلّع نور؟');}};
};


;

'use strict';
GAMES.push(
 {id:'median-seats',title:'الرقم اللي في النصّ',icon:'🔢',category:'count',tone:0,desc:'رتّب التذاكر من الأصغر للأكبر، وبعدين دوّر على الرقم اللي في نصّ الصفّ'},
 {id:'map-each-step',title:'مقياس خريطة الحديقة',icon:'🗺️',category:'count',tone:5,desc:'حوّل عدد الخانات اللي على الخريطة لمسافة باستخدام مفتاح الخريطة'},
 {id:'magnet-board',title:'المغناطيس يجذب إيه؟',icon:'🔎',category:'think',tone:4,desc:'اختار القطع اللي بيجذبها المغناطيس في الرسمة، وجرّبها على الشاشة'},
 {id:'flags-one-two-four',title:'إشارة الأعلام بالأرقام',icon:'🏁',category:'count',tone:3,desc:'شغّل أعلام كل واحد له رقم، وخلي مجموع الأرقام يساوي المطلوب'},
 {id:'thermo-arrow',title:'الترمومتر طلع ولا نزل؟',icon:'🌤️',category:'look',tone:1,desc:'قارن ترمومترين، واعرف الحرارة زادت ولا قلّت أو فضلت زيّ ما هي'},
 {id:'roll-slope',title:'إيه اللي يقدر يتدحرج؟',icon:'🧊',category:'think',tone:2,desc:'اختار الأشكال اللي تقدر تتدحرج على سطح مدوّر في الرسمة'},
 {id:'sentence-ticket',title:'رصّ جملة الحكاية',icon:'📚',category:'look',tone:0,desc:'رتّب كروت الكلمات باستخدام الرسمة والكلام اللي تحتها'},
 {id:'cube-storeys',title:'مخزن المكعّبات',icon:'🧱',category:'count',tone:1,desc:'اقرأ عدد الأدوار في كل عمود واحسب مكعّبات مرصوصة فوق بعض'}
);
const B19_MEDIAN=[[[3,1,5],[4,6,2],[5,3,6]],[[7,1,3,9,2],[5,2,8,2,9],[11,8,4,6,13]],[[10,2,7,6,1,12,8],[5,8,6,13,3,7,10],[14,6,13,5,7,15,2]]];
function b19Median(l,r){const values=B19_MEDIAN[l][r];return {values,target:[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)]};}
ENGINES['median-seats']=ctx=>{
 const {values,target}=b19Median(ctx.level,ctx.round);let selected=[];
 ctx.show('اختار الأرقام بالترتيب، من الأصغر للأكبر. بعدين شوف مين في النصّ.', '',`<div class="b19-seat-picked" dir="ltr" aria-label="الأرقام المتّرتبة"></div><div class="b19-seat-options" dir="ltr">${values.map((n,i)=>`<button data-seatnum="${i}">${ar(n)}</button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-seatnum-reset>من الأول</button></div>`);
 const keys=b8All(ctx,'[data-seatnum]'),row=ctx.area.querySelector('.b19-seat-picked');
 function paint(){row.innerHTML=range(values.length).map((_,i)=>i<selected.length?`<button data-median-at="${i}" ${selected.length<values.length?'disabled':''}>${ar(values[selected[i]])}</button>`:'<span>·</span>').join('');keys.forEach((b,i)=>b.disabled=selected.includes(i));b8All(ctx,'[data-median-at]').forEach((b,i)=>b.onclick=()=>{if(i===Math.floor(values.length/2)&&values[selected[i]]===target){b.classList.add('middle');b8End(ctx,'ده الرقم اللي في النصّ، حواليه نفس عدد الأرقام من الناحيتين.');}else ctx.nudge('عدّ التذاكر على الناحيتين: عايزين نفس العدد.');});}
 keys.forEach((b,i)=>b.onclick=()=>{const min=Math.min(...values.filter((_,j)=>!selected.includes(j)));if(values[i]!==min){ctx.nudge('اختار أصغر رقم من اللي لسه برّه.');return;}selected.push(i);paint();if(selected.length===values.length)ctx.note('الصفّ جاهز. دلوقتي دوس على التذكرة اللي في النصّ.');else ctx.note();});ctx.area.querySelector('[data-seatnum-reset]').onclick=()=>{selected=[];paint();ctx.note();};paint();
};
const B19_MAP=[[[2,1],[3,2],[4,2]],[[3,3],[4,3],[5,2]],[[4,4],[5,5],[6,3]]];
function b19Map(l,r){const [steps,scale]=B19_MAP[l][r];const bend=l===0?steps:Math.floor(steps/2);const points=range(steps+1).map(i=>i<=bend?[i,0]:[bend,i-bend]);return {steps,scale,bend,points,target:steps*scale};}
ENGINES['map-each-step']=ctx=>{
 const {steps,scale,points,target}=b19Map(ctx.level,ctx.round),options=shuffled([target,target+scale,target===steps?target+scale*2:steps]);const w=Math.max(...points.map(p=>p[0]))+1,h=Math.max(...points.map(p=>p[1]))+1;
 ctx.show('المسافة على الأرض كام متر؟ عدّ المسافات بين المربّعات اللي عليها نقط، مش المربّعات نفسها.', `مفتاح الخريطة: كل خطوة بين خانتين = ${ar(scale)} ${scale===1?'متر':scale===2?'مترين':'متر'}.`,`<div class="b19-map" dir="ltr" style="--map:${w}" aria-label="الطريق على الخريطة فيه ${ar(steps)} خطوات">${range(w*h).map(i=>{const p=points.findIndex(([x,y])=>x===i%w&&y===Math.floor(i/w));return `<span class="${p<0?'':p===0||p===steps?'end':'path'}">${p===0?'●':p===steps?'★':p>0?'·':''}</span>`;}).join('')}</div>${cellList(options.map(n=>({label:`${ar(n)} متر`,html:`<strong>${ar(n)}</strong>`})),'b19-map-answers')}`);
 b14Choices(ctx,options,x=>x===target,()=> 'كل نقلة من مربّع للي بعده بتساوي المسافة اللي مكتوبة في مفتاح الخريطة.',n=>`المسافة ${ar(n)} متر على الأرض.`);
};
const B19_MAGS=[['🧱','قطعة حديد',true],['🧵','خيط قطن',false],['📚','ورق',false],['🥄','معلَقة من حديد',true],['🪵','خشب',false],['💧','ميّه',false],['📦','كرتون',false],['📎','مشبك حديد',true],['🌕','قطعة ألومنيوم',false]];
const B19_MAG_SETS=[[[0,1],[2,3],[4,7]],[[0,2,5],[1,7,8],[2,3,6]],[[0,3,6,8],[1,4,7,3],[0,2,7,8]]];
ENGINES['magnet-board']=ctx=>{
 const items=B19_MAG_SETS[ctx.level][ctx.round].map(i=>B19_MAGS[i]);let picks=new Set();
 ctx.show('أنهي قطع المغناطيس يقدر يشدّها هنا؟ اختارها في الرسمة بس.',ctx.level===0?'المغناطيس بيشدّ الحديد. مش كل مادة أو كل معدن بيتشدّ.':'مش كل معدن بيتشدّ للمغناطيس.',`<div class="b19-magnet" aria-hidden="true"><svg viewBox="0 0 56 55"><path d="M6 33V21a22 22 0 0 1 44 0v12H37V21a9 9 0 0 0-18 0v12Z" fill="#f095b3" stroke="#8a547d" stroke-width="2"/><path d="M6 33h13v13H6zm31 0h13v13H37z" fill="#a0c9ec" stroke="#5c6b94" stroke-width="2"/></svg></div><div class="b19-mag-tiles">${items.map(([icon,label],i)=>`<button class="answer" aria-pressed="false" data-magnet-piece="${i}"><span>${pic(icon in EMOJI?icon:label==='خشب'?'🧺':label==='مشبك حديد'?'🔑':'🪙')}</span><strong>${label}</strong></button>`).join('')}</div><div class="batch-controls"><button class="pill" data-magnet-test>جرّب المغناطيس</button></div>`);
 const buttons=b8All(ctx,'[data-magnet-piece]');buttons.forEach((b,i)=>b.onclick=()=>{picks.has(i)?picks.delete(i):picks.add(i);b.setAttribute('aria-pressed',String(picks.has(i)));ctx.note();});
 ctx.area.querySelector('[data-magnet-test]').onclick=()=>{buttons.forEach((b,i)=>b.classList.toggle('pulled',items[i][2]&&picks.has(i)));if(items.every((x,i)=>x[2]===picks.has(i)))b8End(ctx,'المغناطيس شدّ القطع اللي من الحديد.');else ctx.nudge('بُصّ على المادة المكتوبة تحت كل قطعة. الحديد بينشدّ، والألومنيوم العادي لأ.');};
};
const B19_FLAGS=[[1,2,3],[3,5,6],[7,9,13]];
function b19Flags(l,r){const n=l===0?2:l===1?3:4;return {n,target:B19_FLAGS[l][r],values:range(n).map(i=>2**i)};}
ENGINES['flags-one-two-four']=ctx=>{
 const {n,target,values}=b19Flags(ctx.level,ctx.round);let flags=0;
 ctx.show(`كوّن رقم ${ar(target)} من الأعلام. كل علم ينفع ترفعه مرّة واحدة.`, 'اجمع الأرقام على الأعلام المرفوعة.',`<div class="b19-flags" dir="ltr">${values.map((v,i)=>`<button aria-pressed="false" data-flag="${i}"><svg viewBox="0 0 34 40" aria-hidden="true"><path d="M9 37V4h20l-4 7 4 6H9" stroke="currentColor" fill="none" stroke-width="3" stroke-linejoin="round"/></svg><strong>${ar(v)}</strong></button>`).join('')}</div><p class="b19-flag-total" role="status"></p><div class="batch-controls"><button class="pill" data-flag-check>اختبر الإشارة</button><button class="pill soft" data-flag-clear>نزّل الأعلام</button></div>`);
 const keys=b8All(ctx,'[data-flag]');function paint(){keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(flags&values[i]))));ctx.area.querySelector('.b19-flag-total').textContent=`المجموع ${ar(flags)}`;}
 keys.forEach((b,i)=>b.onclick=()=>{flags^=values[i];paint();ctx.note();});ctx.area.querySelector('[data-flag-clear]').onclick=()=>{flags=0;paint();ctx.note();};ctx.area.querySelector('[data-flag-check]').onclick=()=>flags===target?b8End(ctx,'الإشارة بتقول نفس الرقم المطلوب!'):ctx.nudge(flags<target?'محتاج رقم أكبر. جرّب تبدّل علم.':'المجموع كبر عن المطلوب. جرّب تبدّل علم.');paint();
};
const B19_THERMO=[[[2,4],[5,2],[3,3]],[[3,7],[8,5],[7,7]],[[0,-3],[-4,-1],[-2,2]]];
ENGINES['thermo-arrow']=ctx=>{
 const values=B19_THERMO[ctx.level][ctx.round],options=['زادت','قلّت','زيّ ما هي'].slice(0,3),target=values[1]>values[0]?options[0]:values[1]<values[0]?options[1]:options[2];
 const therm=(n,i)=>{const min=ctx.level===2?-5:0,max=ctx.level===0?6:10,top=139-(n-min)/(max-min)*111;
 return `<figure><svg viewBox="0 0 82 175" aria-hidden="true"><rect x="29" y="19" width="19" height="129" rx="10" fill="#fff" stroke="#826499" stroke-width="2"/>${range(max-min+1).map(j=>{const y=139-j/(max-min)*111;return `<path d="M51 ${y}h${j%2===0?13:7}" stroke="#826499" stroke-width="1.6"/>`;}).join('')}<path d="M38 ${top}V151" fill="none" stroke="${i?'#a15391':'#507cb5'}" stroke-width="8" stroke-linecap="round"/><circle cx="38" cy="151" r="13" fill="${i?'#a15391':'#507cb5'}" stroke="#624071" stroke-width="2"/></svg><figcaption>${i?'بعد':'قبل'}: <bdi>${n<0?'−':''}${ar(Math.abs(n))}°</bdi></figcaption></figure>`;};
 ctx.show('بعد شوية، درجة الحرارة عملت إيه؟',ctx.level===2?'الرقم اللي عليه علامة ناقص تحت الصفر.':'قارن قبل وبعد. الحرارة الأعلى بتوصل لمكان أعلى في الترمومتر.',`<div class="b19-thermos">${values.map(therm).join('')}</div>${cellList(options.map(x=>({label:x,html:`<strong>${x}</strong>`})),'b19-therm-answers')}`);
 b14Choices(ctx,options,x=>x===target,()=> 'بُصّ على مكان الخطّ الملوّن في الترمومترين.',x=>x===options[2]?'الخطّين وصلوا لنفس الارتفاع. الحرارة ما اتغيّرتش.':`الحرارة ${x}.`);
};
const B19_ROLL_DATA=[['sphere','كُرة',true],['box','صندوق',false],['tube','اسطوانة على جنبها',true],['tent','منشور مثلّث',false],['cone','مخروط على جنبه',true],['wedge','وتد',false]];
const B19_ROLL_EX=[[[0,1],[2,1],[0,3]],[[0,1,3],[2,4,5],[4,3,1]],[[0,2,3,5],[0,1,4,5],[1,2,3,4]]];
const B19_ROLL_SHAPES={sphere:'<circle cx="26" cy="26" r="17"/><path d="M13 25q0-9 8-11" fill="none"/>',box:'<path d="M11 16l13-6 16 6v21l-16 7-13-7zM11 16l13 7 16-7M24 23v21"/>',tube:'<path d="M14 15h23c9 0 9 22 0 22H14z"/><ellipse cx="14" cy="26" rx="9" ry="11"/>',tent:'<path d="M10 37l13-21 14-6 13 20-13 7zM23 16l14 21"/>',cone:'<path d="M15 16l31 12-31 11z"/><ellipse cx="15" cy="28" rx="9" ry="12"/>',wedge:'<path d="M9 36l32-20v18l-12 8-20-6zm0 0 12-7 20-13m-12 26 0-9"/>'};
ENGINES['roll-slope']=ctx=>{
 const items=B19_ROLL_EX[ctx.level][ctx.round].map(i=>B19_ROLL_DATA[i]),picked=new Set();
 ctx.show('لو الأشكال على جنبها زيّ الرسمة، أنهي أشكال لها سطح مدوّر يخليها تتدحرج؟','التدحرج مش زيّ الزحلقة. اختار كل الأشكال المدوّرة على جنبها.',`<div class="b19-mag-tiles">${items.map(([id,n],i)=>`<button class="answer b19-roll-btn" aria-pressed="false" data-roll-shape="${i}"><svg viewBox="0 0 55 55" fill="${['#f5adbf','#a4d4ed','#addec8','#e8c0ef'][i]}" stroke="#6b5082" stroke-width="2" stroke-linejoin="round" aria-hidden="true">${B19_ROLL_SHAPES[id]}</svg><strong>${n}</strong></button>`).join('')}</div><div class="batch-controls"><button class="pill" data-roll-check>اختبر الأشكال</button></div>`);
 const keys=b8All(ctx,'[data-roll-shape]');keys.forEach((b,i)=>b.onclick=()=>{picked.has(i)?picked.delete(i):picked.add(i);b.setAttribute('aria-pressed',String(picked.has(i)));ctx.note();});ctx.area.querySelector('[data-roll-check]').onclick=()=>{if(items.every((a,i)=>a[2]===picked.has(i))){keys.forEach((b,i)=>b.classList.toggle('rolled',picked.has(i)));b8End(ctx,'الأشكال دي لها جنب مدوّر فيه لفّة مستمرّة.');}else ctx.nudge('تخيّل إن الشكل بيتحرّك وهو ملامس الأرض. أنهي واحد داير على الجنب؟');};
};
const B19_SENT=[[[['🐱'],'مين بيجري؟',['القطّة','بتجري']], [['🐦'],'مين بيطير؟',['العصفور','بيطير']], [['☔'],'إيه اللي بينزل من السما؟',['المطر','بينزل']]],[[['🐱','💧'],'القطة بتعمل إيه مع الميّه؟',['القطّة','بتشرب','ميّه']],[['🐦','🎵'],'العصفور بيعمل إيه على الشجرة؟',['العصفور','بيغنّي','عالفرع']],[['🐌','🏠'],'مين راجع البيت؟',['الحلزون','بيرجع','البيت']]],[[['🐱','🪟'],'الجملة تبدأ بالقطة. هي قاعدة فين؟',['القطّة','قاعدة','جنب','الشبّاك']],[['🐦','☀️'],'الجملة تبدأ بالعصفور. هو بيغنّي إمتى؟',['العصفور','بيغنّي','وقت','الصبح']],[['🐌','🌼'],'الجملة تبدأ بالحلزون. هو ماشي جنب إيه؟',['الحلزون','ماشي','جنب','الوردة']]]];
function b19Sentence(l,r){const [icons,hint,words]=B19_SENT[l][r];return {icons,hint,words};}
function b19SentenceIcon(x){const drawings={'🐌':`<path d="M5 24c3-5 7-10 10-6v-6l3 5 4-5 0 7 9 3-4 6H7Z" fill="#aad9bc"/><circle cx="13" cy="18" r="8" fill="#e8adca"/><path d="M13 22a4 4 0 1 0-4-4" fill="none"/>`,'🪟':`<rect x="5" y="4" width="24" height="26" rx="3" fill="#b9dff0"/><path d="M17 5v24M5 17h24" fill="none"/>`};return drawings[x]?`<svg viewBox="0 0 34 34" width="34" height="34" stroke="#685080" stroke-width="2">${drawings[x]}</svg>`:pic(x in EMOJI?x:'⭐');}
ENGINES['sentence-ticket']=ctx=>{
 const {icons,hint,words}=b19Sentence(ctx.level,ctx.round),deck=shuffled(words);let picked=[];
 ctx.show('حطّ كروت الكلمات بالترتيب من اليمين للشمال.',hint,`<div class="b19-sent-pic" aria-hidden="true">${icons.map(b19SentenceIcon).join('')}</div><div class="b19-sent-build" aria-label="الجملة بترتيبها"></div><div class="batch-controls">${deck.map((w,i)=>`<button class="pill soft" data-sent-word="${i}">${w}</button>`).join('')}</div><div class="batch-controls"><button class="pill" data-sent-check>راجع الجملة</button><button class="pill soft" data-sent-undo>شيل آخر كلمة</button></div>`);
 const buttons=b8All(ctx,'[data-sent-word]'),row=ctx.area.querySelector('.b19-sent-build'),undo=ctx.area.querySelector('[data-sent-undo]'),check=ctx.area.querySelector('[data-sent-check]');
 function paint(){buttons.forEach((b,i)=>b.disabled=picked.includes(i));row.innerHTML=words.map((_,i)=>`<span>${picked[i]===undefined?'·':deck[picked[i]]}</span>`).join('');undo.disabled=!picked.length;check.disabled=picked.length!==words.length;}
 buttons.forEach((b,i)=>b.onclick=()=>{picked.push(i);paint();ctx.note();});undo.onclick=()=>{picked.pop();paint();ctx.note();};check.onclick=()=>words.every((w,i)=>w===deck[picked[i]])?b8End(ctx,words.join(' ')+'!'):ctx.nudge('اقرأ سؤال الرسمة وجرّب تبدأ بمين اللي بيعمل الحركة.');paint();
};
const B19_STORES=[[[2,1],[1,3],[2,2]],[[3,1,2],[2,3,2],[1,4,2]],[[2,4,0,3],[3,2,4,2],[5,1,3,4]]];
function b19Stack(l,r){const heights=B19_STORES[l][r],target=heights.reduce((a,b)=>a+b,0);return {heights,target};}
ENGINES['cube-storeys']=ctx=>{
 const {heights,target}=b19Stack(ctx.level,ctx.round),options=shuffled([target,target-1,target+1]);
 ctx.show('كل عمود فوقه عدد أدواره. كام مكعّب موجود في المخزن كله؟','الخانة من غير أدوار مكتوب عليها صفر. اجمع أعمدة المخزن.',`<div class="b19-stacks" style="--stackn:${heights.length}">${heights.map((n,i)=>`<div class="b19-stack" aria-label="عمود ${ar(i+1)} فيه ${ar(n)} مكعّب"><b>${ar(n)}</b>${range(n).map(()=>'<i aria-hidden="true"></i>').join('')}<span></span></div>`).join('')}</div>${cellList(options.map(n=>({label:ar(n),html:`<strong>${ar(n)}</strong>`})),'b19-stack-answers')}`);
 b14Choices(ctx,options,n=>n===target,()=> 'عدّ كل مكعّب في كل عمود، مش الأعمدة بس.',n=>`المخزن فيه ${ar(n)} مكعّبات.`);
};


;

'use strict';
GAMES.push(
 {id:'one-change-test',title:'غيّر حاجة واحدة',icon:'🔎',category:'think',tone:2,desc:'اختار تجربتين ينفع نقارنهم من غير ما نغيّر كل حاجة مرّة واحدة'},
 {id:'magic-sums',title:'مربّع المجاميع',icon:'🔢',category:'count',tone:5,desc:'كمّل الخانة الفاضية بحيث كل صف وعمود يبقى له نفس المجموع'},
 {id:'arabic-number-forms',title:'واحد، اتنين، كتير',icon:'📚',category:'look',tone:3,desc:'اختار الكلمة اللي تناسب عدد الحاجات في صورة مشهد صغير'},
 {id:'arabic-point-workshop',title:'نُقط الحروف',icon:'📚',category:'look',tone:4,desc:'حطّ النقط فوق أو تحت جسم الحرف، وخلي الحرف يطلع زيّ العيّنة'},
 {id:'axis-count',title:'كام خطّ تماثل؟',icon:'🔷',category:'look',tone:0,desc:'علّم على كل الخطوط اللي ينفع الرسمة تتطبق عليها وتطابق نفسها'},
 {id:'size-for-window',title:'الصورة من غير قصّ',icon:'🖼️',category:'look',tone:1,desc:'اختار إطار تكبر فيه الصورة بنسبة واحدة للعرض والطول'},
 {id:'plant-part-match',title:'النبتة بتعمل إيه؟',icon:'🌱',category:'think',tone:2,desc:'وصّل وظيفة من وظائف النبات للجزء اللي بيعملها في الرسم'},
 {id:'uphill-step',title:'اطلع تلّ الألوان',icon:'🗺️',category:'think',tone:1,desc:'اختار طريق يوصل لفوق، بحيث كل نقلة تبقى أعلى من مكانك'},
 {id:'rolling-race',title:'مين أسرع على الطريق؟',icon:'🚗',category:'count',tone:3,desc:'قارن العربيات من المسافة والوقت، وشوف كل واحدة بتعمل إيه في الدقّة'},
 {id:'room-time-slot',title:'إمتى المكان فاضي؟',icon:'📅',category:'count',tone:4,desc:'قارن مواعيد كرسيين في المكتبة، واختار وقت الاتنين فاضيين فيه'}
);
const B21_TESTS=[
 ['أثر الورق في الهوا','شكل الورقة',['مفرودة','مطويّة'],[['مكان الوقفة','نفس المكان','مكان تاني'],['الهوا','خفيف','قوي']]],
 ['كمّيّة النور في الصورة','عدد اللمبات',['لمبة','لمبتين'],[['الستارة','مفتوحة','مقفولة'],['المكان','الأوضة','البلكونة']]],
 ['مسافة عربية اللعبة','سطح الطريق',['ورق ناعم','قماش'],[['نقطة البداية','علامة أ','علامة ب'],['العربية','الحمرا','الزرقا']]],
 ['سرعة دَوَران المروحة اللعبة','سرعة الدَفْعة',['خفيفة','أقوى'],[['جسم اللعبة','نفس المروحة','مروحة تانية'],['الاتجاه','يمين','شمال']]],
 ['قدّ إيه العلبة بتصوّت','الحاجات اللي جوّه',['ورق','حبّات لعبة'],[['العلبة','علبة أ','علبة ب'],['طريقة الحركة','براحة','بسرعة']]],
 ['طول الخيال في الرسم','مكان النور',['قريب','بعيد'],[['المجسّم','نفس الدبدوب','لعبة تانية'],['زاوية النور','قدّام','من الجنب']]],
 ['أثر النور على نموّ النبتة في نموذج','عدد ساعات النور',['أربع','تمانية'],[['نوع النبتة','نفس النوع','نوع تاني'],['كمّية الميّه','قدّ بعض','كمّية تانية']]],
 ['أثر شكل المركب في نموذج','شكل المركب',['عريض','رفيع'],[['وزن المركب','نفس الوزن','وزن تاني'],['المَيّه','ساكنة','بتتحرّك']]],
 ['شكل الصوت في معمل اللعبة','قوّة الخبطة',['خفيفة','أقوى'],[['الطبلة','نفس الطبلة','طبلة تانية'],['مكان الخبطة','في النصّ','على الطرف']]]
];
function b21Fair(l,r){const [topic,goal,variants,ops]=B21_TESTS[l*3+r];const values=[[goal,...variants],...ops],order=values.map((_,i)=>(i+(l+r)%3)%3);return {topic,goal,values,order,guess:order.indexOf(0)};}
ENGINES['one-change-test']=ctx=>{
 const {topic,goal,values,order,guess}=b21Fair(ctx.level,ctx.round);let s=-1;
 ctx.show(`عايزين نشوف ${topic}. غيّر «${goal}» بس.`,ctx.level===0?'اللون البنفسجي جنب الحاجة اللي غيّرناها.':'اختار اختبار يغيّر الحاجة اللي بندوّر على أثرها، ويخلّي الباقي زي ما هو.',`<div class="b21-test-list">${order.map((pick,i)=>`<button data-fair="${i}" class="answer" aria-pressed="false"><b>اختبار ${ar(i+1)}</b><span>${values.map(([title,x,y],j)=>`<span class="${pick===j?'vary':''}"><strong>${title}</strong><small>${x} ${pick===j?' ← '+y:' = '+x}</small></span>`).join('')}</span></button>`).join('')}</div><div class="batch-controls"><button class="pill" data-fair-check disabled>قارن التجربتين</button></div>`);
 const keys=b8All(ctx,'[data-fair]'),check=ctx.area.querySelector('[data-fair-check]');keys.forEach((b,i)=>b.onclick=()=>{s=i;keys.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));check.disabled=false;ctx.note();});check.onclick=()=>s===guess?b8End(ctx,`غيّرنا «${goal}» بس، فالمقارنة أعدل.`):ctx.nudge(`الاختبار ده غيّر «${values[order[s]][0]}». دوّر على اختبار يغيّر «${goal}» بس.`);
};
function b21Magic(l,r){const matrix=l===0?[1+r,3+r,3+r,1+r]:[8,1,6,3,5,7,4,9,2];const n=l===0?2:3, shift=l===2?r+1:0;const arr=range(n*n).map(i=>{const x=i%n,y=Math.floor(i/n);return matrix[(r%2?x:y)*n+(r%2?y:x)]+shift;});const hidden=l===0?[0,1,3][r]:l===1?[0,4,7][r]:[1,6,8][r];const target=arr[hidden],sum=arr.slice(0,n).reduce((a,b)=>a+b);return {n,arr,hidden,target,sum};}
ENGINES['magic-sums']=ctx=>{
 const {n,arr,hidden,target,sum}=b21Magic(ctx.level,ctx.round),options=shuffled([target,target+1,Math.max(0,target-2)]);
 ctx.show(`حطّ رقم مكان علامة السؤال. مجموع كل صفّ وكل عمود لازم يساوي ${ar(sum)}.`,ctx.level===0?'ابدأ بالصفّ اللي فيه علامة السؤال.':'بعد ما تعرف الرقم، راجع العمود كمان.',`<div class="b21-magic" style="--m:${n}">${arr.map((v,i)=>`<span class="${hidden===i?'hole':''}">${hidden===i?'؟':ar(v)}</span>`).join('')}</div>${cellList(options.map(n=>({label:ar(n),html:`<strong>${ar(n)}</strong>`})),'b21-magic-answers')}`);
 b14Choices(ctx,options,n=>n===target,()=> 'اجمع الأرقام الظاهرة في الصفّ، واعرف فاضل كام لحدّ المجموع.',n=>{ctx.area.querySelector('.b21-magic .hole').textContent=ar(n);return `كل صفّ وكل عمود مجموعه ${ar(sum)}.`;});
};
const B21_NOUNS=[['🍎','تفّاحة','تفّاحتين','تفّاح'],['🍋','ليمونة','ليمونتين','ليمون'],['🐱','قطّة','قطّتين','قطط'],['🌼','وَردة','وردتين','ورود'],['📚','كتاب','كتابين','كُتب'],['🍌','موزة','موزتين','موز'],['🎈','بلونة','بلونتين','بلونات'],['🐦','عصفور','عصفورين','عصافير'],['🚗','عربية','عربيتين','عربيات']];
function b21Nouns(l,r){const [icon,...words]=B21_NOUNS[l*3+r],counts=[[1,2,3],[2,3,1],[3,1,2]],n=counts[l][r];return {icon,words,n,target:words[Math.min(n,3)-1]};}
function b21Props(icon,n){if(icon==='📚')return '<svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true"><rect x="5" y="3" width="22" height="25" rx="4" fill="#b7b5e8" stroke="#665a85" stroke-width="2"/><path d="M10 4v23m3-17h9m-9 4h7m-9 11h12" fill="none" stroke="#665a85" stroke-width="1.5"/></svg>';return pic(icon in EMOJI?icon:icon==='🧁'?'🍰':'⭐');}
ENGINES['arabic-number-forms']=ctx=>{
 const {icon,words,n,target}=b21Nouns(ctx.level,ctx.round),options=shuffled(ctx.level===0?[target,words[n%3]]:words);
 ctx.show('عدّ اللي في الصورة. أنهي كلمة تناسب العدد؟','في المصري فيه كلمة للواحد، وكلمة للاتنين، وكلمة للأكتر من اتنين.',`<div class="b21-nouns" aria-label="العدد ${ar(n)}">${range(n).map(()=>`<span>${b21Props(icon,n)}</span>`).join('')}</div>${cellList(options.map(w=>({label:w,html:`<strong>${w}</strong>`})),'b21-label-answers')}`);
 b14Choices(ctx,options,x=>x===target,()=> 'عدّ الرسومات مرّة كمان. كلمة الاتنين هنا آخرها «ين».',x=>`الاختيار المناسب: ${x}.`);
};
const B21_DOT=[['ب','ٮ',0,1],['ت','ٮ',2,0],['ث','ٮ',3,0],['ج','ح',0,1],['خ','ح',1,0],['ح','ح',0,0],['ش','س',3,0],['ض','ص',1,0],['ظ','ط',1,0]];
function b21Dot(l,r){const [letter,body,up,down]=B21_DOT[l*3+r];return {letter,body,up,down};}
ENGINES['arabic-point-workshop']=ctx=>{
 const {letter,body,up,down}=b21Dot(ctx.level,ctx.round);let a=0,b=0;
 ctx.show(`خلّي جسم الحرف شبه العيّنة: «${letter}».`,ctx.level===0?'النقط ممكن تبقى فوق أو تحت جسم الحرف.':'في حروف فيها نقط، وفي حروف من غير نقط.',`<div class="b21-letter-split"><div class="b21-dot-example"><small>العيّنة</small><b>${letter}</b></div><div class="b21-dot-work" data-bowl="${body==='ح'}"><div data-dots="up" aria-label="عدد النقط فوق"></div><b>${body}</b><div data-dots="down" aria-label="عدد النقط تحت"></div></div></div><div class="batch-controls"><button class="pill secondary" data-dot-up>نقطة فوق</button><button class="pill secondary" data-dot-down>نقطة تحت</button></div><div class="batch-controls"><button class="pill" data-dot-check>راجع الحرف</button><button class="pill soft" data-dot-reset>امسح النقط</button></div>`);
 const top=ctx.area.querySelector('[data-dots=up]'),bottom=ctx.area.querySelector('[data-dots=down]');
 function paint(){[[top,a],[bottom,b]].forEach(([e,n])=>{e.innerHTML='<i aria-hidden="true"></i>'.repeat(n);const text=`النقط ${e===top?'فوق':'تحت'}: ${ar(n)}`;e.setAttribute('aria-label',text);});}
 ctx.area.querySelector('[data-dot-up]').onclick=()=>{a=(a+1)%4;paint();ctx.note();};ctx.area.querySelector('[data-dot-down]').onclick=()=>{b=(b+1)%4;paint();ctx.note();};ctx.area.querySelector('[data-dot-reset]').onclick=()=>{a=b=0;paint();ctx.note();};ctx.area.querySelector('[data-dot-check]').onclick=()=>a===up&&b===down?b8End(ctx,`كوّنت حرف «${letter}».`):ctx.nudge('قارن بالعيّنة. عدّ النقط فوق، وبعدين عدّ النقط تحت أو في بطن الحرف.');paint();
};
const B21_AXES=[
 ['مستطيل','<rect x="26" y="37" width="108" height="86" rx="0"/>',[0,1]],['مُثلّث متساوي الساقين','<path d="M80 25l53 107H27Z"/>',[0]],['شكل قلب','<path d="M80 132C62 110 30 89 30 57 30 30 61 29 80 50 99 29 130 30 130 57c0 32-32 53-50 75z"/>',[0]],
 ['مربّع','<rect x="36" y="36" width="88" height="88"/>',[0,1,2,3]],['مُعيّن','<path d="M80 23l46 57-46 57-46-57Z"/>',[0,1]],['مُثلّث مختلف الأضلاع','<path d="M37 33l94 89H31Z"/>',[]],
 ['علامة زائد','<path d="M60 29h40v31h31v40h-31v31H60v-31H29V60h31z"/>',[0,1,2,3]],['شكل مائل','<path d="M47 38h82l-16 84H31z"/>',[]],['بيضاوي مايل','<ellipse cx="80" cy="80" rx="57" ry="30" transform="rotate(-45 80 80)"/>',[2,3]]
];
function b21Axis(l,r){const [name,shape,target]=B21_AXES[l*3+r],n=l===0?2:4;return {name,shape,target,n};}
const B21_AXLINES=['M80 13v134','M13 80h134','M30 30l100 100','M130 30l-100 100'];
const B21_AXNAMES=['خطّ واقف','خطّ نايم','مايل ناحية اليمين','مايل ناحية الشمال'];
ENGINES['axis-count']=ctx=>{
 const {name,shape,target,n}=b21Axis(ctx.level,ctx.round),marked=new Set();
 ctx.show(`أنهي خطوط تنفع نطوي عليها الشكل ده: ${name}؟`,ctx.level===0?'لو الناحيتين فوق بعض بالظبط بعد الطيّ، الخطّ ده ينفع.':'ينفع تختار أكتر من خطّ. ولو ولا خطّ ينفع، سيب الاختيارات فاضية.',`<div class="b21-axis-scene"></div><div class="b21-axis-options">${range(n).map(i=>`<button class="pill soft" data-axis="${i}" aria-pressed="false">${B21_AXNAMES[i]}</button>`).join('')}</div><div class="batch-controls"><button class="pill" data-axis-check>اختبر الطيّ</button></div>`);
 const keys=b8All(ctx,'[data-axis]'),fig=ctx.area.querySelector('.b21-axis-scene');function paint(){fig.innerHTML=`<svg viewBox="0 0 160 160" role="img" aria-label="${name}. خطوط مختارة: ${[...marked].map(i=>B21_AXNAMES[i]).join('، ')||'مفيش'}"><rect width="160" height="160" rx="14" fill="#edf4ff"/><g fill="#edbdd1" stroke="#845981" stroke-width="2">${shape}</g>${B21_AXLINES.slice(0,n).map((x,i)=>`<path d="${x}" fill="none" stroke="${marked.has(i)?'#583884':'#926f9b'}" opacity="${marked.has(i)?1:.52}" stroke-width="${marked.has(i)?3:1.25}" stroke-dasharray="5 5"/>`).join('')}</svg>`;keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(marked.has(i))));}
 keys.forEach((b,i)=>b.onclick=()=>{marked.has(i)?marked.delete(i):marked.add(i);paint();ctx.note();});ctx.area.querySelector('[data-axis-check]').onclick=()=>target.length===marked.size&&target.every(x=>marked.has(x))?b8End(ctx,target.length?`عدد خطوط التماثل هنا ${ar(target.length)}.`:'ولا خطّ من دول بيطابق الناحيتين.'):ctx.nudge('تخيّل تقلب ناحية من الشكل على الناحية التانية. هل كل الأركان هتيجي فوق بعض؟');paint();
};
const B21_CROP=[[[2,1,2],[2,2,2],[1,3,2]],[[3,2,2],[2,3,3],[3,1,3]],[[4,3,3],[3,5,2],[2,5,3]]];
function b21Crop(l,r){const [x,y,m]=B21_CROP[l][r],target=[x*m,y*m],choices=[target,[x*m,y*m+1],[x*m+1,y*m]];return {x,y,m,target,choices};}
function b21Dims([w,h]){return `<span>عرض ${ar(w)}</span> <span>طول ${ar(h)}</span>`;}
function b21CropArt([x,y],icon=false,units=.9){const k=Math.min(51/x,42/y)*units,w=x*k,h=y*k;return `<svg viewBox="0 0 62 56" aria-hidden="true"><rect x="${31-w/2}" y="${28-h/2}" width="${w}" height="${h}" rx="3" fill="${icon?'#abddc6':'#d4c3ed'}" stroke="#73598c" stroke-width="1.8"/>${icon?`<path d="M${31-w/4} ${28+h/10}l${w/4} ${-h/4} ${w/4} ${h/4}" stroke="#417965" stroke-width="1.8" fill="none"/>`:''}</svg>`;}
ENGINES['size-for-window']=ctx=>{
 const {x,y,m,target,choices}=b21Crop(ctx.level,ctx.round),opts=shuffled(choices),key=([a,b])=>`${ar(a)} × ${ar(b)}`;
 ctx.show('أنهي إطار يناسب الصورة من غير قصّ أو مطّ؟',`كبّر العرض والطول بنفس العدد: × ${ar(m)}. شوف العرض والطول تحت كل إطار.`,`<div class="b21-crop-source"><span>${b21CropArt([x,y],true)}</span><b>${b21Dims([x,y])}</b></div>${cellList(opts.map(v=>({label:key(v),html:`${b21CropArt(v)}<strong>${b21Dims(v)}</strong>`})),'b21-crop-answers')}`);
 b14Choices(ctx,opts,n=>n===target,()=> 'العرض والطول الاتنين لازم يتضربوا في نفس العدد.',n=>`المقاس ${key(n)} يكبّر الصورة من غير ما يغيّر شكلها.`);
};
const B21_PARTS=[['جُذور','بتمتصّ الميّه من التربة','M61 105l-9 24m9-24 15 23m-24 1-12 2m12-2-6 12m30-13 10 10m-10-10 2 15'],['ساق','شايلة أجزاء النبات، وبتوصل الميّه من الجُذور لباقي النبات','M61 105V53'],['وَرق','بيستخدم النور عشان النبات يصنع غذاءه','M61 86q-30 0-34-23 24 1 34 23zm0-14q12-22 33-20-3 23-33 20z'],['زَهْرة','جزء من بعض النباتات، وبتساعد النبات يكوّن بذور','M61 53c-17 5-21-12-9-13-11-12 6-22 9-8 3-14 20-4 9 8 12 1 8 18-9 13z']];
function b21Plant(l,r){const targets=[[0,1,2],[3,1,0],[2,0,3]],target=targets[l][r],choices=l===0?[target,(target+1)%3]:range(4);return {target,choices};}
ENGINES['plant-part-match']=ctx=>{
 const {target,choices}=b21Plant(ctx.level,ctx.round),options=shuffled(choices);
 ctx.show(`أنهي جزء من النبات ${B21_PARTS[target][1]}؟`,'اختار اسم الجزء، وشوف مكانه في الرسمة.',`<div class="b21-plant"><svg viewBox="0 0 124 155" role="img" aria-label="رسمة نبات فيها جذور وساق وورق وزهرة"><rect width="124" height="155" rx="14" fill="#e7f5e9"/><path d="M0 106h124v35a14 14 0 0 1-14 14H14a14 14 0 0 1-14-14z" fill="#f4dfa8"/>${B21_PARTS.map((a,i)=>`<path data-plant-mark="${i}" d="${a[2]}" stroke="${i===0?'#8e6e56':'#477e62'}" fill="${i===2?'#8dcc9b':i===3?'#ef9cb8':'none'}" stroke-width="${i===1?6:3}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}<circle cx="61" cy="42" r="4" fill="#e7b95c"/></svg></div>${cellList(options.map(n=>({label:B21_PARTS[n][0],html:`<strong>${B21_PARTS[n][0]}</strong>`})),'b21-label-answers')}`);
 b14Choices(ctx,options,n=>n===target,()=> 'اقرأ وظيفة الجزء، وبُصّ هو موجود فين بالنسبة للأرض.',n=>{ctx.area.querySelector(`[data-plant-mark="${n}"]`).classList.add('plant-pick');return `الجزء ده اسمه «${B21_PARTS[n][0]}».`;});
};
const B21_HILLS=[[[0,1,2,5,8],[0,3,4,5,8],[0,3,6,7,8]],[[0,1,5,6,10,11,15],[0,4,8,9,13,14,15],[0,1,2,6,5,9,10,14,15]],[[0,1,2,3,8,7,12,17,18,23,24],[0,5,6,7,2,3,4,9,14,19,24],[0,5,10,11,16,15,20,21,22,23,24]]];
function b21Hill(l,r){const n=3+l,known=B21_HILLS[l][r],board=range(n*n).map(i=>known.includes(i)?1+(l===2?2:1)*known.indexOf(i):(i*3+r+l)%Math.max(2,n+(l?3:0)));const neighbors=i=>[i%n>0?i-1:-1,i%n<n-1?i+1:-1,i>=n?i-n:-1,i+n<board.length?i+n:-1].filter(j=>j>=0&&board[j]>board[i]),end=board.length-1;return {n,board,end,neighbors,known};}
ENGINES['uphill-step']=ctx=>{
 const {n,board,end,neighbors}=b21Hill(ctx.level,ctx.round);let path=[0];
 ctx.show('ابدأ من أوّل مربّع ملوّن واطلع لحدّ النجمة. كل نقلة على رقم أكبر.', 'ينفع يمين أو شمال أو فوق أو تحت. مش على المايل.',`<div class="b21-hill" dir="ltr" style="--hill:${n}"></div><p class="sub b21-hill-status" role="status"></p><div class="batch-controls"><button class="pill soft" data-hill-undo>ارجع خطوة</button><button class="pill soft" data-hill-reset>من الأول</button></div>`);
 const row=ctx.area.querySelector('.b21-hill'),state=ctx.area.querySelector('.b21-hill-status'),undo=ctx.area.querySelector('[data-hill-undo]');
 function paint(){const at=path.at(-1),next=neighbors(at);row.innerHTML=board.map((v,i)=>`<button data-hill="${i}" class="${at===i?'here':''} ${path.includes(i)?'visited':''} ${i===end?'peak':''} ${next.includes(i)?'step':''}" aria-label="ارتفاع ${ar(v)}${i===0?'، البداية':i===end?'، النجمة':''}${at===i?'، مكانك الحالي':''}">${ar(v)}${i===end?'<small aria-hidden="true">★</small>':''}</button>`).join('');state.textContent=`مكانك على ارتفاع ${ar(board[at])}.`;undo.disabled=path.length===1;
  b8All(ctx,'[data-hill]').forEach((b,i)=>b.onclick=()=>{if(!next.includes(i)){ctx.nudge('اختار مربّع جنبك ورقمه أكبر.');return;}path.push(i);paint();row.querySelector(`[data-hill="${i}"]`).focus({preventScroll:true});if(i===end)b8End(ctx,'وصلت للنجمة من غير ما تنزل أيّ خطوة.');else if(!neighbors(i).length)ctx.nudge('السكة دي وقفت. ارجع خطوة وجرّب طريق تاني.');else ctx.note();});
 }
 undo.onclick=()=>{if(path.length>1){path.pop();paint();ctx.note();}};ctx.area.querySelector('[data-hill-reset]').onclick=()=>{path=[0];paint();ctx.note();};paint();
};
const B21_RACES=[[[2,1,4,1],[3,1,2,1],[3,1,3,1]],[[6,2,6,3],[4,2,4,1],[8,2,8,2]],[[6,2,8,4],[9,3,12,3],[6,2,9,3]]];
function b21Race(l,r){const [a,t,b,u]=B21_RACES[l][r];const target=a*u>b*t?0:a*u<b*t?1:2;return {rows:[[a,t],[b,u]],target};}
ENGINES['rolling-race']=ctx=>{
 const {rows,target}=b21Race(ctx.level,ctx.round),labels=['الزرقا','الورديّة','نفس السرعة'],options=shuffled(labels),active=[0,0];
 ctx.show('سرعة أنهي عربية أكبر؟',ctx.level===0?'الاتنين بيتحرّكوا لنفس المدّة. قارن المسافة.':ctx.level===1?'قارن الوقت لنفس المسافة.':'اقسم مسافة كل عربية على وقتها. دوس «دقّة» وشوف كل واحدة بتعدّي كام خانة في الدقّة.',`<div class="b21-race">${rows.map(([n,t],i)=>`<div><strong>${labels[i]}: ${ar(n)} خانة في ${t===1?'دقّة واحدة':t===2?'دقّتين':`${ar(t)} دقّات`}</strong><div class="b21-race-track ${i?'pink':''}" style="--n:${n}" dir="ltr" data-track="${i}">${range(n).map(()=>'<span aria-hidden="true"></span>').join('')}</div></div>`).join('')}</div><div class="batch-controls"><button class="pill secondary" data-race-tick>دقّة واحدة</button><button class="pill soft" data-race-reset>من الأول</button></div>${cellList(options.map(x=>({label:x,html:`<strong>${x}</strong>`})),'b21-label-answers')}`);
 const tracks=b8All(ctx,'[data-track]');function paint(){tracks.forEach((t,i)=>{const spots=[...t.children];spots.forEach((s,j)=>s.classList.toggle('filled',j<active[i]));t.setAttribute('aria-label',`قطعت ${ar(active[i])} خانة`);});}
 ctx.area.querySelector('[data-race-tick]').onclick=()=>{rows.forEach(([n,t],i)=>active[i]=Math.min(n,active[i]+n/t));paint();};ctx.area.querySelector('[data-race-reset]').onclick=()=>{active.fill(0);paint();};
 b14Choices(ctx,options,x=>x===labels[target],()=> 'قارن عدد الخانات لكل دقّة، مش طول الطريق لوحده.',x=>target===2?'الاتنين بيعدّوا نفس عدد الخانات في الدقّة.':`${x} بتعدّي خانات أكتر في كل دقّة.`);paint();
};
const B21_TIMES=[[[[0,1],[2]],[[0,2],[1]],[[1,2],[1,3]]],[[[0,1,4],[2,3]],[[0,4],[1,3,5]],[[1,3,4],[0,2]]],[[[0,2,6],[1,3,4,7]],[[0,2,4,7],[1,3,6]],[[1,3,5,7],[0,2,4]]]];
function b21Room(l,r){const busy=B21_TIMES[l][r],n=[4,6,8][l],target=range(n).find(i=>busy.every(x=>!x.includes(i))),start=l===0?1:2+r;return {busy,n,start,target};}
ENGINES['room-time-slot']=ctx=>{
 const {busy,n,start,target}=b21Room(ctx.level,ctx.round);let picked=-1;
 ctx.show('نوح وأنس عايزين يقعدوا سوا. اختار الوقت اللي الكرسيين فاضيين فيه.',ctx.level===0?'الدائرة معناها فاضي. علامة × معناها مشغول.':'اقرأ العمود من فوق لتحت. عايزين دايرتين في نفس العمود.',`<div class="b21-room" style="--n:${n}"><p>كرسي نوح</p><div>${range(n).map(i=>`<span class="${busy[0].includes(i)?'busy':''}" aria-label="${busy[0].includes(i)?'مشغول':'فاضي'}">${busy[0].includes(i)?'×':'●'}</span>`).join('')}</div><p>كرسي أنس</p><div>${range(n).map(i=>`<span class="${busy[1].includes(i)?'busy':''}" aria-label="${busy[1].includes(i)?'مشغول':'فاضي'}">${busy[1].includes(i)?'×':'●'}</span>`).join('')}</div><p>الساعة</p><div>${range(n).map(i=>`<button data-room-hour="${i}" aria-pressed="false" aria-label="الساعة ${ar(start+i)}">${ar(start+i)}</button>`).join('')}</div></div><div class="batch-controls"><button class="pill" data-room-check disabled>اختار الوقت</button></div>`);
 const keys=b8All(ctx,'[data-room-hour]'),check=ctx.area.querySelector('[data-room-check]');keys.forEach((b,i)=>b.onclick=()=>{picked=i;keys.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));check.disabled=false;ctx.note();});check.onclick=()=>picked===target?b8End(ctx,`الساعة ${ar(start+target)} الكرسيين فاضيين.`):ctx.nudge('لازم العلامتين في عمود الوقت ده يبقوا دايرتين. جرّب عمود تاني.');
};


;

'use strict';
GAMES.push(
 {id:'packing-leftovers',title:'إيه اللي فضل برّه؟',icon:'📦',category:'count',tone:2,desc:'املأ العلب بأكبر عدد ممكن، واحسب القطع اللي ما كملتش علبة'},
 {id:'path-with-dominoes',title:'غطّي الأرض بقطع طويلة',icon:'🧱',category:'think',tone:4,desc:'كل قطعة تغطّي خانتين جنب بعض. غطّي كل الأرض من غير ما قطعتين يركبوا على بعض'},
 {id:'first-in-dictionary',title:'مين ييجي الأول في القاموس؟',icon:'📚',category:'look',tone:1,desc:'استخدم سطر الحروف أوّل كل كلمة وبعدها عشان تلاقي الكلمة اللي تيجي الأول'},
 {id:'film-excerpt',title:'قصّ لقطة من الفيلم',icon:'🎭',category:'count',tone:0,desc:'اقرأ طول اللقطات، واختار واحدة تشيلها عشان الفيلم يوصل للمدّة المطلوبة'},
 {id:'flash-together',title:'لمبتين ينوروا سوا',icon:'💡',category:'think',tone:3,desc:'كل لمبة بتنور كل كام دقّة. اعرف أول دقّة اللمبتين ينوروا فيها سوا'},
 {id:'two-halves-floor',title:'نصّين يملوا مربّع',icon:'🔷',category:'count',tone:5,desc:'عدّ المربّعات الملوّنة، ووصّل كل نصّين عشان يبقوا مربّع كامل'},
 {id:'water-mix',title:'ذاب ولا لسه باين؟',icon:'💧',category:'think',tone:5,desc:'توقّع إيه اللي هيدوب في الميّه وشوف النتيجة في رسمة نموذج'},
 {id:'animal-shelter',title:'مين في البيت ده؟',icon:'🐢',category:'look',tone:2,desc:'اختار بين مساكن الحيوانات على حسب الحيوان أو وصف مسكنه'},
 {id:'arabic-join-break',title:'هنا الخطّ يقف',icon:'📚',category:'look',tone:4,desc:'لاحظ الحرف اللي ما بيربطش باللي بعده في الكلمة العربية'},
 {id:'earlier-date',title:'أنهي بطاقة أقدم؟',icon:'📅',category:'count',tone:3,desc:'بُصّ على السنة ثم الشهر ثم اليوم عشان ترتّب بطاقات التاريخ'},
 {id:'nearest-bench',title:'رقم قريب من العشرة',icon:'🔢',category:'count',tone:1,desc:'دوّر على أقرب عشرة أو أقرب مية بمساعدة خط الأرقام'},
 {id:'find-the-label-rule',title:'إيه السرّ في المجموعة؟',icon:'🔎',category:'think',tone:0,desc:'استنتج صفة واحدة مشتركة بين الأشكال اللي دخلت، ومش موجودة في اللي برّه'}
);
const B23_PACK=[[[5,2],[7,3],[9,4]],[[12,5],[14,4],[17,5]],[[21,4],[23,6],[27,7]]];
function b23Pack(l,r){const [n,per]=B23_PACK[l][r];return {n,per,remain:n%per,limit:Math.floor(n/per)};}
ENGINES['packing-leftovers']=ctx=>{
 const {n,per,remain,limit}=b23Pack(ctx.level,ctx.round);let made=0;
 ctx.show(`عندنا ${ar(n)} قطعة، والعلبة تستحمل ${ar(per)}. كام قطعة هتفضل بعد ما نملأ كل العلب اللي نقدر عليها؟`,'دوس «املأ علبة» عشان تنقل مجموعة كاملة مرّة واحدة.',`<div class="b23-crate-status" role="status"></div><div class="b23-crate-pieces" aria-hidden="true"></div><div class="batch-controls"><button class="pill" data-pack-add>املأ علبة</button><button class="pill soft" data-pack-undo>فرّغ آخر علبة</button></div><div class="b23-pack-options">${range(per).map(i=>`<button data-pack-left="${i}">${ar(i)}</button>`).join('')}</div>`);
 const add=ctx.area.querySelector('[data-pack-add]'),undo=ctx.area.querySelector('[data-pack-undo]'),status=ctx.area.querySelector('.b23-crate-status'),visual=ctx.area.querySelector('.b23-crate-pieces');
 function paint(){const left=n-made*per;status.textContent=`العلب المليانة: ${ar(made)}. القطع برّه: ${ar(left)}.`;visual.innerHTML=range(n).map(i=>`<i class="${i<made*per?'used':''}"></i>`).join('');add.disabled=made===limit;undo.disabled=!made;}
 add.onclick=()=>{made++;paint();ctx.note();};undo.onclick=()=>{made--;paint();ctx.note();};b8All(ctx,'[data-pack-left]').forEach((b,i)=>b.onclick=()=>made<limit?ctx.nudge('لسّه فيه قطع تملأ علبة كمان.'):i===remain?b8End(ctx,`فضل ${ar(remain)} قطعة من غير علبة كاملة.`):ctx.nudge('عدّ القطع اللي برّه العلب.'));paint();
};
const B23_DOM=[[[2,2,[]],[2,3,[]],[3,2,[]]],[[3,3,[0]],[3,4,[0,1]],[4,3,[10,11]]],[[4,4,[1,2,12,13]],[4,4,[0,4,11,15]],[4,5,[5,6,13,14]]]];
function b23Dom(l,r){const [w,h,bad]=B23_DOM[l][r];return {w,h,bad};}
ENGINES['path-with-dominoes']=ctx=>{
 const {w,h,bad}=b23Dom(ctx.level,ctx.round);let pick=-1;const pairs=[];
 ctx.show('غطّي كل الخانات الفاتحة. كل قطعة لازم تمسك في خانتين جنب بعض.',ctx.level===0?'دوس على خانة، وبعدين على اللي جنبها.':'الخانات اللي عليها × مقفولة. لو الطريق قفل، شيل آخر قطعة.',`<div class="b23-dominoes" dir="ltr" style="--d:${w}"></div><div class="batch-controls"><button class="pill soft" data-dom-undo>شيل آخر قطعة</button><button class="pill soft" data-dom-reset>من الأول</button></div>`);
 const board=ctx.area.querySelector('.b23-dominoes'),undo=ctx.area.querySelector('[data-dom-undo]');function paint(){board.innerHTML=range(w*h).map(i=>{const c=pairs.findIndex(x=>x.includes(i)),blocked=bad.includes(i);return `<button data-dom="${i}" ${blocked||c>=0?'disabled':''} class="${blocked?'blocked':i===pick?'chosen':c>=0?`covered cover-${c%4}`:''}" aria-label="صف ${ar(Math.floor(i/w)+1)} وخانة ${ar(i%w+1)}${blocked?'، مقفولة':c>=0?'، متغطّية':''}" aria-pressed="${i===pick}">${blocked?'×':c>=0?ar(c+1):'·'}</button>`;}).join('');undo.disabled=!pairs.length&&pick<0;
  b8All(ctx,'[data-dom]').forEach((b,i)=>b.onclick=()=>{if(pick===i){pick=-1;paint();return;}if(pick<0){pick=i;paint();board.querySelector(`[data-dom="${i}"]`).focus({preventScroll:true});ctx.note();return;}const near=Math.abs(pick%w-i%w)+Math.abs(Math.floor(pick/w)-Math.floor(i/w))===1;if(!near){ctx.nudge('القطعة لازم تقع على خانتين بيلمسوا بعض من الجنب.');return;}pairs.push([pick,i]);pick=-1;paint();const next=board.querySelector('button:not([disabled])');next?.focus({preventScroll:true});if(pairs.length*2===w*h-bad.length)b8End(ctx,'الأرض اتغطّت كلها من غير تداخل.');else ctx.note();});
 }
 undo.onclick=()=>{if(pick>=0)pick=-1;else pairs.pop();paint();ctx.note();};ctx.area.querySelector('[data-dom-reset]').onclick=()=>{pairs.length=0;pick=-1;paint();ctx.note();};paint();
};
const B23_DICT=[['باب','تفاح','موز'],['نمر','جمل','قمر'],['دب','فيل','ورد'],['بيت','بحر','بوم'],['جبل','جرس','جزر'],['ورد','وجبة','وعد'],['مربع','مرساة','مرح'],['قمر','قماش','قمح'],['سماح','سماق','سماعة']];
const B23_ARABC='ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
function b23Dict(l,r){const words=B23_DICT[l*3+r],norm=s=>s.replace(/[أإآ]/g,'ا').replace(/ء/g,'ا');const cmp=(a,b)=>{a=norm(a);b=norm(b);for(let i=0;i<Math.min(a.length,b.length);i++){const delta=B23_ARABC.indexOf(a[i])-B23_ARABC.indexOf(b[i]);if(delta)return delta;}return a.length-b.length;};const sorted=[...words].sort(cmp);return {words,target:sorted[0]};}
ENGINES['first-in-dictionary']=ctx=>{
 const {words,target}=b23Dict(ctx.level,ctx.round),options=shuffled(words);
 ctx.show('لو هنرتّب كلمات القاموس، أنهي كلمة تيجي الأوّل؟',ctx.level===0?'بُصّ على أول حرف. ابدأ من الألف في الشريط.':'لو الحروف الأولى زيّ بعض، كمّل لحدّ أوّل حرف مختلف.',`<div class="b23-alphabet">${Array.from(B23_ARABC,x=>`<span>${x==='ا'?'أ':x}</span>`).join('')}</div>${cellList(options.map(x=>({label:x,html:`<strong>${x}</strong>`})),'b21-label-answers')}`);
 b14Choices(ctx,options,x=>x===target,()=> 'قف عند أول حرف مختلف، وشوف ترتيبه في الشريط.',x=>`«${x}» تيجي قبل الكلمتين التانيين.`);
};
const B23_FILM=[[[1,2,3,0],[2,4,3,1],[4,2,5,2]],[[3,6,4,1,2],[6,2,4,0,3],[5,7,4,2,2]],[[9,5,7,3,4,11],[8,11,4,1,5,9],[6,12,7,4,2,9]]];
function b23Film(l,r){const raw=B23_FILM[l][r],i=raw[3],parts=[...raw.slice(0,3),...raw.slice(4)],goal=parts.reduce((a,b)=>a+b,0)-parts[i];return {i,parts,goal};}
ENGINES['film-excerpt']=ctx=>{
 const {i,parts,goal}=b23Film(ctx.level,ctx.round),icons=['🌞','🌳','🐦','🌙','🐢'];let chosen=-1;
 ctx.show(`الفيلم لازم يبقى ${ar(goal)} ثانية بالظبط. شيل لقطة واحدة.`,ctx.level===0?'الرقم تحت كل صورة هو وقت اللقطة.':'جرّب تشيل لقطة وشوف طول الفيلم لو شلناها.',`<div class="b23-film-strip">${parts.map((v,j)=>`<button data-film-cut="${j}" aria-pressed="false" aria-label="لقطة ${ar(j+1)}، ${ar(v)} ثانية">${pic(icons[j])}<strong>${ar(v)} ث</strong></button>`).join('')}</div><p class="sub b23-video-total" role="status"></p><div class="batch-controls"><button class="pill" data-film-check disabled>راجع طول الفيلم</button></div>`);
 const keys=b8All(ctx,'[data-film-cut]'),check=ctx.area.querySelector('[data-film-check]');function paint(){keys.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===chosen)));ctx.area.querySelector('.b23-video-total').textContent=`طول الفيلم دلوقتي: ${ar(parts.reduce((a,b,j)=>a+(j===chosen?0:b),0))} ثانية.`;check.disabled=chosen<0;}
 keys.forEach((b,j)=>b.onclick=()=>{chosen=chosen===j?-1:j;paint();ctx.note();});check.onclick=()=>chosen===i?b8End(ctx,`طول الفيلم بقى ${ar(goal)} ثانية بعد ما شلنا اللقطة.`):ctx.nudge('اختار لقطة تانية وقارن المدة الباقية بالمطلوب.');paint();
};
const B23_SYNC=[[[2,3],[2,4],[3,3]],[[3,4],[4,6],[2,5]],[[5,6],[6,9],[4,7]]];
function b23Sync(l,r){const [a,b]=B23_SYNC[l][r],end=[9,15,32][l],target=range(end).map(i=>i+1).find(i=>i%a===0&&i%b===0);return {a,b,end,target};}
ENGINES['flash-together']=ctx=>{
 const {a,b,end,target}=b23Sync(ctx.level,ctx.round),marks=range(end).map(i=>i+1);let n=0;
 ctx.show(`اللمبة الزرقا بتنور كل ${ar(a)}، والورديّة كل ${ar(b)} دقّات. أول مرّة ينوروا سوا إمتى؟`,'اختار رقم دقّة. النقطتين معناهم إن الاتنين منوّرين فيها.',`<div class="b23-sync" dir="ltr">${marks.map(i=>`<button data-sync="${i}" aria-pressed="false"><span aria-hidden="true"><i class="${i%a===0?'lit':''}"></i><i class="${i%b===0?'lit':''}"></i></span>${ar(i)}</button>`).join('')}</div><div class="batch-controls"><button class="pill" data-sync-check disabled>راجع الدقّة</button></div>`);
 const keys=b8All(ctx,'[data-sync]'),check=ctx.area.querySelector('[data-sync-check]');keys.forEach((b,i)=>b.onclick=()=>{n=marks[i];keys.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));check.disabled=false;ctx.note();});check.onclick=()=>n===target?b8End(ctx,`أول دقّة نوروا فيها سوا: رقم ${ar(target)}.`):ctx.nudge(n%a||n%b?'دوّر على المربّع اللي فيه النقطتين منوّرين.':'ده وقت بينوروا فيه سوا، بس فيه دقّة قبلها بيحصل فيها نفس الشّيء.');
};
const B23_HALF=[[[2,2],[1,4],[3,2]],[[3,4],[2,6],[4,4]],[[5,6],[3,8],[4,10]]];
function b23Half(l,r){const [full,half]=B23_HALF[l][r];return {full,half,target:full+half/2};}
ENGINES['two-halves-floor']=ctx=>{
 const {full,half,target}=b23Half(ctx.level,ctx.round),options=shuffled([target,target+1,full+half]),unique=[...new Set(options)];
 ctx.show('كل نصّين ملوّنين يعملوا مربّع كامل. كام مربّع كامل نقدر نكوّن من اللون اللي قدّامنا؟','عدّ المربّعات الكاملة، وبعدين اجمع المثلّثات اتنين اتنين.',`<div class="b23-halves" dir="ltr" aria-label="${ar(full)} مربّعات ملوّنة و${ar(half)} أنصاف">${range(full+half).map((_,i)=>`<i class="${i<full?'full':'half'} ${i%2?'flip':''}" aria-hidden="true"></i>`).join('')}</div>${cellList(unique.map(n=>({label:ar(n),html:`<strong>${ar(n)}</strong>`})),'b21-label-answers')}`);
 b14Choices(ctx,unique,n=>n===target,()=> 'المثلّث الواحد نصّ، مش مربّع كامل. عدّ كل اتنين مع بعض.',n=>`الأجزاء الملوّنة تعمل ${ar(n)} مربّعات كاملة.`);
};
const B23_WATER=[['مَلح',true,'🧂'],['سُكّر',true,'🔷'],['رَمل',false,'🏖️'],['حصى',false,'🪨']];
const B23_MIX=[[[0,2],[1,3],[1,2]],[[0,2,3],[0,1,3],[1,2,3]],[[3,1,0,2],[2,0,3,1],[3,2,1,0]]];
function b23Water(l,r){return B23_MIX[l][r].map(i=>B23_WATER[i]);}
ENGINES['water-mix']=ctx=>{
 const items=b23Water(ctx.level,ctx.round),picks=new Set();
 ctx.show('أنهي حاجات بتذوب في الميّه في المثال ده؟ اختارها في الرسم، وبعدين جرّب.', 'هنا الكمّية صغيرة. الحاجة اللي دابت لسه موجودة جوّه الميّه حتى لو مش شايفين حبيباتها.',`<div class="b23-water-grid">${items.map(([title,yes,icon],i)=>`<button data-dissolve="${i}" aria-pressed="false"><span class="b23-tumbler" aria-hidden="true"><i></i><i></i><i></i></span><strong>${title}</strong></button>`).join('')}</div><div class="batch-controls"><button class="pill" data-dissolve-check>جرّب في الرسمة</button></div>`);
 const keys=b8All(ctx,'[data-dissolve]');keys.forEach((b,i)=>b.onclick=()=>{picks.has(i)?picks.delete(i):picks.add(i);b.setAttribute('aria-pressed',String(picks.has(i)));keys.forEach(x=>x.classList.remove('dissolved'));ctx.note();});ctx.area.querySelector('[data-dissolve-check]').onclick=()=>{if(items.every((x,i)=>x[1]===picks.has(i))){keys.forEach((b,i)=>b.classList.toggle('dissolved',items[i][1]));b8End(ctx,'الملح والسكّر ممكن يدوبوا في الميّه. الرمل والحصى مش بيدوبوا بالطريقة دي.');}else ctx.nudge('الرمل والحصى ممكن يفضلوا باينين في الكوباية. جرّب تاني.');};
};
const B23_HOMES=[['سرطان ناسِك','صدفة فاضية','🐚','بيحمي جسمه الطري جوّه صدفة من حيوان تاني.'],['عصفور','عِشّ','🐦','عصافير كتير بتعمل عِشّ للبيض أو للصغار.'],['قُنْدُس','بيت من فروع في الميّه','🌊','القندس بيعمل بيت من فروع ومواد تانية، في الميّه أو جنبها.'],['أرنب بري','جُحر','🐰','أنواع من الأرانب البرية بتستعمل أنفاق وأماكن تحت الأرض.']];
const B23_HOMEORDER=[[0,1,3],[2,0,1],[3,2,0]];
function b23Home(l,r){const i=B23_HOMEORDER[l][r],swap=l===2,options=range(swap?4:l===0?2:3).map(n=>B23_HOMES[(i+n)%4]);return {animal:B23_HOMES[i],options,swap};}
ENGINES['animal-shelter']=ctx=>{
 const {animal,options,swap}=b23Home(ctx.level,ctx.round),list=shuffled(options),answer=swap?0:1;
 ctx.show(swap?`أنهي حيوان نربطه بالوصف ده؟ ${animal[3]}`:`فين ممكن يعيش «${animal[0]}»؟`,swap?'اقرأ الوصف. مش كل الحيوانات بتبني بيتها بنفسها.':'البيوت في الرسم أمثلة. حيوانات تانية ممكن تسكن في مكان شبهها.',`${swap?'':`<div class="b23-home-hint">${pic(animal[2])}</div>`}${cellList(list.map(x=>({label:x[answer],html:`<strong>${x[answer]}</strong>`})),'b21-label-answers')}`);
 b14Choices(ctx,list,x=>x===animal,()=> 'اقرأ تاني اسم الحيوان أو وصف بيته. شوف لو البيت فوق، تحت، أو قريب من الميّه.',x=>x[3]);
};
const B23_JOIN=[['با','دا','سا'],['ما','زا','تا'],['فا','وا','نا'],['ور','سر','صر'],['نو','رو','جو'],['دن','تن','كن'],['زر','شر','بر'],['دف','قف','لف'],['وط','مط','بط']];
function b23Join(l,r){const pairs=B23_JOIN[l*3+r],target=pairs.find(s=>'ادذرزو'.includes(s[0]));return {pairs,target};}
ENGINES['arabic-join-break']=ctx=>{
 const {pairs,target}=b23Join(ctx.level,ctx.round),options=shuffled(pairs);
 ctx.show('أنهي اختيار فيه الحرف الأوّل مش ماسك في الحرف اللي بعده؟',ctx.level===0?'بُصّ لو فيه فراغ بين الحرفين.':'الألف والدال والذال والراء والزاي والواو مش بيمسكوا في الحرف اللي بعدهم.',cellList(options.map(x=>({label:x,html:`<strong class="b23-joining">${x}</strong>`})),'b21-label-answers'));
 b14Choices(ctx,options,x=>x===target,()=> 'اقرأ من اليمين للشمال. فيه حرف بيقف ومبيمدّش خطّ للحرف اللي بعده.',x=>`الحرف «${x[0]}» هنا مش بيمسك في اللي بعده.`);
};
const B23_DATES=[[[2026,3,4],[2026,3,1],[2026,3,9]],[[2026,10,9],[2026,10,11],[2026,10,3]],[[2027,1,14],[2027,1,12],[2027,1,19]],[[2027,3,5],[2027,1,15],[2027,4,1]],[[2026,11,12],[2026,10,18],[2026,11,10]],[[2027,9,4],[2027,9,1],[2027,8,29]],[[2025,12,30],[2026,1,2],[2025,11,17]],[[2028,1,1],[2027,12,23],[2028,1,7]],[[2026,6,2],[2026,6,1],[2025,7,24]]];
function b23Dates(l,r){const cards=B23_DATES[l*3+r];const target=[...cards].sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2])[0];return {cards,target};}
const b23DateKey=a=>`يوم ${ar(a[2])}، شهر ${ar(a[1])}، سنة ${ar(a[0])}`;
ENGINES['earlier-date']=ctx=>{
 const {cards,target}=b23Dates(ctx.level,ctx.round),opts=shuffled(cards);
 ctx.show('أنهي تاريخ من التلاتة حصل الأول؟',ctx.level===0?'الشهر والسنة زيّ بعض. قارن اليوم بس.':ctx.level===1?'قارن الشهر، ولو نفس الشهر قارن اليوم.':'ابدأ بالسنة، وبعدين الشهر، وبعدين اليوم لو اللي قبلهم زيّ بعض.',cellList(opts.map(a=>({label:b23DateKey(a),html:`<strong class="b23-date-stamp"><span>يوم ${ar(a[2])}</span><span>شهر ${ar(a[1])}</span><span>سنة ${ar(a[0])}</span></strong>`})),'b21-label-answers'));
 b14Choices(ctx,opts,x=>x===target,()=> 'التاريخ الأقدم ييجي الأول في ترتيب السنين والشهور والأيام.',x=>`أقدم تاريخ هنا: ${b23DateKey(x)}.`);
};
const B23_ROUNDS=[[[2,10],[7,10],[14,10]],[[26,10],[42,10],[55,10]],[[132,100],[289,100],[650,100]]];
function b23Near(l,r){const [n,step]=B23_ROUNDS[l][r],lo=Math.floor(n/step)*step,hi=lo+step,target=n-lo>=hi-n?hi:lo;return {n,step,lo,hi,target};}
ENGINES['nearest-bench']=ctx=>{
 const {n,step,lo,hi,target}=b23Near(ctx.level,ctx.round),pct=(n-lo)*100/step,options=shuffled([lo,hi]);
 ctx.show(`الرقم ${ar(n)} أقرب لأنهي ${step===10?'عشرة':'ميّة'}؟`, 'لو في النصّ بالظبط، في اللعبة دي بنختار الرقم الأكبر.',`<div class="b23-numberline" dir="ltr"><span>${ar(lo)}</span><div><i style="--p:${pct}%"><b>${ar(n)}</b></i></div><span>${ar(hi)}</span></div>${cellList(options.map(a=>({label:ar(a),html:`<strong>${ar(a)}</strong>`})),'b21-label-answers')}`);
 b14Choices(ctx,options,x=>x===target,()=> 'قارن مكان العلامة بطرفَي الخطّ. لو في النصّ خُد الأكبر.',x=>`نقرّب ${ar(n)} لحدّ ${ar(x)}.`);
};
const B23_RULES=[['لونها بنفسجي',a=>a[0]===0],['لونها أخضر',a=>a[0]===1],['كلها دواير',a=>a[1]===0],['كلها مربّعات',a=>a[1]===1],['كلها صغيرة',a=>a[2]===0],['كلها كبيرة',a=>a[2]===1]];
function b23Rule(l,r){const target=[[0,2,4],[3,1,5],[5,2,1]][l][r],space=range(8).map(i=>[i&1,i>>1&1,i>>2&1]);const n=l===2?4:3,yes=space.filter(B23_RULES[target][1]).slice(0,n),no=space.filter(a=>!B23_RULES[target][1](a)).slice(0,n),opts=[target,(target+2)%6,(target+4)%6];return {target,yes,no,opts};}
ENGINES['find-the-label-rule']=ctx=>{
 const {target,yes,no,opts}=b23Rule(ctx.level,ctx.round),options=shuffled(opts),icon=a=>{const [color,shape,size]=a,desc=`${shape?'مربّع':'دايرة'} ${color?'أخضر':'بنفسجي'} ${size?'كبير':'صغير'}`;return `<i class="${color?'green':'purple'} ${shape?'square':'circle'} ${size?'big':'small'}" role="img" aria-label="${desc}"></i>`;};
 ctx.show('إيه الصفة اللي موجودة في كل اللي جوّه ومش موجودة في أيّ شكل برّه؟','قارن اللون والشكل والحجم. مش لازم الباقي يبقى زي بعض.',`<div class="b23-rulegroups"><section><b>جوّه</b><div>${yes.map(icon).join('')}</div></section><section><b>برّه</b><div>${no.map(icon).join('')}</div></section></div>${cellList(options.map(i=>({label:B23_RULES[i][0],html:`<strong>${B23_RULES[i][0]}</strong>`})),'b21-label-answers')}`);
 b14Choices(ctx,options,i=>i===target,()=> 'الصفة لازم تنطبق على كل اللي جوّه، ومش على الأشكال اللي برّه.',i=>`الصفة المشتركة: ${B23_RULES[i][0]}.`);
};


;

'use strict';
GAMES.push(
 {id:'lift-below-ground',title:'الأسانسير فوق وتحت',icon:'🏠',category:'count',tone:0,desc:'حرّك الأسانسير بين الأدوار اللي فوق الأرض واللي تحتها'},
 {id:'same-fraction-strips',title:'حتّتين قدّ بعض',icon:'🔷',category:'count',tone:4,desc:'طابق أطوال الشرائط الملوّنة حتى لو متقسّمة لأجزاء مختلفة'},
 {id:'before-it-after-it',title:'الشغل يبدأ بإيه؟',icon:'🧩',category:'think',tone:1,desc:'رتّب بطاقات الشغل، وخلي كل خطوة تيجي بعد الحاجات اللي محتاجاها'},
 {id:'short-arabic-vowel',title:'فين الحركة على الحرف؟',icon:'📚',category:'look',tone:2,desc:'شوف الفرق بين الفتحة والكسرة والضمّة ومكان كل واحدة'},
 {id:'choose-tools-once',title:'أداة واحدة لكل رسمة',icon:'🎨',category:'think',tone:5,desc:'كل رسمة لها أدوات تنفع معاها، بس مش مسموح نستعمل نفس الأداة مرتين'},
 {id:'metres-centimetres',title:'متر وسنتيمتر',icon:'🔢',category:'count',tone:5,desc:'بدّل كل ١٠٠ سنتيمتر بمتر، واكتب نفس الطول بوحدة تانية'},
 {id:'ribbons-for-crafts',title:'شرايط للهدايا',icon:'🎀',category:'think',tone:4,desc:'اختار البكرات اللي فيها مساحة كفاية لكل طول مطلوب من غير ما توصل قصاصات'},
 {id:'same-tiles-new-shape',title:'بلاط ثابت وشكل جديد',icon:'🧱',category:'think',tone:3,desc:'كوّن مستطيلات مختلفة بنفس عدد البلاطات، من غير فراغات أو قطع زيادة'}
);
const b24Ar=n=>n<0?'−'+ar(-n):ar(n);
const b24Ans=(ctx,opts,label,ok,fail,done)=>{const order=shuffled(opts);ctx.area.insertAdjacentHTML('beforeend',cellList(order.map(x=>({label:label(x),html:`<strong>${label(x)}</strong>`})),'b21-label-answers'));b14Choices(ctx,order,ok,()=>fail,done);};
const B24_LIFT=[[[0,2],[3,-1],[1,2]],[[1,-3],[0,-2],[-3,2]],[[3,-4,2],[-2,5,-2],[2,-5,1]]];
function b24Lift(l,r){const [start,...steps]=B24_LIFT[l][r];return {start,steps,goal:steps.reduce((s,n)=>s+n,start)};}
ENGINES['lift-below-ground']=ctx=>{
 const {start,steps,goal}=b24Lift(ctx.level,ctx.round),floors=[4,3,2,1,0,-1,-2,-3,-4];let now=start;
 const route=steps.map(n=>`${n>0?'اطلع':'انزل'} ${ar(Math.abs(n))}`).join('، بعدين ');
 ctx.show(`ابدأ من الدور ${b24Ar(start)}. ${route}. هتوصل فين؟`,'الدور صفر عند باب العمارة. الدور اللي عليه علامة − تحت الأرض.',`<div class="b24-lift">${floors.map(f=>`<span data-floor="${f}"><bdi dir="ltr">${b24Ar(f)}</bdi>${f===0?' · الأرضي':''}</span>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-lift="1">اطلع دور ↑</button><button class="pill soft" data-lift="-1">انزل دور ↓</button><button class="pill" data-lift-check>وصلت</button></div>`);
 const box=b8All(ctx,'[data-floor]');const up=ctx.area.querySelector('[data-lift="1"]'),down=ctx.area.querySelector('[data-lift="-1"]');function paint(){box.forEach(b=>{const here=Number(b.dataset.floor)===now;b.classList.toggle('here',here);if(here)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});up.disabled=now===4;down.disabled=now===-4;}
 up.onclick=()=>{now++;paint();ctx.note();};down.onclick=()=>{now--;paint();ctx.note();};ctx.area.querySelector('[data-lift-check]').onclick=()=>now===goal?b8End(ctx,`وصلنا عند الدور ${b24Ar(goal)}.`):ctx.nudge(`أنت دلوقتي عند الدور ${b24Ar(now)}. جرّب تعدّ من نقطة البداية.`);paint();
};
const B24_FRAC=[[[1,2,4],[1,3,6],[1,4,8]],[[2,3,6],[2,5,10],[3,4,8]],[[4,6,9],[6,8,12],[6,10,5]]];
function b24Fraction(l,r){const [top,base,den]=B24_FRAC[l][r],match=top*den/base;return {top,base,den,match,options:[match,match+1,match-1]};}
ENGINES['same-fraction-strips']=ctx=>{
 const {top,base,den,match,options}=b24Fraction(ctx.level,ctx.round),order=shuffled(options);
 const bar=(n,d)=>`<span class="b24-fraction" dir="ltr" style="--parts:${d}" role="img" aria-label="${ar(n)} من ${ar(d)} أجزاء">${range(d).map(i=>`<i ${i<n?'class="filled"':''}></i>`).join('')}</span>`;
 ctx.show('أنهي شريط فيه نفس المقدار الملوّن زي المثال؟','كل الشرايط نفس الطول، بس عدد القطع مش لازم يكون هو نفسه.',`<div class="b24-frac-model"><strong>المثال: ${ar(top)} من ${ar(base)}</strong>${bar(top,base)}</div><div class="b24-frac-opts">${order.map(n=>`<button data-answer aria-label="${ar(n)} من ${ar(den)} أجزاء"><b>${ar(n)} من ${ar(den)}</b>${bar(n,den)}</button>`).join('')}</div>`);
 b14Choices(ctx,order,n=>n===match,()=> 'بصّ على مكان نهاية اللون، مش عدد القطع بس.',n=>`${ar(n)} من ${ar(den)} نفس طول ${ar(top)} من ${ar(base)}.`);
};
const B24_JOB_NAMES=['قصّ الورق','زيّن الكارت','حُطّه في الظرف','اكتب الاسم','لمّ القصاصات'];
const B24_JOBS=[[[3,[[0,1],[1,2]]],[3,[[0,1],[0,2]]],[3,[[1,2],[0,2]]]],[[4,[[0,1],[1,2],[3,2]]],[4,[[0,1],[3,2],[0,3]]],[4,[[0,1],[0,3],[1,2],[3,2]]]],[[5,[[0,1],[0,4],[3,2],[1,2]]],[5,[[0,1],[1,3],[3,2],[1,4]]],[5,[[0,1],[0,4],[1,2],[3,2],[4,2]]]]];
function b24Jobs(l,r){const [n,edges]=B24_JOBS[l][r];return {items:B24_JOB_NAMES.slice(0,n),edges};}
ENGINES['before-it-after-it']=ctx=>{
 const {items,edges}=b24Jobs(ctx.level,ctx.round),pick=[],order=shuffled(range(items.length));
 ctx.show('اختار البطاقات بالترتيب اللي يمشي مع شروط الجولة.', 'ممكن يبقى فيه أكتر من ترتيب صح. المهم كل شرط يتنفّذ.',`<ul class="b24-rules">${edges.map(([a,b])=>`<li>«${items[a]}» قبل «${items[b]}»</li>`).join('')}</ul><ol class="b24-jobline" aria-label="الترتيب بتاعك"></ol><div class="b24-options">${order.map(i=>`<button data-job="${i}">${items[i]}</button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-job-undo>ارجع خطوة</button><button class="pill" data-job-check>راجع الترتيب</button></div>`);
 const line=ctx.area.querySelector('.b24-jobline'),keys=b8All(ctx,'[data-job]'),undo=ctx.area.querySelector('[data-job-undo]'),check=ctx.area.querySelector('[data-job-check]');
 function paint(){line.innerHTML=items.map((_,i)=>`<li>${pick[i]===undefined?'…':items[pick[i]]}</li>`).join('');keys.forEach((b,i)=>b.disabled=pick.includes(order[i]));undo.disabled=!pick.length;check.disabled=pick.length!==items.length;}
 keys.forEach((b,i)=>b.onclick=()=>{pick.push(order[i]);paint();ctx.note();});undo.onclick=()=>{pick.pop();paint();ctx.note();};check.onclick=()=>{const wrong=edges.find(([a,b])=>pick.indexOf(a)>pick.indexOf(b));if(wrong){ctx.nudge(`في شروط الجولة «${items[wrong[0]]}» لازم قبل «${items[wrong[1]]}».`);return;}b8End(ctx,'الشروط كلها ماشية مع الترتيب ده.');};paint();
};
const B24_VOWEL_NAMES=['فتحة','كسرة','ضمّة'],B24_VOW_MARKS=['َ','ِ','ُ'],B24_VOW=[['ب',0],['ت',1],['م',2],['ك',0],['د',2],['ن',1],['س',2],['ل',1],['ع',0]];
function b24Vowel(l,r){const [letter,i]=B24_VOW[l*3+r];return {letter,i,options:l===0?[i,(i+1)%3]:[0,1,2]};}
ENGINES['short-arabic-vowel']=ctx=>{
 const {letter,i,options}=b24Vowel(ctx.level,ctx.round),order=shuffled(options);
 ctx.show(`أنهي حرف عليه ${B24_VOWEL_NAMES[i]}؟`,'الفتحة شرطة فوق، الكسرة شرطة تحت، والضمّة علامة صغيرة شبه الواو فوق.',`<div class="b24-guide">${B24_VOWEL_NAMES.map((n,j)=>`<span><b>ج${B24_VOW_MARKS[j]}</b>${n}</span>`).join('')}</div><div class="b24-vowel">${order.map(j=>`<button data-answer data-vowel="${j}" aria-label="${letter} عليها ${B24_VOWEL_NAMES[j]}">${letter}${B24_VOW_MARKS[j]}</button>`).join('')}</div>`);
 b14Choices(ctx,order,j=>j===i,()=> 'قارن شكل العلامة ومكانها مع دليل الحركات.',()=>`هنا حرف «${letter}» عليه ${B24_VOWEL_NAMES[i]}.`);
};
const B24_TOOLS=['قلم','فرشة','استيكر','طبّاعة','ختم'],B24_ART=['بيت','شجرة','سمكة','مركب','نجمة'];
const B24_ASSIGN=[[[[0,1],[0]],[[1],[1,0]],[[0,1,2],[0],[1]]],[[[0,1],[1,2],[0]],[[0,3],[1,3],[1],[2]],[[1,2],[1],[3,0],[0]]],[[[0,3],[1,2],[2,3],[0],[4]],[[0,1],[1,2],[2,3],[3,4],[0]],[[0,1,2],[1,2],[2,3],[3,4],[0]]]];
function b24Assign(l,r){const rows=B24_ASSIGN[l][r];return {rows,tools:B24_TOOLS.slice(0,rows.length),arts:B24_ART.slice(0,rows.length)};}
ENGINES['choose-tools-once']=ctx=>{
 const {rows,tools,arts}=b24Assign(ctx.level,ctx.round),pick=rows.map(()=>-1);
 ctx.show('اختار أداة من الأدوات اللي تنفع لكل رسمة. كل أداة مرّة واحدة بس.', 'لو أداة نفعت في مكانين، سيبها للمكان اللي اختيارُه أقل.',`<div class="b24-assign">${rows.map((row,i)=>`<section><b>${arts[i]}</b><div>${row.map(j=>`<button data-assign="${i}-${j}" aria-pressed="false" aria-label="${arts[i]}: ${tools[j]}">${tools[j]}</button>`).join('')}</div></section>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-assign-reset>امسح الاختيارات</button><button class="pill" data-assign-check disabled>راجع الأدوات</button></div>`);
 const keys=b8All(ctx,'[data-assign]'),check=ctx.area.querySelector('[data-assign-check]');function paint(){keys.forEach(b=>{const [i,j]=b.dataset.assign.split('-').map(Number);b.setAttribute('aria-pressed',String(pick[i]===j));});check.disabled=pick.includes(-1);}
 keys.forEach(b=>b.onclick=()=>{const [i,j]=b.dataset.assign.split('-').map(Number);pick[i]=pick[i]===j?-1:j;paint();ctx.note();});ctx.area.querySelector('[data-assign-reset]').onclick=()=>{pick.fill(-1);paint();ctx.note();};check.onclick=()=>new Set(pick).size===rows.length?b8End(ctx,'كل رسمة لها أداة مناسبة، وما اتكرّرتش أداة.'):ctx.nudge('فيه أداة اتاخدت أكتر من مرّة. غيّر اختيار رسمة ولو محتاج ارجع للباقيين.');
};
const B24_METRE=[[[1,0],[2,0],[3,0]],[[1,25],[2,40],[3,10]],[[145],[268],[309]]];
function b24Metre(l,r){const [first,rest]=B24_METRE[l][r],reverse=l===2,cm=reverse?first:100*first+rest,m=Math.floor(cm/100),extra=cm%100;return {reverse,cm,m,extra};}
ENGINES['metres-centimetres']=ctx=>{
 const {reverse,cm,m,extra}=b24Metre(ctx.level,ctx.round),label=(n,rest)=>`${ar(n)} متر${rest?' و'+ar(rest)+' سم':''}`;
 ctx.show(reverse?`الطول ${ar(cm)} سم. يساوي كام متر ومعاه كام سنتيمتر؟`:`الطول ${label(m,extra)}. يساوي كام سنتيمتر؟`,'كل ١٠٠ سم يساووا متر واحد.',`<div class="b24-measure" dir="ltr">${range(m).map(i=>'<span><b>١ متر</b><i>١٠٠ سم</i></span>').join('')}${extra?`<span class="part"><i>${ar(extra)} سم</i></span>`:''}</div>`);
 const opts=reverse?[label(m,extra),label(m+1,extra),label(m,extra+10)]:[`${ar(cm)} سم`,`${ar(cm+10)} سم`,`${ar(cm-10)} سم`],correct=opts[0];
 b24Ans(ctx,opts,x=>x,x=>x===correct,'عدّ ١٠٠ سم لكل متر، وبعدين ضيف الجزء اللي باقي.',x=>`الطول نفسه: ${x}.`);
};
const B24_RIBBONS=[[[[5,4],[3,4]],[[5,4],[5,3]],[[5,5],[2,3,4]]],[[[7,5],[4,3,4]],[[6,6],[5,3,3]],[[8,6],[3,3,2,5]]],[[[8,7,4],[3,4,6,5]],[[9,7,4],[5,5,4,4]],[[9,8,6],[6,4,4,5,3]]]];
function b24Ribs(l,r){const [roll,parts]=B24_RIBBONS[l][r];return {roll,parts};}
ENGINES['ribbons-for-crafts']=ctx=>{
 const {roll,parts}=b24Ribs(ctx.level,ctx.round),left=[...roll],done=[];let need=0;
 ctx.show('اقطع الأطوال بالترتيب من البكرات. كل قطعة لازم تطلع كاملة من بكرة واحدة.', 'فكّر في الأطوال اللي لسه جاية. تقدر ترجع آخر قصّة.',`<div class="b24-ribparts">${parts.map((n,i)=>`<span data-rib-part="${i}">${ar(n)} سم</span>`).join('')}</div><div class="b24-ribrolls">${roll.map((n,i)=>`<button data-rib="${i}"></button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-rib-undo>ارجع قصّة</button><button class="pill soft" data-rib-reset>ابدأ من جديد</button></div>`);
 const keys=b8All(ctx,'[data-rib]'),part=b8All(ctx,'[data-rib-part]'),undo=ctx.area.querySelector('[data-rib-undo]');function paint(){part.forEach((b,i)=>{b.classList.toggle('done',i<need);b.classList.toggle('here',i===need);if(i===need)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});keys.forEach((b,i)=>{b.innerHTML=`<b>بكرة ${ar(i+1)}</b><span>${ar(left[i])} سم باقي</span>`;});undo.disabled=!need;}
 keys.forEach((b,i)=>b.onclick=()=>{if(left[i]<parts[need]){ctx.nudge('البكرة دي فيها أقلّ من الطول المطلوب دلوقتي.');return;}left[i]-=parts[need];done.push(i);need++;paint();if(need===parts.length)b8End(ctx,'كل شريط اتقصّ بالطول المطلوب.');else if(left.every(n=>n<parts[need]))ctx.nudge('الطول الجاي مش هينفع من البكرات دلوقتي. ارجع قصّة وجرّب بكرة تانية.');else ctx.note();});undo.onclick=()=>{need--;left[done.pop()]+=parts[need];paint();ctx.note();};ctx.area.querySelector('[data-rib-reset]').onclick=()=>{left.splice(0,left.length,...roll);done.length=0;need=0;paint();ctx.note();};paint();
};
const B24_RECTS=[[[6,2],[8,2],[10,2]],[[12,3],[16,3],[18,3]],[[20,3],[24,4],[36,5]]];
function b24Rects(l,r){const [total,num]=B24_RECTS[l][r];return {total,num,ways:range(total).map(i=>i+1).filter(w=>w*w<=total&&total%w===0)};}
ENGINES['same-tiles-new-shape']=ctx=>{
 const {total,num,ways}=b24Rects(ctx.level,ctx.round),found=new Set();let w=1,h=1;
 ctx.show(`معاك ${ar(total)} بلاطة. اعمل ${ar(num)} مستطيلات مختلفة تستعمل نفس العدد كل مرة.`, 'اختار الصفوف والأعمدة. لو بدّلت الصفوف بالأعمدة بس، ده نفس الشكل.',`<div class="b24-rect-controls"><label>صفوف <select data-rect-h>${range(total).map(i=>`<option value="${i+1}">${ar(i+1)}</option>`).join('')}</select></label><label>أعمدة <select data-rect-w>${range(total).map(i=>`<option value="${i+1}">${ar(i+1)}</option>`).join('')}</select></label></div><div class="b24-rect-board" aria-hidden="true"></div><p class="sub" data-rect-status role="status"></p><div class="batch-controls"><button class="pill" data-rect-check>سجّل الشكل</button></div><ul class="b24-rules" data-rect-list></ul>`);
 const board=ctx.area.querySelector('.b24-rect-board'),ws=ctx.area.querySelector('[data-rect-w]'),hs=ctx.area.querySelector('[data-rect-h]'),status=ctx.area.querySelector('[data-rect-status]'),list=ctx.area.querySelector('[data-rect-list]');
 function paint(){const a=Math.max(w,h),b=Math.min(w,h),unit=Math.min(22,225/a,130/b);board.style.setProperty('--w',a);board.style.setProperty('--unit',unit+'px');board.innerHTML=w*h<=total*2?range(w*h).map(i=>`<i class="${i>=total?'extra':''}"></i>`).join(''):'';status.textContent=`الشكل ده محتاج ${ar(w*h)} بلاطة، ومعاك ${ar(total)}.`;list.innerHTML=[...found].map(n=>`<li>${ar(n)} في ${ar(total/n)}</li>`).join('');}
 ws.onchange=()=>{w=Number(ws.value);paint();ctx.note();};hs.onchange=()=>{h=Number(hs.value);paint();ctx.note();};ctx.area.querySelector('[data-rect-check]').onclick=()=>{const key=Math.min(w,h);if(!ways.includes(key)||w*h!==total){ctx.nudge('المستطيل لازم يستخدم كل البلاطات، من غير ما يحتاج بلاطات زيادة.');return;}if(found.has(key)){ctx.nudge('الشكل ده متسجّل. جرّب عدد صفوف مختلف.');return;}found.add(key);paint();if(found.size===num){ws.disabled=hs.disabled=true;b8End(ctx,`كوّنت ${ar(num)} أشكال بنفس عدد البلاطات.`);}else ctx.note();};paint();
};


;

'use strict';
GAMES.push(
 {id:'cheaper-sets',title:'أنهي علبة أوفر؟',icon:'📦',category:'count',tone:4,desc:'قارن أسعار مجموعات فيها عدد مختلف من القطع في سوق خيالي'},
 {id:'different-in-each-line',title:'مربّع من غير تكرار',icon:'🔷',category:'think',tone:2,desc:'املأ الخانات، وخلي كل رقم يظهر مرّة في كل صفّ وعمود'},
 {id:'portal-garden',title:'باب ينقلك للناحية التانية',icon:'🏠',category:'think',tone:3,desc:'جرّب توصل للنجمة في حديقة فيها بوّابتين بينقلوك من واحدة للتانية'},
 {id:'place-after-point',title:'الخانة بعد العلامة',icon:'🔢',category:'count',tone:1,desc:'اقرأ الأعشار والأجزاء من مية في شبكة فيها مية خانة'},
 {id:'sun-and-moon-al',title:'لام شمسية ولا قمرية؟',icon:'🌙',category:'look',tone:5,desc:'شوف الحرف بعد «الـ» وحدّد لو اللام بتتقال أو الحرف اللي بعدها بيتشدّد'},
 {id:'drops-and-surfaces',title:'السطح يشرب نقطة الميّه؟',icon:'💧',category:'look',tone:5,desc:'توقّع إيه اللي يحصل لنقطة ميّه على أسطح مختلفة في رسمة'},
 {id:'shadow-sizes',title:'خلّي ضلّي يكبر',icon:'🌞',category:'think',tone:3,desc:'حرّك الدمية بين النور والحيطة وقارن حجم الضلّ'},
 {id:'most-guaranteed-stars',title:'أكتر نجمات أضمنها',icon:'🌟',category:'think',tone:0,desc:'بُصّ على أقلّ عدد نجوم ممكن يطلع من كل صندوق، واختار أقوى ضمان'},
 {id:'crossed-sorter',title:'فرز بلون وشكل',icon:'🎨',category:'look',tone:4,desc:'رتّب كل قطعة في الخانة اللي تطابق شكلها ولونها مع بعض'}
);
const B25_PACKS=[[[[2,6],[2,8]],[[3,9],[3,12]],[[4,12],[4,8]]],[[[2,8],[3,9],[4,20]],[[3,15],[2,8],[4,12]],[[2,6],[5,20],[3,15]]],[[[3,9],[4,16],[6,30]],[[4,12],[6,12],[3,12]],[[4,20],[2,8],[5,15]]]];
function b25Prices(l,r){const packs=B25_PACKS[l][r],best=packs.reduce((a,b)=>a[1]*b[0]<b[1]*a[0]?a:b);return {packs,best};}
ENGINES['cheaper-sets']=ctx=>{
 const {packs,best}=b25Prices(ctx.level,ctx.round),order=shuffled(packs),label=([n,c])=>`${ar(n)} قطع بـ ${ar(c)} عملات لعب`;
 ctx.show('اختار العلبة اللي فيها أقلّ سعر للقطعة الواحدة.', 'الفلوس دي خياليّة. اقسم تمن العلبة على عدد القطع اللي جوّاها، مش لازم العلبة الأرخص تكون أوفر.',`<div class="b25-choice">${order.map(([n,c])=>`<button data-answer aria-label="${label([n,c])}"><span aria-hidden="true">${range(n).map(()=>'<i>◆</i>').join('')}</span><b>العدد: ${ar(n)}</b><span>السعر: ${ar(c)}</span></button>`).join('')}</div>`);
 b14Choices(ctx,order,p=>p===best,()=> 'قارن تمن القطعة الواحدة في كل علبة.',p=>`العلبة دي: ${ar(p[1]/p[0])} عملات لعب للقطعة. وهي أوفر واحدة في الجولة.`);
};
const B25_LAT_REM=[[[0,4,8],[1,3,7],[2,4,6]],[[0,1,4,7],[0,2,3,7],[1,3,5,8]],[[0,1,5,6,10,11,12,15],[1,2,4,7,9,10,13,15],[0,3,4,5,9,10,11,14]]];
function b25Latin(l,r){const n=l===2?4:3,hide=B25_LAT_REM[l][r],board=range(n*n).map(i=>((i%n+Math.floor(i/n)+(r?1:0))%n)+1);return {n,hide,board};}
ENGINES['different-in-each-line']=ctx=>{
 const {n,hide,board}=b25Latin(ctx.level,ctx.round),fill=board.map((x,i)=>hide.includes(i)?0:x);let index=hide[0];
 ctx.show(`املأ الخانات. كل صفّ وعمود لازم فيه الأرقام من ١ لـ ${ar(n)}، من غير تكرار.`,'اختار خانة فاضية أو واحدة كتبت فيها، وبعدين اختار الرقم.',`<div class="b25-latin" dir="ltr" style="--w:${n}">${board.map((a,i)=>`<button data-latin-cell="${i}" ${hide.includes(i)?'':'disabled'}></button>`).join('')}</div><div class="b25-digits" dir="ltr">${range(n).map(i=>`<button data-latin-digit="${i+1}">${ar(i+1)}</button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-latin-clear>امسح خانة</button><button class="pill" data-latin-check>راجع الصفوف</button></div>`);
 const cells=b8All(ctx,'[data-latin-cell]');function paint(){cells.forEach((b,i)=>{b.textContent=fill[i]?ar(fill[i]):'·';b.setAttribute('aria-pressed',String(index===i));b.setAttribute('aria-label',`صف ${ar(Math.floor(i/n)+1)}، عمود ${ar(i%n+1)}: ${fill[i]?ar(fill[i]):'فاضي'}`);});}
 cells.forEach((b,i)=>b.onclick=()=>{index=i;paint();ctx.note();});b8All(ctx,'[data-latin-digit]').forEach((b,i)=>b.onclick=()=>{fill[index]=i+1;paint();ctx.note();});ctx.area.querySelector('[data-latin-clear]').onclick=()=>{fill[index]=0;paint();ctx.note();};ctx.area.querySelector('[data-latin-check]').onclick=()=>{if(fill.includes(0)){ctx.nudge('لسّه فيه خانات فاضية.');return;}const row=i=>range(n).map(j=>fill[i*n+j]),col=i=>range(n).map(j=>fill[j*n+i]);if(range(n).some(i=>new Set(row(i)).size!==n||new Set(col(i)).size!==n)){ctx.nudge('فيه صفّ أو عمود فيه رقم مكرّر. راجع الأرقام اللي فيه.');return;}b8End(ctx,'مفيش رقم مكرّر في أي صفّ أو عمود.');};paint();
};
const B25_PORTAL=[[[[0,1,14,15],[2,5,6,9,10,13]],[[12,13,2,3],[0,4,5,6,7,8,9,10,11]],[[0,4,7,3],[1,2,5,6,9,10,11,13,14,15]]],[[[0,1,19,24],[2,5,7,8,9,10,11,13,14,16,17,18,21,22]],[[20,21,3,4],[0,1,2,5,7,8,9,10,12,13,14,15,17,18,19]],[[22,23,1,0],[4,6,7,8,9,10,11,13,15,16,17,19,21]]],[[[0,7,17,24],[3,4,6,8,10,11,13,14,16,21,22]],[[20,12,9,4],[0,1,2,3,5,7,8,10,13,14,17,18,19,22,24]],[[4,12,16,20],[0,1,5,6,8,10,11,13,17,18,19,21,22,23,24]]]];
function b25Portal(l,r){const [[start,a,b,goal],walls]=B25_PORTAL[l][r];return {n:l?5:4,start,a,b,goal,walls};}
ENGINES['portal-garden']=ctx=>{
 const {n,start,a,b,goal,walls}=b25Portal(ctx.level,ctx.round);let now=start;const hist=[];
 ctx.show('وصّل الكرة للنجمة. البوّابتين اللي عليهم نفس الرمز بينقلوك من واحدة للتانية.', 'خُد خطوة للخانة اللي جنبك. مش هتعرف تعدّي من الحيطات.',`<div class="b25-portal" dir="ltr" style="--w:${n}">${range(n*n).map(i=>`<button data-portal="${i}"></button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-port-undo>ارجع خطوة</button><button class="pill soft" data-port-reset>من الأول</button></div>`);
 const keys=b8All(ctx,'[data-portal]'),undo=ctx.area.querySelector('[data-port-undo]');function paint(){keys.forEach((el,i)=>{const gate=i===a||i===b,wall=walls.includes(i),target=i===goal,ball=i===now;el.className=`${gate?'gate':''} ${wall?'wall':''} ${target?'star':''} ${ball?'ball':''}`;el.textContent=ball?'●':gate?'↔':wall?'×':target?'★':'·';el.setAttribute('aria-label',`صف ${ar(Math.floor(i/n)+1)}، خانة ${ar(i%n+1)}${ball?'، الكرة هنا':gate?'، بوّابة':wall?'، حيطة':target?'، النجمة':''}`);el.disabled=wall;});undo.disabled=!hist.length;}
 keys.forEach((el,i)=>el.onclick=()=>{if(Math.abs(i%n-now%n)+Math.abs(Math.floor(i/n)-Math.floor(now/n))!==1){ctx.nudge('خد خطوة في خانة جنب الكرة.');return;}hist.push(now);now=i===a?b:i===b?a:i;paint();keys[now].focus({preventScroll:true});if(now===goal)b8End(ctx,'الكرة وصلت للنجمة.');else ctx.note();});undo.onclick=()=>{now=hist.pop();paint();ctx.note();};ctx.area.querySelector('[data-port-reset]').onclick=()=>{hist.length=0;now=start;paint();ctx.note();};paint();
};
const B25_DEC=[[20,40,70],[23,47,65],[8,51,96]];
function b25Dec(l,r){const n=B25_DEC[l][r],tens=Math.floor(n/10),ones=n%10;return {n,tens,ones,options:l===0?[n,n+10,n-10]:[n,n+(n>89?-10:10),n+(ones===9?-1:1)]};}
const b25Decimal=n=>`${ar(0)}٫${ar(Math.floor(n/10))}${n%10?ar(n%10):''}`;
ENGINES['place-after-point']=ctx=>{
 const {n,tens,ones,options}=b25Dec(ctx.level,ctx.round);
 ctx.show('أنهي رقم بيوصف الجزء الملوّن من المربّع الكبير؟','كل عمود ملوّن كامل عُشر. كل مربع صغير جزء من ميّة.',`<div class="b25-grid100" dir="ltr" role="img" aria-label="${ar(tens)} أعمدة كاملة و${ar(ones)} خانات زيادة">${range(100).map(i=>`<i class="${i%10<tens?'whole':i%10===tens&&Math.floor(i/10)>=10-ones?'part':''}"></i>`).join('')}</div>`);
 b24Ans(ctx,options,b25Decimal,x=>x===n,'عدّ الأعمدة الملوّنة بالكامل الأول، وبعدين الخانات الصغيرة اللي ملوّنة لوحدها.',x=>`الجزء الملوّن ${b25Decimal(x)} من المربّع.`);
};
const B25_SUN='تثدذرزسشصضطظلن',B25_WORDS=[[['شمس','قمر'],['نجم','ورد'],['باب','تفّاح']],[['سمكة','نخلة','كتاب'],['دُب','جمل','عصفور'],['طائرة','زرافة','مركب']],[['ثعلب','ضفدع','حوت','قطّة'],['لُعبة','صندوق','جبل','قلم'],['ذرة','رمل','فيل','غيمة']]];
function b25Al(l,r){const words=B25_WORDS[l][r];return {words,solar:words.map(x=>B25_SUN.includes(x[0]))};}
ENGINES['sun-and-moon-al']=ctx=>{
 const {words,solar}=b25Al(ctx.level,ctx.round),p=words.map(()=>-1);
 ctx.show('اختار لكل كلمة: اللام شمسية ولا قمرية؟','مع الحروف الشمسية، اللام مش بتتقال والحرف اللي بعدها بيتشدّد. مع القمرية بنقول اللام.',`<div class="b25-al-guide"><span>الشمسية: الشَّمس</span><span>القمرية: الْقمر</span></div><div class="b24-assign">${words.map((w,i)=>`<section><b>ال${w}</b><div><button data-al="${i}-1" aria-pressed="false">شمسية</button><button data-al="${i}-0" aria-pressed="false">قمرية</button></div></section>`).join('')}</div><div class="batch-controls"><button class="pill" data-al-check>راجع الكلمات</button></div>`);
 const keys=b8All(ctx,'[data-al]');keys.forEach(b=>b.onclick=()=>{const [i,j]=b.dataset.al.split('-').map(Number);p[i]=j;keys.forEach(k=>{const [a,v]=k.dataset.al.split('-').map(Number);k.setAttribute('aria-pressed',String(p[a]===v));});ctx.note();});ctx.area.querySelector('[data-al-check]').onclick=()=>{const i=p.findIndex((v,i)=>v!==Number(solar[i]));if(i<0)b8End(ctx,'ميّزت اللام في كل الكلمات.');else if(p[i]===-1)ctx.nudge('لسّه فيه كلمة ما اخترتش لها.');else ctx.nudge(`اللي بعد «الـ» في كلمة «ال${words[i]}» هو حرف ${words[i][0]}. ${solar[i]?'الحرف ده شمسي.':'الحرف ده قمري.'}`);};
};
const B25_ABS=[['منديل ورق',true],['طبق بلاستيك',false],['إسفنجة جافّة',true],['ورق ألومنيوم',false],['فوطة قطن جافّة',true]];
const B25_ABS_ROUNDS=[[[0,1],[2,3],[1,4]],[[1,2,3],[0,1,4],[0,2,3]],[[0,1,2,3],[1,2,3,4],[0,1,3,4]]];
function b25Abs(l,r){return B25_ABS_ROUNDS[l][r].map(i=>B25_ABS[i]);}
ENGINES['drops-and-surfaces']=ctx=>{
 const mats=b25Abs(ctx.level,ctx.round),pick=[];
 ctx.show('أنهي أسطح هتشرب نقطة الميّه في الرسمة؟','نفس حجم النقطة على كل سطح وهو جاف. دي تجربة في الرسمة بس.',`<div class="b25-materials">${mats.map(([text,yes],i)=>`<button data-abs="${i}" aria-pressed="false"><span class="b25-swatch ${yes?'soft':'hard'}"><i aria-hidden="true"></i></span><b>${text}</b></button>`).join('')}</div><div class="batch-controls"><button class="pill" data-abs-check>شوف في الرسمة</button></div>`);
 const keys=b8All(ctx,'[data-abs]');keys.forEach((b,i)=>b.onclick=()=>{pick[i]=!pick[i];b.setAttribute('aria-pressed',String(Boolean(pick[i])));keys.forEach(k=>k.classList.remove('absorbed'));ctx.note();});ctx.area.querySelector('[data-abs-check]').onclick=()=>{const check=mats.every((m,i)=>m[1]===Boolean(pick[i]));keys.forEach((b,i)=>b.classList.toggle('absorbed',mats[i][1]));if(check)b8End(ctx,'النقطة دخلت في الأسطح المختارة. على باقي الأسطح فضلت نقطة باينة.');else ctx.nudge('قارن بين النقطة اللي انتشرت في الخامة واللي فضلت فوق السطح. عدّل الاختيارات.');};
};
const B25_SHA=[[0,2,1],[2,1,0],[0,1,2]];
function b25Shade(l,r){const answer=B25_SHA[l][r],places=['قريبة من النور','في النصّ','قريبة من الحيطة'],height=[66,49,34];return {answer,places,height};}
ENGINES['shadow-sizes']=ctx=>{
 const {answer,places,height}=b25Shade(ctx.level,ctx.round);let place=-1;
 ctx.show(`حرّك الدمية لحدّ ما ضلّها يناسب الإطار ${answer===0?'الكبير':answer===1?'المتوسط':'الصغير'}.`, 'مكان النور والحيطة ثابت. جرّب مكان مختلف للدمية وشوف الضلّ.',`<div class="b25-shadow" dir="ltr" role="img" aria-label="دمية بين النور والحيطة"><div class="torch">☀</div><div class="screen"><span class="ghost" style="--size:${height[answer]}px"></span><span class="sil"></span></div><div class="puppet"></div></div><div class="b24-options">${places.map((s,i)=>`<button data-shadow-pos="${i}" aria-pressed="false">${s}</button>`).join('')}</div><div class="batch-controls"><button class="pill" data-shadow-check disabled>راجع حجم الضلّ</button></div>`);
 const keys=b8All(ctx,'[data-shadow-pos]'),sil=ctx.area.querySelector('.sil'),puppet=ctx.area.querySelector('.puppet'),check=ctx.area.querySelector('[data-shadow-check]');keys.forEach((b,i)=>b.onclick=()=>{place=i;keys.forEach((k,j)=>k.setAttribute('aria-pressed',String(i===j)));puppet.style.left=`${28+18*i}%`;sil.style.height=height[i]+'px';sil.style.width=height[i]*.59+'px';sil.style.opacity='.78';sil.closest('.b25-shadow').setAttribute('aria-label',`الدمية ${places[i]}، والضلّ ${i===0?'كبير':i===1?'متوسط':'صغير'}`);check.disabled=false;ctx.note();});check.onclick=()=>place===answer?b8End(ctx,'الضلّ دخل في الإطار. الضلّ بيكبر لما الدمية تقرب من النور.'):ctx.nudge('قرّب الدمية من النور عشان الضلّ يكبر، أو من الحيطة عشان يصغر.');
};
const B25_SAFE=[[[[1,4],[2,3]],[[3,5],[2,7]],[[1,8],[4,5]]],[[[1,2,7],[2,3,8],[3,4,5]],[[2,4],[1,8],[3,5]],[[2,9],[4,6],[1,9]]],[[[1,5,9,10],[3,4,4,7],[2,7,8,10]],[[4,6,8],[3,9,10],[1,2,10]],[[3,3,4,5],[5,6,6,6],[2,8,8,10]]]];
function b25Sure(l,r){const all=B25_SAFE[l][r];return {all,best:all.reduce((a,b)=>Math.min(...a)>Math.min(...b)?a:b)};}
ENGINES['most-guaranteed-stars']=ctx=>{
 const {all,best}=b25Sure(ctx.level,ctx.round),order=shuffled(all),label=i=>`صندوق ${ar(i+1)}`;
 ctx.show('كل صندوق هيطلّع كارت واحد من اللي ظاهرين. أنهي صندوق بيضمن لك أكتر عدد نجوم حتى لو طلع أضعف كارت فيه؟','قارن أصغر رقم في كل صندوق. مش بندوّر على أكبر رقم ممكن يطلع.',`<div class="b25-sure">${order.map((box,i)=>`<button data-answer aria-label="${label(i)}: ${box.map(ar).join('، ')}"><b>${label(i)}</b><span>${box.map(n=>`<i>${ar(n)} ★</i>`).join('')}</span></button>`).join('')}</div>`);
 b14Choices(ctx,order,box=>box===best,box=>`الصندوق ده أقل كارت فيه ${ar(Math.min(...box))}. شوف لو فيه صندوق أقل كارت فيه أعلى.`,box=>`حتى أقل كارت فيه ${ar(Math.min(...box))} نجوم.`);
};
const B25_SORT=[[[0,1,3],[2,1,0],[3,2,0]],[[0,1,2,3],[1,2,3,0],[3,0,2,1]],[[0,2,3,1,3,2],[1,0,3,2,0,1],[3,3,0,2,1,0]]];
const B25_TAG=['بنفسجي','أخضر'],B25_FORMS=['مربّع','دايرة'];
function b25Sort(l,r){return B25_SORT[l][r].map((i,k)=>l===2&&r===1?i^1:i);}
ENGINES['crossed-sorter']=ctx=>{
 const order=b25Sort(ctx.level,ctx.round),names=i=>`${B25_FORMS[i&1]} ${B25_TAG[i>>1]}`,got=[0,0,0,0];let idx=0;
 ctx.show('كل قطعة تتفرز حسب لونها وشكلها مع بعض.', 'شوف القطعة اللي فوق. اختار أنهي خانة تلمّ الشكل ده باللون ده.',`<div class="b25-sortbadge"><span role="img"></span><strong ${ctx.level?'hidden':''}></strong></div><div class="b25-sorters">${range(4).map(i=>`<button data-sorter="${i}" aria-label="${names(i)}"><b>${names(i)}</b><span aria-hidden="true">٠</span></button>`).join('')}</div>`);
 const badge=ctx.area.querySelector('.b25-sortbadge span'),title=ctx.area.querySelector('.b25-sortbadge strong'),keys=b8All(ctx,'[data-sorter]');function paint(){if(idx<order.length){const i=order[idx];badge.className=`shade-${i>>1} form-${i&1}`;badge.setAttribute('aria-label',names(i));title.textContent=names(i);}keys.forEach((b,i)=>b.querySelector('span').textContent=ar(got[i]));}
 keys.forEach((b,i)=>b.onclick=()=>{if(i!==order[idx]){ctx.nudge('قارن الاتنين: اللون والشكل.');return;}got[i]++;idx++;paint();if(idx===order.length)b8End(ctx,'كل القطع اتفرزت حسب اللون والشكل.');else ctx.note();});paint();
};


;

'use strict';
GAMES.push(
 {id:'best-picnic-budget',title:'شنطة النزهة',icon:'🍎',category:'count',tone:4,desc:'في السوق الخيالي، اجمع أكبر عدد من الحاجات من غير ما تعدّي الميزانية'},
 {id:'roads-with-costs',title:'أنهي طريق أسرع؟',icon:'🚗',category:'think',tone:5,desc:'اختار الطريق اللي مجموع أوقات ممراته أقل، حتى لو فيه محطّات أكتر'},
 {id:'arabic-word-relatives',title:'كلمات من عيلة واحدة',icon:'📚',category:'look',tone:3,desc:'دوّر على كلمات بتشارك تلات حروف أصلية بالترتيب، ومعناها من نفس العيلة'},
 {id:'better-estimate',title:'تقدير من غير ما تعدّ كله',icon:'🔢',category:'count',tone:2,desc:'قدّر العدد من مجموعات قريبة من النموذج، من غير ما تحتاج رقم بالظبط'},
 {id:'hide-two-hints',title:'كام تلميح يكفّي؟',icon:'🔎',category:'think',tone:0,desc:'من مجموعة تلميحات، اختار أقل عدد يكشف شكل واحد بالظبط'},
 {id:'water-flow-direction',title:'دوّر خريطة التصريف',icon:'💧',category:'think',tone:5,desc:'وجّه أسهم الميّه على لوحة خيالية عشان كل خانة توصّل للمصرف من غير لفّ في دايرة'}
);
const B26_BUDGET=[[[5,[1,2,3]],[6,[2,3,4]],[8,[2,3,4,5]]],[[9,[5,3,2,4]],[10,[4,6,3,2]],[11,[2,4,4,6,5]]],[[13,[4,5,3,6,1,2]],[14,[6,5,4,3,2,2]],[16,[3,7,4,5,2,6]]]];
function b26Budget(l,r){const [cap,prices]=B26_BUDGET[l][r],cheapest=[...prices].sort((a,b)=>a-b);let sum=0,max=0;for(const n of cheapest){if(sum+n>cap)break;sum+=n;max++;}return {cap,prices,max};}
ENGINES['best-picnic-budget']=ctx=>{
 const {cap,prices,max}=b26Budget(ctx.level,ctx.round),names=['تفّاحة','فراولة','موزة','عنب','جزرة','برتقالة'],icons=['🍎','🍓','🍌','🍇','🥕','🍊'],pick=new Set();
 ctx.show(`معاك ${ar(cap)} عملات لعب. هات أكبر عدد من الحاجات من غير ما تعدّي الميزانية.`, 'دي فلوس خيالية. احسب العدد والسعر سوا، وممكن يكون فيه أكتر من اختيار صح.',`<div class="b25-choice b26-budget">${prices.map((n,i)=>`<button data-budget="${i}" aria-pressed="false"><span>${pic(icons[i])}</span><b>${names[i]}</b><span>سعرها ${ar(n)}</span></button>`).join('')}</div><p data-budget-status class="sub" role="status"></p><div class="batch-controls"><button class="pill" data-budget-check>راجع الشنطة</button></div>`);
 const keys=b8All(ctx,'[data-budget]'),status=ctx.area.querySelector('[data-budget-status]');const sum=()=>[...pick].reduce((s,i)=>s+prices[i],0);
 function paint(){keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(pick.has(i))));status.textContent=`في الشنطة: ${ar(pick.size)}. السعر كله: ${ar(sum())} من ${ar(cap)}.`;}
 keys.forEach((b,i)=>b.onclick=()=>{pick.has(i)?pick.delete(i):pick.add(i);paint();ctx.note();});ctx.area.querySelector('[data-budget-check]').onclick=()=>{if(sum()>cap)ctx.nudge('المبلغ عدى الميزانية. جرّب تغيّر الحاجة الأغلى.');else if(pick.size<max)ctx.nudge('تقدر تجيب عدد أكبر. قارن أسعار الحاجات اللي برّه.');else b8End(ctx,`الشنطة فيها ${ar(max)} حاجات بالميزانية المتاحة.`);};paint();
};
const B26_ROADS=[[[[2,2],[5]],[[3],[1,1]],[[2,4],[3,2]]],[[[6],[2,1,1],[2,3]],[[2,4],[7],[3,1]],[[1,2,3],[2,2],[5]]],[[[9],[2,3,2,1],[1,4,4]],[[2,4,5],[4,6],[1,1,6]],[[3,1,4,1],[2,4],[1,3,3]]]];
function b26Roads(l,r){const roads=B26_ROADS[l][r],total=a=>a.reduce((x,y)=>x+y);return {roads,goal:roads.reduce((a,b)=>total(a)<total(b)?a:b)};}
ENGINES['roads-with-costs']=ctx=>{
 const {roads,goal}=b26Roads(ctx.level,ctx.round),opts=shuffled(roads),sums=opts.map(a=>a.reduce((x,y)=>x+y)),names=['طريق الورد','طريق الشجر','طريق النجوم'];
 ctx.show('اختار الطريق اللي ياخد أقلّ وقت من البداية للنهاية.', 'الأرقام وقت كل جزء بالدقايق. اجمع أجزاء كل طريق، مش عدد المحطات.',`<div class="b26-roads">${opts.map((a,i)=>`<button data-road="${a.join('-')}" data-answer aria-label="${names[i]}، أوقات الطريق ${a.map(ar).join('، ')}"><b>${names[i]}</b><span dir="ltr" aria-hidden="true"><i>●</i>${a.map(n=>`<span>${ar(n)}</span><i>●</i>`).join('')}</span></button>`).join('')}</div>`);
 b14Choices(ctx,opts,a=>a===goal,a=>`مجموع الطريق ده ${ar(sums[opts.indexOf(a)])} دقايق. شوف لو فيه مجموع أقلّ.`,a=>`أسرع طريق هنا بياخد ${ar(sums[opts.indexOf(a)])} دقايق.`);
};
const B26_ROOT=[['كتب',['كاتب','كتاب'],['كبير','كوب']],['رسم',['رسمة','رسّام'],['رمز','سِلم']],['لعب',['لُعبة','ملعب'],['عِلبة','لَبَن']],['زرع',['مزرعة','زراعة'],['زيت','زَرّ']],['عمل',['عامل','مَعمل'],['عالم','علّم']],['سبح',['سباحة','مِسبح'],['سحابة','صُبح']],['خرج',['خروج','مَخرج','خارج'],['خَريف','حَرَج']],['جمع',['مجموع','جمعيّة','تجميع'],['جميل','مَوج']],['فتح',['مفتاح','فاتح','مفتوح'],['تفّاح','فاتورة']]];
function b26Root(l,r){const [root,yes,no]=B26_ROOT[l*3+r];return {root,yes,no};}
ENGINES['arabic-word-relatives']=ctx=>{
 const {root,yes,no}=b26Root(ctx.level,ctx.round),options=shuffled([...yes,...no]),pick=new Set();
 ctx.show(`اختار الكلمات من عيلة «${Array.from(root).join(' - ')}».`, 'بصّ على الحروف التلاتة بالترتيب وعلى المعنى. الكلمة ممكن يكون فيها حروف زيادة.',`<div class="b24-options b26-root">${options.map(w=>`<button data-root-word="${w}" aria-pressed="false">${w}</button>`).join('')}</div><div class="batch-controls"><button class="pill" data-root-check>راجع العيلة</button></div>`);
 const keys=b8All(ctx,'[data-root-word]');keys.forEach((b,i)=>b.onclick=()=>{pick.has(options[i])?pick.delete(options[i]):pick.add(options[i]);b.setAttribute('aria-pressed',String(pick.has(options[i])));ctx.note();});ctx.area.querySelector('[data-root-check]').onclick=()=>options.every(w=>yes.includes(w)===pick.has(w))?b8End(ctx,`من نفس العيلة: ${yes.join('، ')}.`):ctx.nudge('اقرأ الحروف بالترتيب. الكلمات من نفس العيلة معناها مرتبط كمان.');
};
const B26_EST=[[[5,[4,6,5]],[4,[4,3,4]],[6,[6,6,5]]],[[6,[5,6,7,6]],[5,[6,5,4,5]],[4,[4,5,3,5]]],[[8,[8,7,8,6,9]],[7,[6,8,7,6,7]],[5,[4,7,5,5,6,4]]]];
function b26Estimate(l,r){const [unit,groups]=B26_EST[l][r],best=unit*groups.length,options=[best,best+unit*2,best-unit*2];return {unit,groups,best,options};}
ENGINES['better-estimate']=ctx=>{
 const {unit,groups,best,options}=b26Estimate(ctx.level,ctx.round),dots=n=>`<span class="b26-dots" aria-hidden="true">${range(n).map(()=>'<i></i>').join('')}</span>`;
 ctx.show('من غير عدّ نقطة نقطة: أنهي عدد أقرب لعدد النقط في المجموعات؟','كل مجموعة في حجم النموذج تقريبًا. استخدم عدد نقطه كتقدير، مش رقم لازم يطلع بالظبط.',`<div class="b26-est-model" aria-label="النموذج ${ar(unit)} نقط"><b>النموذج: ${ar(unit)}</b>${dots(unit)}</div><div class="b26-est-groups" aria-label="${ar(groups.length)} مجموعات">${groups.map(dots).join('')}</div>`);
 b24Ans(ctx,options,ar,n=>n===best,'قدّر إن كل مجموعة زيّ النموذج، واضرب في عدد المجموعات.',n=>`حوالي ${ar(n)} نقطة.`);
};
const B26_CLUES=[[[0,1,3],[3,0,1],[4,0,6]],[[0,1,2,4],[7,6,5,3],[2,0,3,6]],[[0,1,2,4,5],[7,6,5,3,2],[3,2,1,7,5]]];
const B26_RULES=['بنفسجي','مربّع','كبير'];
function b26Clues(l,r){const [target,...rest]=B26_CLUES[l][r],items=[target,...rest],maskList=range(7).map(i=>i+1),good=maskList.filter(m=>items.filter(i=>(i&m)===(target&m)).length===1),steps=m=>[1,2,4].filter(x=>x&m).length;return {target,items,min:Math.min(...good.map(steps))};}
ENGINES['hide-two-hints']=ctx=>{
 const {target,items,min}=b26Clues(ctx.level,ctx.round),order=shuffled(items);let mask=0;
 const clue=(i,bit)=>i&bit?B26_RULES[Math.log2(bit)]:['أخضر','دايرة','صغير'][Math.log2(bit)];
 ctx.show('اختار أقلّ عدد تلميحات يخلّي شكل واحد بس مناسب.', 'التلميحات تحت كلها عن الشكل اللي بندوّر عليه. جرّب تلميح وشوف كام شكل بيفضل.',`<div class="b26-clue-board">${order.map(i=>`<span data-clue-shape="${i}" role="img" aria-label="${[1,2,4].map(b=>clue(i,b)).join('، ')}"><i class="shade-${i&1?'p':'g'} ${i&2?'square':'circle'} ${i&4?'big':'small'}"></i></span>`).join('')}</div><div class="b24-options">${[1,2,4].map(bit=>`<button data-clue="${bit}" aria-pressed="false">${clue(target,bit)}</button>`).join('')}</div><p class="sub" data-clue-status role="status"></p><div class="batch-controls"><button class="pill" data-clue-check>راجع التلميحات</button></div>`);
 const keys=b8All(ctx,'[data-clue]'),shapes=b8All(ctx,'[data-clue-shape]');const possible=()=>order.filter(i=>(i&mask)===(target&mask));function paint(){shapes.forEach((b,k)=>b.classList.toggle('out',!possible().includes(order[k])));keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(mask&(1<<i)))));ctx.area.querySelector('[data-clue-status]').textContent=`أشكال لسه مناسبة: ${ar(possible().length)}.`;}
 keys.forEach((b,i)=>b.onclick=()=>{mask^=(1<<i);paint();ctx.note();});ctx.area.querySelector('[data-clue-check]').onclick=()=>possible().length!==1?ctx.nudge('لسّه فيه أكتر من شكل مناسب. جرّب تلميح تاني.'):keys.filter(b=>b.getAttribute('aria-pressed')==='true').length>min?ctx.nudge('لقيت الشكل، بس ممكن توصله بتلميحات أقل. جرّب تشيل واحد.'):b8End(ctx,`تلميحات قليلة، ${ar(min)} علشان توصل للشكل.`);paint();
};
const B26_FLOW=[[[2,[0,1]],[3,[0,4,6]],[3,[1,2,3]]],[[3,[0,2,5,6]],[3,[1,3,4,7]],[3,[0,1,2,5,6]]],[[4,[0,2,3,5,6,8,10,12]],[4,[1,2,4,7,9,11,13,14]],[4,[0,1,2,4,5,6,8,10,13]]]];
const B26_ARROW=['↑','→','↓','←'],B26_ARROW_NAMES=['فوق','يمين','تحت','شمال'];
function b26Flow(l,r){const raw=B26_FLOW[l][r],n=raw[0],end=n*n-1,change=raw[1],goal=range(n*n).map(i=>i===end?-1:i%n<n-1?1:2);return {n,end,change,goal,start:goal.map((v,i)=>i===change[0]?0:change.includes(i)&&i!==end?(v+1+r)%4:v)};}
function b26Step(n,i,k){const dx=[0,1,0,-1][k],dy=[-1,0,1,0][k],x=i%n+dx,y=Math.floor(i/n)+dy;return x<0||x>=n||y<0||y>=n?-1:y*n+x;}
ENGINES['water-flow-direction']=ctx=>{
 const {n,end,change,start}=b26Flow(ctx.level,ctx.round),directions=[...start],risk=new Set();
 ctx.show('خلّي كل سهم يوصّل في الآخر للمصرف.', 'دوس على سهم عشان يلفّ رُبع لفة. الخانات البنفسجي ثابتة. لو سهم خرج برّه أو لف في دايرة، غيّره.',`<div class="b25-portal b26-flow" dir="ltr" style="--w:${n}">${directions.map((_,i)=>`<button data-flow="${i}" ${change.includes(i)&&i!==end?'':'disabled'}></button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-flow-reset>من الأول</button><button class="pill" data-flow-check>جرّب الميّه</button></div>`);
 const keys=b8All(ctx,'[data-flow]');function paint(){keys.forEach((b,i)=>{b.textContent=i===end?'◉':B26_ARROW[directions[i]];b.setAttribute('aria-label',i===end?'المصرف':`صف ${ar(Math.floor(i/n)+1)}، خانة ${ar(i%n+1)}: ${B26_ARROW_NAMES[directions[i]]}`);b.classList.toggle('bad',risk.has(i));b.classList.toggle('end',i===end);});}
 keys.forEach((b,i)=>b.onclick=()=>{directions[i]=(directions[i]+1)%4;risk.clear();paint();ctx.note();});ctx.area.querySelector('[data-flow-reset]').onclick=()=>{directions.splice(0,directions.length,...start);risk.clear();paint();ctx.note();};ctx.area.querySelector('[data-flow-check]').onclick=()=>{risk.clear();directions.forEach((_,i)=>{const seen=new Set();let k=i;while(k!==end&&k!==-1&&!seen.has(k)){seen.add(k);k=b26Step(n,k,directions[k]);}if(k!==end)risk.add(i);});paint();if(risk.size)ctx.nudge('بعض الخانات مابتوصلش للمصرف. بُصّ على الأسهم اللي اتلوّنت.');else b8End(ctx,'كل سهم بيوصل للمصرف. مفيش طريق بيخرج برّه أو يلفّ في دايرة.');};paint();
};


;

'use strict';
GAMES.push(
 {id:'three-stick-frame',title:'تلات عيدان لمثلّث',icon:'🔷',category:'think',tone:4,desc:'قارن أطوال العيدان واختار التلاتة اللي يقفلوا مثلث'},
 {id:'offset-ruler',title:'طول الشريط على المسطرة',icon:'🔢',category:'count',tone:3,desc:'اقرأ أوّل وآخر تدريجة تحت الشريط عشان تعرف طوله'},
 {id:'four-edge-patch',title:'رقعة من أربع أطراف',icon:'🎨',category:'look',tone:2,desc:'لفّ الرقعة عشان كل طرف يقابل الرمز اللي شبهه'},
 {id:'spacing-keeps-count',title:'نفس العدد ولو بعيد',icon:'🌟',category:'count',tone:1,desc:'قارن عدد النجوم حتى لما صفّ يبقى أطول عشان المسافات كبيرة'},
 {id:'arabic-context-meaning',title:'الكلمة في الحكاية معناها إيه؟',icon:'📚',category:'look',tone:5,desc:'اقرأ جملة صغيرة واختار معنى الكلمة اللي فيها'}
);
const B27_STICKS=[[[[3,4,5],[1,2,4]],[[5,5,8],[2,3,6]],[[4,4,5],[1,3,5]]],[[[3,3,5],[2,3,5],[2,4,7]],[[4,6,7],[2,6,8],[3,5,9]],[[4,5,8],[3,4,7],[2,5,8]]],[[[10,5,6],[10,4,6],[9,5,3]],[[5,9,5],[4,8,4],[10,6,3]],[[7,9,4],[4,9,4],[10,7,3]]]];
const b27Triangle=a=>Math.max(...a)*2<a.reduce((x,y)=>x+y);
ENGINES['three-stick-frame']=ctx=>{
 const opts=shuffled(B27_STICKS[ctx.level][ctx.round]),label=a=>a.map(ar).join('، ');
 ctx.show('أنهي تلات عيدان يقدروا يقفلوا مثلّث؟','لو أطول عود قدّ العودين التانيين مع بعض أو أطول منهم، المثلث مش هيقفل.',`<div class="b26-roads b27-sticks">${opts.map(a=>`<button data-answer aria-label="${label(a)}">${a.map((n,i)=>`<span><i style="--stick:${n*8}%;--band:${i}"></i><b>${ar(n)}</b></span>`).join('')}</button>`).join('')}</div>`);
 b14Choices(ctx,opts,b27Triangle,()=> 'جرّب تقارن أطول عود بمجموع العودين التانيين.',()=> 'العودين الأقصر مجموعهم أكبر من أطول عود. كده يقدروا يقفلوا مثلّث.');
};
const B27_RULER=[[[1,4,8],[2,6,8],[1,6,8]],[[3,8,10],[2,9,10],[4,7,10]],[[5,11,12],[7,12,12],[4,11,12]]];
ENGINES['offset-ruler']=ctx=>{
 const [a,b,n]=B27_RULER[ctx.level][ctx.round];
 ctx.show('طول الشريط كام وحدة؟','الشريط مش عند الصفر. احسب المسافات بين التدريجات من أوله لآخره.',`<div class="b27-ruler" dir="ltr" role="img" aria-label="الشريط يبدأ عند ${ar(a)} وينتهي عند ${ar(b)}"><div class="b27-ruler-track" style="--left:${a/n*100}%;--length:${(b-a)/n*100}%;--steps:${n}"><span class="b27-ruler-strip"></span>${range(n+1).map(i=>`<i style="--left:${i/n*100}%">${ar(i)}</i>`).join('')}</div></div>`);
 b24Ans(ctx,[b-a,b,b-a-1],ar,x=>x===b-a,'عدّ المسافات، مش الشُرَط. اطرح رقم البداية من رقم النهاية.',x=>`الطول ${ar(x)}. ده الفرق بين ${ar(b)} و${ar(a)}.`);
};
const B27_PATCH=[[[[0,0,1,1],1],[[2,1,1,1],3],[[2,0,0,0],2]],[[[0,2,1,2],1],[[1,2,2,0],2],[[0,1,0,2],3]],[[[0,2,3,1],2],[[3,1,0,2],1],[[1,3,2,0],3]]];
const B27_SIGNS=['●','◆','▲','✿'],B27_SIDES=['فوق','يمين','تحت','شمال'];
const b27Rot=(a,n)=>a.map((_,i)=>a[(i+4-n%4)%4]);
ENGINES['four-edge-patch']=ctx=>{
 const [target,turns]=B27_PATCH[ctx.level][ctx.round]; let shift=turns;
 const label=a=>a.map((s,i)=>`${B27_SIDES[i]}: ${['دايرة','مُعين','مثلّث','وردة'][s]}`).join('، '),marks=a=>a.map((s,i)=>`<i data-edge="${i}" class="b27-s${s}">${B27_SIGNS[s]}</i>`).join('');
 ctx.show('خلّي أطراف الرقعة زي أطراف مكانها.','دوس على «لُفّ الرقعة» عشان كل رمز يتحرّك رُبع لفّة. قارن فوق بِنفس المكان فوق، وهكذا.',`<div class="b27-patches"><div><b>المكان</b><div class="b27-patch frame" role="img" aria-label="${label(target)}">${marks(target)}</div></div><div><b>الرقعة</b><div class="b27-patch insert" data-b27-patch role="img"></div></div></div><div class="batch-controls"><button class="pill soft" data-patch-turn>لُفّ الرقعة</button><button class="pill" data-patch-check>جرّبها</button></div>`);
 const el=ctx.area.querySelector('[data-b27-patch]');const paint=()=>{const a=b27Rot(target,shift);el.innerHTML=marks(a);el.setAttribute('aria-label',label(a));el.dataset.turn=shift;};
 ctx.area.querySelector('[data-patch-turn]').onclick=()=>{shift=(shift+1)%4;paint();ctx.note();};ctx.area.querySelector('[data-patch-check]').onclick=()=>b27Rot(target,shift).every((v,i)=>v===target[i])?b8End(ctx,'الأربع أطراف دلوقتي مظبوطين.'):ctx.nudge('لسّه فيه طرف مختلف. شوف فوق الأول وبعدين اليمين.');paint();
};
const B27_SPACING=[[[3,3],[3,2],[4,4]],[[4,5],[6,6],[6,5]],[[7,8],[8,7],[9,9]]];
ENGINES['spacing-keeps-count']=ctx=>{
 const [near,far]=B27_SPACING[ctx.level][ctx.round],answer=Math.sign(near-far),row=(n,cls)=>`<div class="b27-stars ${cls}" role="img" aria-label="${ar(n)} نجوم">${range(n).map(()=>'<i>★</i>').join('')}</div>`,labels={'0':'الاتنين زي بعض','1':'صفّ البنفسجي','-1':'صفّ البرتقالي'};
 ctx.show('أنهي صفّ فيه نجوم أكتر، ولا الاتنين زي بعض؟','المسافات الكبيرة ممكن تخلّي الصفّ يبان أطول. قارن النجوم نفسها.',`<div class="b27-space-rows"><div><b>صفّ البنفسجي</b>${row(near,'near')}</div><div><b>صفّ البرتقالي</b>${row(far,'far')}</div></div>`);
 b24Ans(ctx,[1,0,-1],x=>labels[x],x=>x===answer,'قرّب النجوم في خيالك أو قارنهم واحدة قدّام واحدة.',()=>`بنفسجي: ${ar(near)}. برتقالي: ${ar(far)}.`);
};
const B27_WORDS=[['عين','قال نوح: دخلت رمشة في عيني.','اللي بنشوف بيها','ميّه طالعة من الأرض'],['مفتاح','باب الأوضة اتقفل. أنس دوّر على المفتاح.','حاجة بتفتح الباب','زرار بيطلع نغمة'],['نجمة','بصّ نوح لفوق وشاف نجمة بتنور في السما.','جسم منوّر في السما','علامة تشجيع'],['ورقة','أنس شاف ورقة بتقع من الشجرة.','جزء من الشجرة','صفحة بنكتب عليها'],['لسان','أنس دوّق حتّة مانجا بلسانه.','جزء في البُقّ','لغة بيتكلمها الناس'],['راس','نوح وصل لراس الجبل وشاف الوادي.','أعلى نقطة في الجبل','الجزء اللي فوق رقبتنا'],['موجة','المذيع قال إن فيه موجة حرّ جاية.','فترة الجو فيها أحرّ من العادي','ارتفاع ونزول الميّه في البحر'],['جذر','نوح سأل عن جذر كلمة «كاتب».','الحروف الأصلية في الكلمة','جزء من النبتة غالبًا تحت الأرض'],['جناح','أنس استنّى في جناح الأطفال في المستشفى.','قسم في مبنى','جزء يساعد الطائر يطير']];
ENGINES['arabic-context-meaning']=ctx=>{
 const [word,line,correct,other]=B27_WORDS[ctx.level*3+ctx.round];
 ctx.show(`معنى «${word}» هنا إيه؟`,'اقرأ الجملة كلها. نفس الكلمة ممكن يبقى لها معنى تاني في جملة تانية.',`<p class="b27-word">${line}</p>`);
 b24Ans(ctx,[correct,other],x=>x,x=>x===correct,'المعنيين موجودين، بس شوف أنهي واحد ينفع في الحكاية دي.',x=>`هنا معناها: ${x}.`);
};


;

'use strict';
GAMES.push(
 {id:'pictograph-key',title:'الصورة الواحدة بكام؟',icon:'🍎',category:'count',tone:4,desc:'اقرأ مفتاح الرسم واحسب كام حاجة بتمثّلها كل مجموعة صور'},
 {id:'rewind-walk',title:'ارجع من نفس الطريق',icon:'🧭',category:'moves',tone:2,desc:'ابدأ من آخر خطوة واقلب الاتجاه، عشان ترجع في نفس الطريق'},
 {id:'redistribute-towers',title:'خلّي الأبراج قدّ بعض',icon:'🧱',category:'count',tone:3,desc:'انقل مكعّب واحد كل مرّة من برج لبرج، عشان كل الأبراج تبقى بنفس الارتفاع'},
 {id:'which-relative-word',title:'وصّل الجمل بكلمة',icon:'📚',category:'look',tone:5,desc:'اختار «الذي» أو «التي» أو غيرها حسب الكلمة اللي قبلها في الفصحى'},
 {id:'sprinkler-cover',title:'رشّاشات توصل لكل الورد',icon:'🌷',category:'think',tone:0,desc:'اختار أقلّ عدد رشّاشات يسقوا كل الورد على الخريطة الخيالية'}
);
const B28_PICTO=[[[2,2],[2,3],[3,2]],[[3,4],[4,3],[5,4]],[[4,5],[6,4],[5,5]]];
ENGINES['pictograph-key']=ctx=>{
 const [key,icons]=B28_PICTO[ctx.level][ctx.round],n=key*icons;
 ctx.show('الرسم بيمثّل كام تفاحة؟','كل صورة هنا علامة لعدد من التفاح، مش تفاحة واحدة.',`<div class="b28-pict"><p>مفتاح الرسم: ${pic('🍎')} = <b>${ar(key)} تفاحة</b></p><div class="b28-fruit" role="img" aria-label="${ar(icons)} صور تفاح">${range(icons).map(()=>`<span>${pic('🍎')}</span>`).join('')}</div></div>`);
 b24Ans(ctx,[n,icons,n+key],ar,x=>x===n,'حطّ قيمة المفتاح مكان كل صورة، وبعدها اجمع.',x=>`${ar(icons)} صور، كل واحدة بتمثّل ${ar(key)} تفاحة. المجموع ${ar(x)}.`);
};
const B28_PATH=[[[0,1],[2,2],[3,0]],[[1,2,1],[0,0,3],[3,2,0]],[[2,1,2,1],[1,1,0,3],[0,3,0,1,2]]];
const B28_NAMES=['فوق','يمين','تحت','شمال'];
ENGINES['rewind-walk']=ctx=>{
 const path=B28_PATH[ctx.level][ctx.round],goal=[...path].reverse().map(v=>(v+2)%4),choose=[];
 const marks=(a,n)=>range(n).map(i=>`<i aria-label="${a[i]===undefined?'فاضي':B28_NAMES[a[i]]}">${a[i]===undefined?'·':B26_ARROW[a[i]]}</i>`).join('');
 ctx.show('اكتب خطوات الرجوع في نفس الطريق.', 'اقرأ السِّكة من النجمة ناحية البيت. آخر حركة في الروحة هي أوّل حركة في الرجوع، بس في الاتجاه العكسي.',`<div class="b28-path"><b>الروحة</b><div dir="ltr" class="b28-way"><span>${pic('🏠')}</span><div role="img" aria-label="${path.map(i=>B28_NAMES[i]).join('، ')}">${marks(path,path.length)}</div><span>${pic('🌟')}</span></div><b>الرجوع</b><div dir="ltr" class="b28-way"><span>${pic('🌟')}</span><div data-rewind aria-live="polite"></div><span>${pic('🏠')}</span></div></div><div class="b24-options b28-dir">${B26_ARROW.map((a,i)=>`<button data-rewind-key="${i}" aria-label="${B28_NAMES[i]}">${a}</button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-rewind-back>امسح آخر خطوة</button><button class="pill" data-rewind-check>جرّب الرجوع</button></div>`);
 const out=ctx.area.querySelector('[data-rewind]');function paint(){out.innerHTML=marks(choose,goal.length);out.setAttribute('aria-label',choose.length?choose.map(i=>B28_NAMES[i]).join('، '):'لسّه مفيش خطوات');}
 b8All(ctx,'[data-rewind-key]').forEach((b,i)=>b.onclick=()=>{if(choose.length<goal.length)choose.push(i);paint();ctx.note();});ctx.area.querySelector('[data-rewind-back]').onclick=()=>{choose.pop();paint();ctx.note();};ctx.area.querySelector('[data-rewind-check]').onclick=()=>choose.length===goal.length&&goal.every((v,i)=>v===choose[i])?b8End(ctx,'رجعت للبيت من نفس السِّكة بالظبط.'):ctx.nudge('ابدأ من آخر خطوة للروحة، وبدّل يمين بشمال وفوق بتحت.');paint();
};
const B28_STACKS=[[[1,3],[4,2],[2,6]],[[1,2,6],[5,1,3],[2,7,3]],[[1,7,5,3],[6,3,1,6],[2,5,8,5]]];
ENGINES['redistribute-towers']=ctx=>{
 const original=B28_STACKS[ctx.level][ctx.round],a=[...original];let from=-1;
 ctx.show('انقل المكعّبات عشان الأبراج تبقى قدّ بعض.','دوس على برج تاخد منه، وبعدين على برج تتحطّ فيه قطعة واحدة. عدد القطع كله مش بيتغيّر.',`<div class="b28-towers" style="--columns:${a.length}">${a.map((_,i)=>`<button data-b28-stack="${i}" aria-pressed="false"></button>`).join('')}</div><p class="sub" data-b28-status role="status"></p><div class="batch-controls"><button class="pill soft" data-b28-reset>من الأول</button><button class="pill" data-b28-check>قارن الأبراج</button></div>`);
 const buttons=b8All(ctx,'[data-b28-stack]');function paint(){buttons.forEach((b,i)=>{b.innerHTML=`<span class="b28-tower-cubes" aria-hidden="true">${range(a[i]).map(()=>'<i></i>').join('')}</span><b>${ar(a[i])}</b>`;b.setAttribute('aria-label',`برج ${ar(i+1)}: ${ar(a[i])} مكعّبات`);b.setAttribute('aria-pressed',String(i===from));});ctx.area.querySelector('[data-b28-status]').textContent=from<0?'اختار برج تاخد منه.':`من برج ${ar(from+1)}. اختار برج تحطّ فيه.`;}
 buttons.forEach((b,i)=>b.onclick=()=>{if(from===i){from=-1;}else if(from>=0){a[from]--;a[i]++;from=-1;}else if(a[i]>0){from=i;}paint();ctx.note();});ctx.area.querySelector('[data-b28-reset]').onclick=()=>{a.splice(0,a.length,...original);from=-1;paint();ctx.note();};ctx.area.querySelector('[data-b28-check]').onclick=()=>a.every(n=>n===a[0])?b8End(ctx,`كل برج دلوقتي فيه ${ar(a[0])} مكعّبات.`):ctx.nudge('لسّه فيه برج أعلى من التاني. انقل منه لبرج أقصر.');paint();
};
const B28_ARB=[['رأيتُ الولدَ','رَسَمَ الزهرة.','الذي'],['رأيتُ البنتَ','رَسَمَتِ الزهرة.','التي'],['قرأتُ الكتابَ','يتحدّث عن النجوم.','الذي'],['صافحتُ الصديقَيْنِ','زَارَانِي.','اللَّذَيْنِ'],['صافحتُ الصديقتَيْنِ','زَارَتَانِي.','اللَّتَيْنِ'],['شاهدتُ الفراشةَ','حَطَّتْ على الزهرة.','التي'],['شَكَرْتُ الأولادَ','سَاعَدُوا في المَكْتَبة.','الذين'],['شَكَرْتُ البَناتِ','سَاعَدْنَ في الحَديقة.','اللاتي'],['رأيتُ الطائرَيْنِ','بَنَيَا العُشَّ.','اللَّذَيْنِ']];
ENGINES['which-relative-word']=ctx=>{
 const [a,b,w]=B28_ARB[ctx.level*3+ctx.round],groups=[['الذي','التي'],['الذي','التي','اللَّذَيْنِ','اللَّتَيْنِ'],['الذين','اللاتي','اللَّذَيْنِ','اللَّتَيْنِ']];
 ctx.show('أنهي كلمة توصل الجزئين في الجملة بالفصحى؟','بصّ للكلمة قبل الفراغ. بتتكلم عن واحد، اتنين، ولا أكتر؟',`<p class="b27-word">${a} <span class="b28-blank">···</span> ${b}</p>`);
 b24Ans(ctx,groups[ctx.level],x=>x,x=>x===w,'اقرأ الاسم قبل الفراغ وشوف عدده. جرّب الكلمة اللي تناسبه.',x=>`${a} ${x} ${b}`);
};
const B28_SPRAY=[[[[1,2],[3],[2]],[[1],[2,3],[2]],[[1,2],[3,4],[2,3]]],[[[1,2],[2,3,4],[4,5],[1,5]],[[1,2,3],[2,4],[4,5],[3,5]],[[1,3],[2,4],[3,4,5],[1,2]]],[[[1,2,3],[3,4],[4,5],[5,6],[2,6]],[[1,4],[2,3,4],[3,5],[5,6],[1,6]],[[1,2],[2,3],[3,4],[4,5],[5,6],[1,6]]]];
function b28Min(groups){const total=new Set(groups.flat()).size;let best=groups.length;for(let mask=1;mask<1<<groups.length;mask++){const a=groups.filter((_,i)=>mask>>i&1);if(a.length<best&&new Set(a.flat()).size===total)best=a.length;}return {total,best};}
ENGINES['sprinkler-cover']=ctx=>{
 const groups=B28_SPRAY[ctx.level][ctx.round],{total,best}=b28Min(groups),on=new Set(),ct=()=>new Set(groups.filter((_,i)=>on.has(i)).flat());
 ctx.show('شغّل أقلّ عدد رشّاشات يسقوا كل الورد.','كل زرار مكتوب عليه أرقام الورد اللي يقدر يسقيه. وردة ممكن تكون في مدى أكتر من رشّاش.',`<div class="b28-flowers">${range(total).map(i=>`<span data-b28-flower="${i+1}">${pic('🌷')} ${ar(i+1)}</span>`).join('')}</div><div class="b24-options">${groups.map((a,i)=>`<button data-spray="${i}" aria-pressed="false" aria-label="رشّاش ${ar(i+1)} يسقي ورد ${a.map(ar).join('، ')}">${a.map(ar).join('، ')}</button>`).join('')}</div><p class="sub" data-spray-status role="status"></p><div class="batch-controls"><button class="pill" data-spray-check>راجع الريّ</button></div>`);
 const keys=b8All(ctx,'[data-spray]'),flowers=b8All(ctx,'[data-b28-flower]');function paint(){const yes=ct();keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(on.has(i))));flowers.forEach((el,i)=>{el.classList.toggle('wet',yes.has(i+1));el.setAttribute('aria-label',`وردة ${ar(i+1)} ${yes.has(i+1)?'اتسقت':'لسّه ناشفة'}`);el.setAttribute('role','img');});ctx.area.querySelector('[data-spray-status]').textContent=`ورد اتسقى: ${ar(yes.size)} من ${ar(total)}. رشّاشات شغّالة: ${ar(on.size)}.`;}
 keys.forEach((b,i)=>b.onclick=()=>{on.has(i)?on.delete(i):on.add(i);paint();ctx.note();});ctx.area.querySelector('[data-spray-check]').onclick=()=>ct().size<total?ctx.nudge('لسّه فيه ورد ما اتسقاش. بصّ للأرقام اللي ناقصة.'):on.size>best?ctx.nudge('كله اتسقى، بس ممكن برشّاشات أقل. جرّب تبدّل مجموعة منهم.'):b8End(ctx,`كل الورد اتسقى باستخدام ${ar(best)} رشّاشات بس.`);paint();
};


;

'use strict';
GAMES.push(
 {id:'line-two-ends',title:'مين من أول الطابور؟',icon:'🐢',category:'look',tone:2,desc:'عدّ من البداية أو النهاية عشان تلاقي مكان الحيوان في الطابور'},
 {id:'count-fence-edges',title:'كام حتّة سور للحديقة؟',icon:'🌷',category:'count',tone:4,desc:'حطّ سور على الأطراف المكشوفة بس، من غير حواجز بين البلاطات'},
 {id:'over-under-weave',title:'فوق خيط وتحت خيط',icon:'🎀',category:'think',tone:0,desc:'بدّل فوق وتحت في نسيج صغير، من غير تقاطعَين جنب بعض بنفس الوضع'},
 {id:'figurative-phrases',title:'الكلام ده معناه إيه؟',icon:'📚',category:'look',tone:3,desc:'اختار معنى تعبير مصري لما الكلام مش مقصود بالحرف'},
 {id:'narrowest-pass',title:'العربية تعدّي كل الممرّات؟',icon:'🚗',category:'think',tone:5,desc:'شوف أضيق ممرّ في الطريق عشان تختار أعرض عربية تقدر تعدّي الكل'}
);
const B29_LN=[[[3,1,1],[4,2,0],[4,3,1]],[[5,2,1],[6,4,0],[6,2,1]],[[7,4,1],[7,5,0],[8,3,1]]];
const B29_BEAST=[['🐢','سلحفاة'],['🐦','عصفور'],['🐱','قطة'],['🐸','ضفدع'],['🐶','كلب'],['🦋','فراشة'],['🐌','حلزون'],['🦉','بومة']];
ENGINES['line-two-ends']=ctx=>{
 const [n,k,front]=B29_LN[ctx.level][ctx.round],group=shuffled(B29_BEAST).slice(0,n),i=front?n-k:k-1,a=front?'قدّام':'ورا';
 ctx.show(`المسّ الحيوان اللي في مكان ${ar(k)} من ناحية «${a}».`,'ابدأ العدّ من اللافتة المطلوبة، وعدّ أوّل حيوان برقم واحد.',`<div class="b29-queue-box" dir="ltr"><div class="b29-queue-label" dir="ltr"><span>ورا</span><span>قدّام</span></div><div class="b29-queue" style="--n:${n}">${group.map(([ico,name],j)=>`<button data-q="${j}" data-answer aria-label="${name}">${pic(ico)}<span>${name}</span></button>`).join('')}</div></div>`);
 b14Choices(ctx,group,v=>v===group[i],()=>`ابدأ من ناحية «${a}» وعدّ حيوان حيوان.`,v=>`${v[1]} في المكان ده.`);
};
const B29_FENCE=[[[[1,1]],[[1,1],[1,2]],[[1,1],[2,1],[2,2]]],[[[1,0],[1,1],[1,2],[2,1]],[[0,1],[1,1],[2,1],[2,2]],[[0,0],[0,1],[1,1],[1,2]]],[[[0,0],[0,1],[0,2],[1,0],[1,2]],[[0,1],[0,2],[1,0],[1,1],[2,0],[2,1]],[[0,0],[0,1],[1,0],[1,1],[1,2],[2,2]]]];
function b29Fence(l,r){const a=B29_FENCE[l][r],bits=a.map(([x,y])=>[[-1,0],[0,1],[1,0],[0,-1]].map(([dx,dy])=>!a.some(([u,v])=>u===x+dx&&v===y+dy)));return {a,bits,p:bits.flat().filter(Boolean).length};}
ENGINES['count-fence-edges']=ctx=>{
 const {a,bits,p}=b29Fence(ctx.level,ctx.round);
 ctx.show('كام حتّة سور نحتاج حوالين البلاطات الخضرا؟','عدّ كل ضلع مكشوف. الضلع بين بلاطتين خضرا مش محتاج سور.',`<div class="b29-fence" dir="ltr" role="img" aria-label="مخطط من تلات صفوف وتلات أعمدة. ${a.map(([x,y])=>`بلاطة في صف ${ar(x+1)} عمود ${ar(y+1)}`).join('؛ ')}">${range(9).map(i=>{const j=a.findIndex(([x,y])=>x===Math.floor(i/3)&&y===i%3);return j<0?'<i></i>':`<i class="garden">${bits[j].map((v,k)=>v?`<span data-side="${k}"></span>`:'').join('')}</i>`;}).join('')}</div>`);
 b24Ans(ctx,[p,p+2,p-2],ar,n=>n===p,'تابع الحواف البرتقالي واحدة واحدة. ماتعدّش خطّ جوّه الأخضر.',n=>`حوالي الجنينة ${ar(n)} حتّة سور، واحدة عند كل ضلع مكشوف.`);
};
const B29_WEAVE=[[[2,[0,1]],[2,[0,2]],[3,[0,1,3]]],[[3,[0,2,4,7]],[3,[0,1,2,4,6]],[3,[0,2,3,5,7,8]]],[[4,[0,2,3,5,7,9,10,12,14]],[4,[0,1,3,4,6,8,10,11,13,15]],[4,[0,2,4,5,7,8,9,11,13,14,15]]]];
ENGINES['over-under-weave']=ctx=>{
 const [n,change]=B29_WEAVE[ctx.level][ctx.round],goal=range(n*n).map(i=>(Math.floor(i/n)+i%n+ctx.round)%2),board=goal.map((v,i)=>change.includes(i)&&(i+ctx.round)%3!==2?1-v:v),start=[...board];
 ctx.show('رتّب الخيوط: فوق وبعدها تحت، في كل صفّ وعمود.','الخيط الأفقي يا فوق الخيط الرأسي يا تحته. الخانات المنقّطة بتتغيّر بالدوس، والخانات التانية ثابتة.',`<div class="b29-weave" style="--n:${n}" dir="ltr">${board.map((v,i)=>`<button data-weave="${i}" ${change.includes(i)?'':'disabled'}><i></i><b></b></button>`).join('')}</div><div class="batch-controls"><button class="pill soft" data-weave-reset>من الأول</button><button class="pill" data-weave-check>راجع النسيج</button></div>`);
 const keys=b8All(ctx,'[data-weave]');function paint(){keys.forEach((b,i)=>{b.classList.toggle('cross',Boolean(board[i]));b.setAttribute('aria-label',`صف ${ar(Math.floor(i/n)+1)}، مكان ${ar(i%n+1)}: الخيط الأفقي ${board[i]?'فوق':'تحت'}`);b.dataset.over=board[i];});}
 keys.forEach((b,i)=>b.onclick=()=>{board[i]=1-board[i];paint();ctx.note();});ctx.area.querySelector('[data-weave-reset]').onclick=()=>{board.splice(0,board.length,...start);paint();ctx.note();};ctx.area.querySelector('[data-weave-check]').onclick=()=>board.every((v,i)=>(i%n===n-1||board[i+1]!==v)&&(i+n>=board.length||board[i+n]!==v))?b8End(ctx,'الخيط الأفقي بيعدّي مرّة فوق ومرّة تحت، في كل صفّ وعمود.'):ctx.nudge('فيه خانتين جنب بعض بنفس الوضع. بصّ في الصفوف والأعمدة.');paint();
};
const B29_FIG=[['طار من الفرحة','نوح لقى لعبته اللي ضاعت، وطار من الفرحة.','فرح أوي','طلع يطير في السما'],['قلبه كبير','أنس شاف صاحبه زعلان، وقاسمه لعبته. قالوا قلبه كبير.','حنين وبيساعد','عنده قلب حجمه كبير'],['الوقت بيجري','نوح كان بيلعب وفجأة لقى ميعاد النوم جه. الوقت بيجري!','الوقت عدى بسرعة','الساعة بتجري على رجليها'],['جبل شغل','الرسّامة قدّامها جبل شغل قبل المعرض.','عندها شغل كتير أوي','بترسم جبل وبس'],['ضحكة نوّرت وشّه','لما أنس شاف الدمية بتسلّم عليه، ضحكته نوّرت وشّه.','بان عليه الفرح','وشّه بقى زي اللمبة'],['شِيل همّ','ماما قالت لنوح: ماتشيلش همّ الرسمة، هنرسمها سوا.','ما تقلقش','ما تشيلش الورقة بإيدك'],['فتح قلبه','بعد ما سكت شوية، نوح فتح قلبه وحكى اللي مزعّله.','حكى عن مشاعره بصراحة','فتح حاجة بإيده'],['كلمة تجرّ كلمة','أنس سأل عن البحر، وكلمة جرّت كلمة وحكوا عن السمك.','الكلام اتنقل من حاجة لحاجة','الكلمات اتربطت بحبل'],['ضحك من قلبه','نوح سمع نكتة الدبدوب وضحك من قلبه.','ضحك بجد وكان مبسوط','القلب هو اللي أصدر صوت الضحك']];
ENGINES['figurative-phrases']=ctx=>{
 const [phrase,line,yes,no]=B29_FIG[ctx.level*3+ctx.round];ctx.show(`إيه المقصود بـ«${phrase}»؟`,'بصّ على الحكاية. الكلام ممكن يرسم صورة، مع إن المقصود حاجة تانية.',`<p class="b27-word">${line}</p>`);
 b24Ans(ctx,[yes,no],x=>x,x=>x===yes,'اسأل نفسك: هل الموضوع حصل بالحرف، ولا التعبير بيصوّر إحساس أو فكرة؟',x=>`المقصود: ${x}.`);
};
const B29_PASS=[[[[4,3],[2,3,4]],[[2,5],[1,2,5]],[[5,4],[2,3,5]]],[[[4,2,6],[1,2,4,5]],[[7,6,5],[3,4,6,7]],[[6,5,4],[2,4,5,6]]],[[[7,6,4,8],[3,4,5,6]],[[5,7,8,6],[2,4,6,7]],[[8,6,7,5],[3,5,6,8]]]];
ENGINES['narrowest-pass']=ctx=>{
 const [gaps,roads]=B29_PASS[ctx.level][ctx.round],limit=Math.min(...gaps),goal=Math.max(...roads.filter(x=>x<=limit));
 ctx.show('أنهي أعرض عربية تقدر تعدّي كل الممرات؟','عرض العربية لازم يبقى قدّ أضيق ممرّ أو أقل. كل رقم بالمقاس نفسه.',`<div class="b29-pass">${gaps.map((n,i)=>`<div><b>ممرّ ${ar(i+1)}</b><span style="--g:${n*8}%"><i></i><strong>${ar(n)}</strong><i></i></span></div>`).join('')}</div>`);
 b24Ans(ctx,roads,n=>ar(n),n=>n===goal,'بصّ على أضيق ممرّ. اختار أعرض عربية تقدر تعدّي منه.',n=>`أضيق ممرّ عرضه ${ar(limit)}. أعرض عربية مناسبة عرضها ${ar(n)}.`);
};


;

'use strict';
GAMES.push(
 {id:'neighbor-number-swap',title:'بدّل الجيران',icon:'🔢',category:'think',tone:1,desc:'رتّب كروت الأرقام بتبديل كارتين جنب بعض كل مرّة'},
 {id:'all-picnic-duos',title:'صاحبين مختلفين في كل صورة',icon:'🐢',category:'think',tone:3,desc:'صوّر كل زوج ممكن مرّة واحدة، حتى لو بدّلت مين على اليمين'},
 {id:'odd-even-pairs',title:'كل اتنين مع بعض',icon:'🌟',category:'count',tone:4,desc:'كوّن أزواج واكتشف هل فيه نجمة فضلِت لوحدها'},
 {id:'arabic-long-vowel',title:'الصوت قصير ولا مدّ؟',icon:'📚',category:'look',tone:2,desc:'قارن حركة الحرف مع صوت المدّ، زي بَ وبَا'},
 {id:'stamp-away-squares',title:'الختم اللي بيمسح',icon:'🎨',category:'look',tone:0,desc:'اختار ختم يمسح الخانات المطلوبة من الرسمة بالظبط'},
 {id:'pretend-shop-change',title:'الباقي من الدكان',icon:'🍎',category:'count',tone:5,desc:'اطرح تمن الحاجة من اللي دفعته عشان ترجع الباقي من عملات اللعب'}
);
const B30_SWAP=[[[2,1,3],[1,3,2],[2,3,1]],[[2,1,4,3],[3,1,4,2],[2,4,1,3]],[[3,1,5,2,4],[4,2,1,5,3],[5,3,1,4,2]]];
ENGINES['neighbor-number-swap']=ctx=>{
 const init=B30_SWAP[ctx.level][ctx.round],p=[...init];let moves=0;
 ctx.show('رتّب الأرقام من الأصغر للأكبر، من الشمال لليمين.', 'كل زرار عليه رقمَي مكانين جنب بعض. دوس عليه عشان تبدّل الكارتين في المكانين دول. لو رقم كبير جنب رقم أصغر على يمينه، بدّلهم.',`<div class="b30-swap" dir="ltr" style="--n:${p.length}">${p.map((_,i)=>`<b data-swap-card="${i}" ></b>`).join('')}</div><div class="b30-swap-keys" dir="ltr">${p.slice(1).map((_,i)=>`<button data-swap-adj="${i}"  aria-label="بدّل مكان ${ar(i+1)} ومكان ${ar(i+2)}">${ar(i+1)}↔${ar(i+2)}</button>`).join('')}</div><p class="sub" role="status" data-swap-stat></p><div class="batch-controls"><button class="pill soft" data-swap-reset>من الأول</button><button class="pill" data-swap-check>راجع الترتيب</button></div>`);
 const cards=b8All(ctx,'[data-swap-card]');function paint(){cards.forEach((b,i)=>{b.textContent=ar(p[i]);});ctx.area.querySelector('[data-swap-stat]').textContent=`عدد التبديلات: ${ar(moves)}.`;}
 b8All(ctx,'[data-swap-adj]').forEach((b,i)=>b.onclick=()=>{[p[i],p[i+1]]=[p[i+1],p[i]];moves++;paint();ctx.note();});ctx.area.querySelector('[data-swap-reset]').onclick=()=>{p.splice(0,p.length,...init);moves=0;paint();ctx.note();};ctx.area.querySelector('[data-swap-check]').onclick=()=>p.every((n,i)=>n===i+1)?b8End(ctx,'الأرقام دلوقتي متسلسلة من الأصغر للأكبر.'):ctx.nudge('لو رقم كبير قبل رقم أصغر، جرّب بدّلهم.');paint();
};
const B30_DUOS=[[3,3,3],[4,4,4],[5,5,5]];
ENGINES['all-picnic-duos']=ctx=>{
 const n=B30_DUOS[ctx.level][ctx.round],group=shuffled(range(n).map(i=>B29_BEAST[(i+ctx.round*2+ctx.level)%B29_BEAST.length])),target=n*(n-1)/2,seen=new Set();let selected=-1;
 ctx.show('اختار صاحبين للصورة، واعمل كل الأزواج الممكنة.', 'دوس على حيوان وبعده حيوان تاني. لو بدّلت ترتيب نفس الاتنين مش هتبقى صورة جديدة.',`<div class="b30-animals">${group.map(([ico,name],i)=>`<button data-duo="${i}" aria-pressed="false" aria-label="${name}">${pic(ico)}</button>`).join('')}</div><p class="sub" data-duo-status role="status"></p><div class="b30-album" data-album aria-label="الصور اللي اتعملت"></div>`);
 const keys=b8All(ctx,'[data-duo]');function paint(){keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(selected===i)));ctx.area.querySelector('[data-duo-status]').textContent=`اتعمل ${ar(seen.size)} من ${ar(target)}. ${selected<0?'اختار حيوان للصورة.':'اختار له صاحب.'}`;ctx.area.querySelector('[data-album]').innerHTML=[...seen].map(key=>{const [a,b]=key.split('-').map(Number);return `<span role="img" aria-label="${group[a][1]} مع ${group[b][1]}">${pic(group[a][0])}${pic(group[b][0])}</span>`;}).join('');}
 keys.forEach((b,i)=>b.onclick=()=>{if(selected===i){selected=-1;paint();return;}if(selected===-1){selected=i;paint();ctx.note();return;}const key=[i,selected].sort((x,y)=>x-y).join('-');selected=-1;if(seen.has(key)){ctx.nudge('الاتنين دول اتصوّروا سوا قبل كده. جرّب زوج تاني.');paint();return;}seen.add(key);paint();if(seen.size===target)b8End(ctx,'كل زوج اتصوّر مرة واحدة. الألبوم كمل!');else ctx.note();});paint();
};
const B30_ODD=[[3,4,5],[6,7,8],[9,10,11]];
ENGINES['odd-even-pairs']=ctx=>{
 const n=B30_ODD[ctx.level][ctx.round];let joined=false;
 ctx.show('هل العدد زوجي ولا فردي؟','جمّع النجوم كل اتنين سوا. لو فيه نجمة لوحدها يبقى العدد فردي.',`<div class="b30-odd" data-odd aria-label="${ar(n)} نجوم"></div><div class="batch-controls"><button class="pill soft" data-odd-pair aria-pressed="false">جمّع كل اتنين</button></div>`);
 const out=ctx.area.querySelector('[data-odd]'),button=ctx.area.querySelector('[data-odd-pair]');function paint(){out.innerHTML=(joined?range(Math.ceil(n/2)).map((_,i)=>`<span ${i===Math.floor(n/2)?'class="single"':''}>${n%2&&i===Math.floor(n/2)?'★':'★★'}</span>`):range(n).map(()=>'<i>★</i>')).join('');out.setAttribute('aria-label',joined?`${ar(Math.floor(n/2))} أزواج، ${ar(n%2)} نجمة لوحدها`:`${ar(n)} نجوم`);button.setAttribute('aria-pressed',String(joined));}
 button.onclick=()=>{joined=!joined;paint();ctx.note();};paint();b24Ans(ctx,[0,1],i=>i?'فردي':'زوجي',i=>i===n%2,'جرّب زرار التجميع. هل فيه نجمة لوحدها بعد التجميع؟',i=>i?'فضلت نجمة لوحدها، فالعدد فردي.':'كل نجمة لِها صاحبة، فالعدد زوجي.');
};
const B30_VOW=[['بَ','بَا','ا'],['سُ','سُو','و'],['مِ','مِي','ي'],['تَ','تَا','ا'],['نُ','نُو','و'],['رِ','رِي','ي'],['كُ','كُو','و'],['لِ','لِي','ي'],['جَ','جَا','ا']];
ENGINES['arabic-long-vowel']=ctx=>{
 const [a,yes,k]=B30_VOW[ctx.level*3+ctx.round],stem=a.slice(0,1),tone={ا:'َ',و:'ُ',ي:'ِ'},others=Object.keys(tone).filter(x=>x!==k),options=ctx.level===0?[a,yes]:[yes,a,...others.slice(0,ctx.level).map(x=>stem+tone[x]+x)];
 ctx.show(`اختار نفس صوت «${a}»، بس لو مدّيناه.`, 'الفتحة بتطوّل بألف، الضمّة بواو، والكسرة بياء. اقرأ الأصوات بصوتك لو تحب.',`<div class="b30-syllable" aria-label="الصوت القصير ${a}">${a}</div>`);
 b24Ans(ctx,options,x=>x,x=>x===yes,'اقرأ الصوت القصير وشوف الحرف اللي يطوّل نفس الحركة.',x=>`${a} قصير، و${x} نفس الصوت أطول.`);
};
const B30_MASK=[[[[0,1,3],[0],[1]],[[0,1,4],[0],[4]],[[1,2,4],[2],[4]]],[[[0,1,3,4,7],[1,4],[0,3]],[[0,1,2,4,5],[1,2],[4,5]],[[0,2,3,4,5],[3,4],[2,5]]],[[[0,1,3,4,6,7],[1,4,7],[3,4,6],[0,1,3]],[[1,2,4,5,6,7],[1,4,7],[2,5,7],[4,5,6]],[[0,1,2,3,5,8],[0,1,2],[2,5,8],[0,3,8]]]];
ENGINES['stamp-away-squares']=ctx=>{
 const [base,hit,...others]=B30_MASK[ctx.level][ctx.round],goal=base.filter(i=>!hit.includes(i)),opts=shuffled([hit,...others]),label=(a)=>`${a.map(i=>ar(i+1)).join('، ')}`,grid=(a,cls)=>`<span class="b30-grid ${cls}" dir="ltr" aria-hidden="true">${range(9).map(i=>`<i class="${a.includes(i)?'ink':''}"></i>`).join('')}</span>`;
 ctx.show('اختار الختم اللي يخلّي الرسمة الأولى زي المطلوبة.','الختم بيمسح المربّعات اللي عليه، في نفس مكانها. شوف إيه لازم يتمسح وإيه يفضل.',`<div class="b30-mask-pics"><div><b>الرسمة الأولى</b><span role="img" aria-label="ملوّن ${label(base)}">${grid(base,'base')}</span></div><div><b>المطلوبة</b><span role="img" aria-label="ملوّن ${label(goal)}">${grid(goal,'base')}</span></div></div><div class="b30-mask-options">${opts.map(a=>`<button data-answer aria-label="يمسح ${label(a)}">${grid(a,'eraser')}</button>`).join('')}</div>`);
 b14Choices(ctx,opts,a=>a===hit,()=> 'الختم ده هيمسح مربّع محتاج يفضل أو هيسيب مربّع لازم يتمسح.',()=> 'اتمسحت المربّعات المطلوبة، وباقي الرسمة فضل زي ما هو.');
};
const B30_CHANGE=[[[5,3],[6,2],[8,5]],[[10,6],[12,9],[15,7]],[[20,13],[25,16],[30,17]]];
ENGINES['pretend-shop-change']=ctx=>{
 const [bill,cost]=B30_CHANGE[ctx.level][ctx.round],rest=bill-cost;
 ctx.show('هتاخد كام باقي من الدكان الخيالي؟','الدفع هنا بعملات لعب. اطرح سعر الحاجة من اللي دفعته.',`<div class="b30-cash"><div><b>اللي دفعته</b><strong>${ar(bill)}</strong></div><div><b>سعر الحاجة</b><strong>${ar(cost)}</strong></div></div>`);
 b24Ans(ctx,[rest,bill,rest+1],ar,n=>n===rest,'جرّب تبدأ من سعر الحاجة وتعدّ لحد المبلغ اللي دفعته.',n=>`الباقي ${ar(n)}. لو جمعته مع السعر، ترجع للمبلغ اللي دفعته.`);
};


;

'use strict';
GAMES.push(
 {id:'merge-number-lines',title:'طابورين في طابور واحد',icon:'🔢',category:'think',tone:2,desc:'ادمج طابورين جاهزين في طابور مرتّب، من غير ما تاخد كارت من النص'},
 {id:'one-full-turn',title:'كمّل لفّة كاملة',icon:'🎡',category:'count',tone:4,desc:'جمّع لفّات صغيرة لحد ما تعمل دورة كاملة'},
 {id:'cancel-counter-pairs',title:'موجب وسالب يلغوا بعض',icon:'🔢',category:'count',tone:1,desc:'شيل الموجب مع السالب عشان تعرف قيمة اللي فضل'},
 {id:'choose-maths-brackets',title:'الأقواس تغيّر النتيجة',icon:'🔢',category:'think',tone:5,desc:'جرّب مكان الأقواس عشان تختار هنحسب إيه الأول وتطلع النتيجة المطلوبة'},
 {id:'story-speaker-turns',title:'مين قال الجملة دي؟',icon:'🎭',category:'look',tone:3,desc:'اقرأ حوار قصير واتبع مين قال كل جملة'},
 {id:'order-color-tones',title:'من الأفتح للأغمق',icon:'🎨',category:'look',tone:0,desc:'رتّب عينات اللون من الفاتح للغامق، حتى لو الدرجات قريبة'}
);
const B31_MERGE=[[[[1,4],[2,3]],[[2,5],[1,3]],[[1,3,5],[2,4]]],[[[1,6,8],[2,3,9]],[[3,5,9],[1,6,7]],[[2,4,8],[3,5,9]]],[[[1,3,6,9],[2,4,5,8]],[[2,6,10],[1,4,8,11]],[[1,4,8,12],[3,5,9,11]]]];
ENGINES['merge-number-lines']=ctx=>{
 const original=B31_MERGE[ctx.level][ctx.round],queues=original.map(x=>[...x]),merge=[];
 ctx.show('قارن أوّل رقم في كل طابور وطلّع الأصغر، لحد ما يخلصوا.', 'الكارت المحدّد هو أول واحد. كل طابور مترتّب، فمش محتاج تدور جوّه.',`<div class="b31-merge">${queues.map((a,i)=>`<button data-merge="${i}"></button>`).join('')}</div><div class="b31-merged"><b>الطابور الجديد</b><span dir="ltr" data-merged role="status"></span></div>`);
 const keys=b8All(ctx,'[data-merge]');function paint(){keys.forEach((b,i)=>{const a=queues[i];b.disabled=!a.length;b.innerHTML=`<b>طابور ${ar(i+1)}</b><span dir="ltr">${a.length?a.map((n,j)=>`<i ${j===0?'class="lead"':''}>${ar(n)}</i>`).join(''):'خلص'}</span>`;b.setAttribute('aria-label',a.length?`طابور ${ar(i+1)}، أول رقم ${ar(a[0])}`:`طابور ${ar(i+1)} خلص`);});ctx.area.querySelector('[data-merged]').textContent=merge.map(ar).join(' · ');}
 keys.forEach((b,i)=>b.onclick=()=>{if(queues[i][0]>Math.min(...queues.map(a=>a[0]??Infinity)))return ctx.nudge('الطابور التاني في أوّله رقم أصغر. خُد الأصغر من الاتنين.');merge.push(queues[i].shift());paint();if(queues.every(a=>!a.length))b8End(ctx,'الطابورين بقوا طابور واحد، وكل الأرقام مترتّبة.');else ctx.note();});paint();
};
const B31_TURNS=[[[4,[1,1,2,3]],[4,[2,1,1,3]],[4,[3,1,2,1]]],[[6,[1,2,3,4,5]],[6,[2,2,2,3,5]],[6,[1,3,2,4,4]]],[[8,[1,2,3,4,5]],[8,[1,3,3,4,6]],[8,[2,3,4,5,6]]]];
ENGINES['one-full-turn']=ctx=>{
 const [target,a]=B31_TURNS[ctx.level][ctx.round],keys=new Set(),total=()=>[...keys].reduce((t,j)=>t+a[j],0);
 ctx.show(`كمّل لفّة كاملة: ${ar(target)} حِتّت حوالين الدايرة.`, 'كل كارت بيلفّ عدد حتّت. اختار كروت مجموعها يكمل لفّة واحدة بالظبط.',`<div class="b31-wheel" data-wheel role="img"></div><div class="b24-options">${a.map((n,i)=>`<button data-turn-piece="${i}" aria-pressed="false">${ar(n)}</button>`).join('')}</div><p class="sub" data-turn-count role="status"></p><div class="batch-controls"><button class="pill" data-turn-check>راجع اللفّة</button></div>`);
 const wheel=ctx.area.querySelector('[data-wheel]'),buttons=b8All(ctx,'[data-turn-piece]');function paint(){const n=total(),q=Math.min(n,target);wheel.innerHTML=range(target).map((_,i)=>`<i style="--r:${i/target*360}deg" class="${i<q?'on':''}"></i>`).join('');wheel.setAttribute('aria-label',`${ar(q)} من ${ar(target)} حوالين الدايرة`);ctx.area.querySelector('[data-turn-count]').textContent=`اتجمّع ${ar(n)} من ${ar(target)}.`;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(keys.has(i))));}
 buttons.forEach((b,i)=>b.onclick=()=>{keys.has(i)?keys.delete(i):keys.add(i);paint();ctx.note();});ctx.area.querySelector('[data-turn-check]').onclick=()=>total()===target?b8End(ctx,'لفّة كاملة بالظبط.'):ctx.nudge(total()>target?'عدّيت لفّة كاملة. شيل كارت أو بدّله.':'اللفّة لسه ناقصة. جرّب تضيف كارت.');paint();
};
const B31_PAIR=[[[2,1],[2,3],[2,2]],[[4,2],[2,5],[4,4]],[[3,6],[7,4],[6,5]]];
ENGINES['cancel-counter-pairs']=ctx=>{
 const [p,m]=B31_PAIR[ctx.level][ctx.round],signed=n=>n<0?`−${ar(-n)}`:n>0?`+${ar(n)}`:ar(0);let taken=0;
 ctx.show('بعد ما نشيل كل زوج، القيمة اللي تفضل كام؟','واحد موجب مع واحد سالب يبقوا صفر. شيل واحد من كل ناحية كل مرّة.',`<div class="b31-pair" data-cancel-dots></div><div class="batch-controls"><button class="pill soft" data-cancel-take>شيل زوج</button></div>`);
 const b=ctx.area.querySelector('[data-cancel-take]'),out=ctx.area.querySelector('[data-cancel-dots]');function paint(){out.innerHTML=[[p-taken,'+','pos','موجب'],[m-taken,'−','neg','سالب']].map(([n,mark,cls,label])=>`<div><b>${label}: ${ar(n)}</b><div>${range(n).map(()=>`<i class="${cls}" aria-hidden="true">${mark}</i>`).join('')}</div></div>`).join('');b.disabled=taken>=Math.min(p,m);}
 b.onclick=()=>{taken++;paint();ctx.note();};paint();const v=p-m,wrong=[v===0?1:-v,v+2].filter((x,i,a)=>x!==v&&a.indexOf(x)===i);while(wrong.length<2)wrong.push(v-1);
 b24Ans(ctx,[v,...wrong],signed,x=>x===v,'شيل كل زوج من موجب وسالب. بصّ على اللي فضل وعلى علامته.',x=>`اللي فضل ${x===0?'صفر':`${ar(Math.abs(x))} ${x<0?'سالب':'موجب'}`}. `);
};
const B31_MATH=[[[2,'+',3,'×',2,10],[3,'×',2,'+',1,9],[4,'+',2,'×',3,10]],[[6,'−',2,'×',3,12],[8,'−',2,'×',3,2],[2,'×',4,'−',1,6]],[[7,'−',2,'×',3,15],[9,'−',4,'×',2,1],[4,'×',5,'−',2,18]]];
const b31Op=(a,op,b)=>op==='+'?a+b:op==='×'?a*b:a-b;
ENGINES['choose-maths-brackets']=ctx=>{
 const [a,op,b,op2,c,goal]=B31_MATH[ctx.level][ctx.round],str=(k)=>k===0?`(${ar(a)} ${op} ${ar(b)}) ${op2} ${ar(c)}`:`${ar(a)} ${op} (${ar(b)} ${op2} ${ar(c)})`, values=[b31Op(b31Op(a,op,b),op2,c),b31Op(a,op,b31Op(b,op2,c))],choices=shuffled([0,1]);
 ctx.show(`حطّ الأقواس عشان النتيجة تبقى ${ar(goal)}.`, 'احسب اللي جوّه الأقواس الأول، وبعدين كمّل العملية اللي برّه.',`<div class="b31-equations">${choices.map(i=>`<button data-answer data-expr="${i}" dir="ltr">${str(i)}</button>`).join('')}</div>`);
 b14Choices(ctx,choices,i=>values[i]===goal,i=>`هنا النتيجة ${ar(values[i])}. جرّب الأقواس في المكان التاني.`,()=>`بالأقواس دي النتيجة طلعت ${ar(goal)}.`);
};
const B31_DIALOG=[[[['نوح','فين الكورة؟'],['أنس','جنب الباب.']],1],[[['أنس','هارسم شمس.'],['نوح','وأنا هارسم سحابة.']],0],[[['نوح','هجيب الميّه.'],['أنس','هجيب الكوبايات.']],1],[[['الفراشة','أنا شفت وردة.'],['القطة','وأنا شفت عصفور.'],['العصفور','أنا فوق الشجرة.']],1],[[['أنس','نفسي في مانجا.'],['نوح','وأنا نفسي في موزة.'],['الجدّ','عندي الاتنين.']],0],[[['الأرنب','أنا جيت بدري.'],['السلحفاة','أنا جيت بعدها بشوية.'],['القطة','وأنا آخر واحدة.']],1],[[['نوح','هنبدأ الحدوتة.'],['أنس','دقيقة أجيب الدبدوب.'],['نوح','أنا مستنّيك.'],['الجدّ','أنا هاقعد جنبكم.']],2],[[['القطة','سمعت حاجة.'],['العصفور','ده الهوا.'],['الفراشة','الأغصان بتتهزّ.'],['القطة','كده فهمت.']],1],[[['أنس','جبت صندوق صغير.'],['نوح','أنا جبت استيكرز.'],['الجدّ','وأنا جبت الشرايط.'],['أنس','يلا نزيّنه!']],3]];
ENGINES['story-speaker-turns']=ctx=>{
 const [lines,i]=B31_DIALOG[ctx.level*3+ctx.round],opts=[...new Set(lines.map(x=>x[0]))],goal=lines[i][0];
 ctx.show(`مين قال «${lines[i][1]}»؟`,'بصّ على اسم اللي بيتكلم قبل كل جملة، وبعدها اختار اسمه.',`<div class="b31-lines">${lines.map(([who,what])=>`<p><b>${who}:</b> ${what}</p>`).join('')}</div>`);
 b24Ans(ctx,opts,x=>x,x=>x===goal,'اقرأ الجملة اللي فوق جوّه الحوار، وشوف الاسم قبلها.',x=>`${x} قال الجملة دي.`);
};
const B31_COLORS=[[282,[88,60,34]],[152,[88,64,40]],[22,[88,65,40]],[212,[85,70,53,36]],[335,[86,71,55,40]],[175,[81,67,49,33]],[258,[76,65,55,43,35]],[33,[83,71,62,52,43]],[204,[82,70,60,50,42]]];
ENGINES['order-color-tones']=ctx=>{
 const [h,l]=B31_COLORS[ctx.level*3+ctx.round],a=shuffled(l),done=[];
 ctx.show('اختار الدرجات بالترتيب، من الأفتح للأغمق.','الأفتح أقرب للأبيض. قارن كل الدرجات اللي لسه موجودة، وبعدها دوس على الأفتح بينهم.',`<div class="b31-shades">${a.map((n,i)=>`<button data-shade="${n}" style="--c:hsl(${h} 57% ${n}%)" aria-label="عينة ${ar(i+1)}، درجة إضاءة ${ar(n)}"></button>`).join('')}</div><p class="sub">الترتيب لحد دلوقتي</p><div class="b31-shades picked" data-shade-sorted dir="ltr" role="status"></div>`);
 const keys=b8All(ctx,'[data-shade]'),out=ctx.area.querySelector('[data-shade-sorted]');keys.forEach((b,i)=>b.onclick=()=>{if(a[i]!==l[done.length])return ctx.nudge('لسّه فيه درجة أفتح. قارن بالدرجات اللي لسه متاحة.');done.push(a[i]);b.disabled=true;out.innerHTML=done.map(n=>`<i style="--c:hsl(${h} 57% ${n}%)" aria-label="درجة إضاءة ${ar(n)}"></i>`).join('');if(done.length===l.length)b8End(ctx,'كل الدرجات مترتّبة من الأفتح للأغمق.');else ctx.note();});
};


;

'use strict';
GAMES.push(
 {id:'restore-before-change',title:'يرجع زيّ الأول؟',icon:'🔎',category:'think',tone:1,desc:'ميّز التغييرات اللي نقدر نرجّعها من اللي بتفضل زي ما هي'},
 {id:'exact-size-trays',title:'طبقين من غير فراغ',icon:'📦',category:'think',tone:3,desc:'وزّع شرائط بأطوال مختلفة عشان تملأ طبقين من غير فراغ'},
 {id:'two-ticket-overlap',title:'اتحسب مرتين؟',icon:'🔢',category:'count',tone:5,desc:'احسب عدد الأطفال المختلفين اللي معاهم تذكرة واحدة على الأقل، من غير ما تعدّ نفس الطفل مرتين'},
 {id:'toy-panel-positions',title:'ظبّط لوحة الدبدوب',icon:'🎨',category:'look',tone:0,desc:'بدّل الرموز في كل مكان واقرأ عدد الأماكن المطابقة من غير ما تشوف النموذج'},
 {id:'weighted-fair-score',title:'كل شارة بنقط غير',icon:'⭐',category:'count',tone:4,desc:'الشارات مش بنفس القيمة. احسب النقط عشان تعرف مين مجموعه أكبر'},
 {id:'pronoun-follows-noun',title:'الكلمة الصغيرة تقصد مين؟',icon:'📚',category:'look',tone:2,desc:'ارجع في الجملة عشان تعرف كلمة هو أو هي أو هما بتتكلم عن مين'}
);
const B32_UNDO=[
 ['مكعّب تلج ساح وبقى ميّه.','آه','لو الميّه جمدت تاني ترجع تلج. مش شرط بنفس شكل المكعّب.'],['بيضة نيّة استوت.','لأ','تبريد البيضة المستويّة مش بيرجّعها نيّة.'],['علبة كانت مقفولة واتفتحت من غير ما تتقطّع.','آه','ممكن تتقفل تاني بنفس الغطا.'],
 ['ورقة اتقصّت نصّين. ينفع تبقى ورقة واحدة سليمة زي الأول ومن غير أثر؟','لأ','اللَزق يجمع الجزئين، بس قصّة الورقة هتفضل موجودة.'],['نفّاخة اتملّت هوا من غير ربطها ولا فرقعتها.','آه','ممكن نفضّي الهوا منها تاني.'],['ثمرة اتعصرت وبقت عصير.','لأ','العصير مش بيرجع ثمرة كاملة بنفس القشرة والشكل.'],
 ['الشمع ساح وبقى سايل. نقدر نرجّعه صلب؟','آه','لما الشمع السايل يبرد ممكن يرجع صلب، حتى لو شكله اتغيّر.'],['العجين بقى عيش في الفرن. ينفع يرجع عجين نيّ؟','لأ','تبريد العيش مش بيرجّعه عجين.'],['قطعة قماش سليمة اتنيت. ينفع ترجع مفرودة؟','آه','نقدر نفردها تاني من غير ما نقطعها.']];
ENGINES['restore-before-change']=ctx=>{const [what,goal,why]=B32_UNDO[ctx.level*3+ctx.round];ctx.show('التغيير ده ممكن نرجّعه؟','فكّر في الحالة اللي بدأ بيها. المطلوب يرجع زي الأول بالمواصفات اللي في الكارت.',`<div class="b32-scene"><span aria-hidden="true">↶</span><b>${what}</b></div>`);b24Ans(ctx,['آه','لأ'],x=>x,x=>x===goal,`فكّر تاني. ${why}`,()=>why);};
const B32_TRAYS=[[3,4,[1,2,4]],[4,5,[1,3,2,3]],[5,6,[1,4,2,4]],[7,8,[3,3,4,5]],[8,9,[2,2,5,4,4]],[8,10,[3,3,2,5,5]],[10,12,[2,3,4,5,8]],[11,12,[2,3,3,4,5,6]],[12,13,[2,3,4,4,5,7]]];
ENGINES['exact-size-trays']=ctx=>{
 const [x,y,a]=B32_TRAYS[ctx.level*3+ctx.round],p=a.map(()=>-1);let side=0;const total=i=>a.reduce((s,n,j)=>s+(p[j]===i?n:0),0);
 ctx.show('املأ الطبقين بالظبط، من غير ما أي شريط يفضل برّه.','اختار طبق الأول، وبعدها دوس على الشرائط اللي هتحطّها فيه. دوس على الشريط تاني عشان ترجّعه.',`<div class="b32-trays">${[x,y].map((n,i)=>`<button data-tray="${i}"></button>`).join('')}</div><div class="b32-chips">${a.map((n,j)=>`<button data-strip="${j}">${ar(n)}</button>`).join('')}</div><div class="batch-controls"><button class="pill" data-tray-check>راجع الطبقين</button></div>`);
 const trays=b8All(ctx,'[data-tray]'),strips=b8All(ctx,'[data-strip]');function paint(){trays.forEach((b,i)=>{const n=[x,y][i],t=total(i);b.setAttribute('aria-pressed',String(i===side));b.innerHTML=`<strong>${i===0?'أ':'ب'}</strong><span>${ar(t)} من ${ar(n)}</span><i style="--w:${Math.min(100,100*t/n)}%"></i>`;});strips.forEach((b,j)=>{b.dataset.placed=p[j];b.setAttribute('aria-label',`شريط طوله ${ar(a[j])}، ${p[j]<0?'برّه':p[j]===0?'في الطبق أ':'في الطبق ب'}`);b.innerHTML=`${ar(a[j])}${p[j]<0?'':`<small>${p[j]===0?'أ':'ب'}</small>`}`;});}
 trays.forEach((b,i)=>b.onclick=()=>{side=i;paint();ctx.note();});strips.forEach((b,i)=>b.onclick=()=>{p[i]=p[i]===side?-1:side;paint();ctx.note();});ctx.area.querySelector('[data-tray-check]').onclick=()=>total(0)===x&&total(1)===y&&p.every(i=>i>=0)?b8End(ctx,'كل الشرائط جوّه والطبقين مليانين بالظبط.'):ctx.nudge('بُصّ على طول الشرائط في كل طبق مقارنةً بالمساحة المطلوبة.');paint();
};
const B32_OVERLAP=[[2,2,1],[3,2,1],[3,3,2],[5,4,2],[5,5,3],[7,4,3],[8,6,4],[9,8,5],[8,8,6]];
ENGINES['two-ticket-overlap']=ctx=>{
 const [r,b,o]=B32_OVERLAP[ctx.level*3+ctx.round],goal=r+b-o,children=[...range(r-o).map(()=>1),...range(o).map(()=>3),...range(b-o).map(()=>2)];
 ctx.show('كام طفل معاه تذكرة واحدة على الأقل؟','كل مربع طفل واحد. اللي معاه التذكرتين بيتحسب مرّة واحدة بس.',`<div class="b32-rules"><span><b>●</b> حفلة: ${ar(r)}</span><span><b>▲</b> رسمة: ${ar(b)}</span><span><b>● ▲</b> الاتنين: ${ar(o)}</span></div><div class="b33-tickets">${children.map(k=>`<span aria-label="طفل معاه ${k===3?'التذكرتين':k===1?'تذكرة الحفلة':'تذكرة الرسمة'}">${k&1?'<i>●</i>':''}${k&2?'<i>▲</i>':''}</span>`).join('')}</div>`);
 b24Ans(ctx,[goal,r+b,goal-1],ar,n=>n===goal,'عدّ المربعات، مش الرموز اللي جواها.',()=>`عدد الأطفال ${ar(goal)}. اللي معاه التذكرتين اتحسب مرّة واحدة.`);
};
const B32_PANELS=[[0,1],[1,0],[1,1],[1,0,2],[2,1,0],[2,2,1],[1,2,0,2],[0,1,2,0],[2,0,1,1]];
const B32_PICS=['●','▲','■'],B32_NAMES=['دايرة','مثلث','مربع'];
ENGINES['toy-panel-positions']=ctx=>{
 const g=B32_PANELS[ctx.level*3+ctx.round],a=g.map(()=>0),m=ctx.level===0?2:3;
 ctx.show('خلّي لوحة الدبدوب تطابق النموذج المستخبّي.','كل دوسة بتغيّر شكل مكان واحد. العدد تحت بيقول كام مكان عليه الشكل المطلوب، مش بيقول أنهي مكان. جرّب مكان واحد كل مرّة.',`<div class="b32-panel" dir="ltr">${a.map((_,i)=>`<button data-panel-pos="${i}"></button>`).join('')}</div><p class="b32-order" data-panel-count role="status"></p><div class="batch-controls"><button class="pill" data-panel-check>ثبّت اللوحة</button></div>`);
 const keys=b8All(ctx,'[data-panel-pos]'),matched=()=>a.filter((v,i)=>v===g[i]).length;function paint(){keys.forEach((b,i)=>{b.textContent=B32_PICS[a[i]];b.dataset.mark=a[i];b.setAttribute('aria-label',`المكان ${ar(i+1)}، ${B32_NAMES[a[i]]}`);});ctx.area.querySelector('[data-panel-count]').textContent=`${ar(matched())} من ${ar(a.length)} في المكان الصح.`;}
 keys.forEach((b,i)=>b.onclick=()=>{a[i]=(a[i]+1)%m;paint();ctx.note();});ctx.area.querySelector('[data-panel-check]').onclick=()=>matched()===a.length?b8End(ctx,'كل الأماكن مطابقة للنموذج!'):ctx.nudge('غيّر شكلًا في مكان واحد وشوف العدد هيزيد ولا هيقل.');paint();
};
const B32_SCORES=[[[1,2],[[3,0],[1,2]]],[[1,3],[[5,0],[1,2]]],[[1,2],[[4,0],[0,2]]],[[2,3,5],[[2,1,0],[1,1,1],[0,3,0]]],[[1,4,6],[[5,1,0],[2,0,1],[0,1,1]]],[[2,3,4],[[2,0,1],[0,2,0],[1,1,1]]],[[2,5,7],[[5,2,0],[0,0,3],[1,2,1],[0,1,2]]],[[3,5,8],[[0,3,1],[4,1,0],[2,2,1],[0,0,3]]],[[3,6,7],[[0,1,3],[1,4,0],[2,3,0],[5,2,0]]]];
const B32_TEAM=['الأرنب','القطة','البطّة','السلحفاة'];
ENGINES['weighted-fair-score']=ctx=>{
 const [w,entries]=B32_SCORES[ctx.level*3+ctx.round],a=entries.map((row,i)=>[B32_TEAM[i],row.reduce((s,x,j)=>s+x*w[j],0)]),best=Math.max(...a.map(x=>x[1])),top=a.filter(x=>x[1]===best),g=top.length>1?'تعادل':top[0][0];
 const icons=['●','▲','■'],legend=icons.slice(0,w.length).map((v,j)=>`<span><b>${v}</b> ${ar(w[j])} نقطة</span>`).join(''),table=entries.map((r,i)=>`<tr><th scope="row">${B32_TEAM[i]}</th>${r.map((n,j)=>`<td aria-label="${B32_NAMES[j]}: ${ar(n)}">${ar(n)}</td>`).join('')}</tr>`).join('');
 ctx.show('مين مجموعه أكبر؟ ولو أعلى مجموع متساوي اختار «تعادل».','اضرب عدد الشارات من كل نوع في قيمته واجمع النقط.',`<div class="b32-rules">${legend}</div><table class="b32-table"><thead><tr><th scope="col">اللاعب</th>${icons.slice(0,w.length).map((v,j)=>`<th scope="col" aria-label="${B32_NAMES[j]}">${v}</th>`).join('')}</tr></thead><tbody>${table}</tbody></table>`);
 b24Ans(ctx,[...a.map(x=>x[0]),'تعادل'],x=>x,x=>x===g,'العدد لوحده مش كفاية. كل شارة ليها قيمة مختلفة.',()=>top.length>1?`في تعادل على ${ar(best)} نقطة.`:`${g} مجموع نقطه ${ar(best)}، وهو أكبر مجموع.`);
};
const B32_WORDS=[['أنس وقف جنب الشباك. هو شاف الشجرة.','هو',['أنس','الشجرة'],0],['نوح استنّى القطة. هي خرجت من تحت الكرسي.','هي',['نوح','القطة'],1],['أرنبين طلعوا من الصندوق. هما جريوا على العشب.','هما',['أرنبين','الصندوق'],0],['السلحفاة شافت عصفور فوق السور. هو رفرف بجناحاته.','هو',['السلحفاة','السور','عصفور'],2],['الولد جاب الكوباية وطبق. هي كانت مليانة ميّه.','هي',['الكوباية','الولد','طبق'],0],['نوح وأنس اختاروا دبدوبًا وقطرًا. هما لعبوا سوا.','هما',['الدبدوب والقطر','نوح وأنس','القطر لوحده'],1],['الجد والعم دخلوا المطبخ. الجد شال الإبريق. هو صبّ الميّه في الكوبايات.','هو',['الجد','العم','الإبريق'],0],['القطة والفراشة شافوا زهرة. الفراشة قربت من الزهرة. هي رفرفت بجناحاتها.','هي',['الزهرة','القطة','الفراشة'],2],['العصفورين والبطّتين نزلوا عند البحيرة. العصفورين طاروا فوق الشجرة. هما رجعوا للعش.','هما',['العصفورين','البطّتين','الشجرة والبحيرة'],0]];
ENGINES['pronoun-follows-noun']=ctx=>{const [text,token,a,i]=B32_WORDS[ctx.level*3+ctx.round],pattern=` ${token} `;ctx.show(`كلمة «${token}» هنا بتتكلم عن مين؟`,'اقرأ اللي حصل قبلها وشوف مين ينفع يعمل الحاجة اللي بعدها.',`<div class="b32-scene"><b>${text.replace(pattern,` <mark>${token}</mark> `)}</b></div>`);b24Ans(ctx,a,x=>x,x=>x===a[i],'بُصّ على الفعل اللي بعد الكلمة الملوّنة.',x=>`هنا المقصود «${x}».`);};


;

'use strict';
GAMES.push(
 {id:'young-animal-pairs',title:'الصُّغَيَّر بتاع مين؟',icon:'🐢',category:'look',tone:1,desc:'وصل بين اسم الحيوان الصغير والحيوان الكبير من نفس النوع'},
 {id:'triangle-side-families',title:'المثلث فيه أضلاع قدّ بعض؟',icon:'🔷',category:'look',tone:4,desc:'قارن أطوال أضلاع المثلث: التلاتة شبه بعض، ضلعين بس، أو كل واحد مختلف'},
 {id:'story-time-minus-pauses',title:'وقت اللعب من غير الاستراحة',icon:'⏰',category:'count',tone:0,desc:'احسب وقت اللعب من الشريط وسيب أوقات الاستراحة برّه الحساب'},
 {id:'swap-one-letter-ladder',title:'غيّر حرف واحد',icon:'📚',category:'look',tone:5,desc:'اختار الكلمة الناقصة في السلسلة. كل خطوة بتغيّر حرفًا واحدًا في مكانه'},
 {id:'report-what-survey-says',title:'الجدول بيقول إيه فعلًا؟',icon:'🔎',category:'think',tone:2,desc:'اختار الجملة اللي الدليل يثبتها من غير ما نستنتج حاجة عن ناس ما سألناهمش'},
 {id:'one-touch-fill-region',title:'نقطة لون تملأ البقعة',icon:'🎨',category:'think',tone:3,desc:'حدّد البقعة اللي هيملاها اللون من نقطة البداية قبل ما تجرّبه'}
);
const B33_YOUNG=[['كتكوت','🐥','فرخة','🐔'],['بَطوط','🐤','بطّة','🦆'],['قِطّة صغيرة','🐱','قطّة كبيرة','🐈'],['مُهر','🐴','حصان','🐎'],['جَرْو','🐶','كلب','🐕'],['حَمَل','🐑','خروف','🐏'],['عِجل','🐄','بقرة','🐄'],['شِبل','🦁','أسد','🦁'],['جَدي','🐐','ماعز','🐐']];
ENGINES['young-animal-pairs']=ctx=>{const i=ctx.level*3+ctx.round,[small,mark,big]=B33_YOUNG[i],choices=[0,1,2].map(j=>B33_YOUNG[ctx.level*3+j][2]);ctx.show(`مين الحيوان الكبير لو الصغيّر اسمه «${small}»؟`,'اسم الصغيّر ساعات بيختلف عن اسم الحيوان لما يكبر.',`<div class="b33-animal"><span ${ctx.level?'aria-hidden="true"':'role="img" aria-label="صورة من نفس النوع"'}>${ctx.level?'؟':pic(mark)}</span><b>${small}</b></div>`);b24Ans(ctx,choices,x=>x,x=>x===big,'جرّب تفتكر اسم صغار كل حيوان.',()=>`«${small}» من نفس نوع «${big}».`);};
const B33_SIDES=[[3,3,3],[3,3,4],[3,4,5],[5,6,5],[4,5,6],[6,6,6],[7,8,8],[6,7,9],[9,9,9]];
const B33_CLASSES=['كل الأضلاع مختلفة','ضلعين قدّ بعض بس','التلاتة قدّ بعض'];
ENGINES['triangle-side-families']=ctx=>{const [a,b,c]=B33_SIDES[ctx.level*3+ctx.round],vals=[a,b,c],g=3-new Set(vals).size,T=8,u=c*T/2,v=(a*a+c*c-b*b)/(2*c)*T,h=Math.sqrt((a*T)**2-v**2),x=126-u,y=137,pts=[[x,y],[x+v,y-h],[x+2*u,y]],spread=[[-10,-5],[10,-5],[0,17]];
 ctx.show('المثلث ده أضلاعه عاملة إزّاي؟','قارن الأرقام المكتوبة على كل ضلع. ممكن تلفّ الرسمة في خيالك، الطول مش هيتغيّر.',`<div class="b33-triangle"><svg viewBox="0 42 252 126" role="img" aria-label="أطوال الأضلاع: ${vals.map(ar).join('، ')}"><polygon points="${pts.map(p=>p.join(',')).join(' ')}"/>${vals.map((n,j)=>{const [a,b]=pts[j],[c,d]=pts[(j+1)%3];return `<text x="${(a+c)/2+spread[j][0]}" y="${(b+d)/2+spread[j][1]}">${ar(n)}</text>`;}).join('')}</svg></div>`);b24Ans(ctx,B33_CLASSES,x=>x,x=>x===B33_CLASSES[g],'بُصّ على الأطوال المكتوبة: في كام ضلع طولهم متساوي؟',x=>`${x}.`);
};
const B33_BREAKS=[[2,1,3],[3,2,2],[5,1,3],[5,2,4,1,3],[4,3,5,2,5],[6,1,7,2,5],[12,4,7,2,8,3,6],[8,5,9,3,10,4,7],[15,7,8,4,5,3,6]];
ENGINES['story-time-minus-pauses']=ctx=>{const a=B33_BREAKS[ctx.level*3+ctx.round],play=a.reduce((s,n,i)=>s+(i%2===0?n:0),0),all=a.reduce((s,n)=>s+n,0),stop=all-play;
 ctx.show('لعبوا كام دقيقة من غير ما نحسب الاستراحات؟','ابدأ من أوّل كارت. اجمع مدّة كروت اللعب بس وسيب كروت الراحة.',`<div class="b33-time">${a.map((n,i)=>`<span class="${i%2?'pause':'play'}"><b>${i%2?'راحة':'لعب'}</b>${ar(n)} د</span>`).join('')}</div>`);b24Ans(ctx,[play,all,stop],x=>`${ar(x)} د`,n=>n===play,'اِجمع الكروت اللي مكتوب عليها لعب بس.',()=>`وقت اللعب من غير الاستراحات ${ar(play)} دقيقة.`);
};
const B33_LADDER=[['باب','ناب','نار',['دار','بيت']],['دار','نار','نور',['سور','نمر']],['فول','قول','قيل',['سور','ليل']],['قال','مال','ملل',['حال','ملح']],['حبل','جبل','جمل',['حجل','جسر']],['شال','طال','طاب',['شام','طيب']],['جمل','حمل','حبل',['عسل','علم']],['دار','دور','سور',['صار','سرج']],['فيل','فول','قول',['جيل','حول']]];
ENGINES['swap-one-letter-ladder']=ctx=>{const [a,b,z,other]=B33_LADDER[ctx.level*3+ctx.round];ctx.show('اختار الكلمة اللي تكمل السلسلة.','بين الكلمة الأولى وكلمة النصّ حرف واحد بيتغير. وبين كلمة النصّ والأخيرة حرف واحد كمان.',`<div class="b33-wordline"><b>${a}</b><i>←</i><b>؟</b><i>←</i><b>${z}</b></div>`);b24Ans(ctx,[b,...other],x=>x,x=>x===b,'قارن كل حرف باللي في نفس مكانه. لازم تغيير واحد بس على كل ناحية.',()=>`السلسلة: ${a}، ${b}، ${z}.`);};
const B33_SURVEYS=[['حيوانات','قطط','أرانب',4,2],['ألوان','بنفسجي','برتقاني',2,4],['لعب','مكعبات','صلصال',3,3],['حواديت','مغامرات','قبل النوم',6,4],['فاكهة','مانجا','موز',3,7],['رسم','رسم بحري','رسم فضائي',5,5],['أشكال','نجوم','دواير',8,5],['أصوات','مطر','موج',6,10],['رحلات','حديقة','متحف',9,9]];
ENGINES['report-what-survey-says']=ctx=>{const [s,a,b,x,y]=B33_SURVEYS[ctx.level*3+ctx.round],g=x>y?`${a} أكتر هنا`:x<y?`${b} أكتر هنا`:'تعادل هنا',choices=[g,x===y?`${a} أكتر هنا`:'تعادل هنا',`كل الأطفال برّه المجموعة اختاروا ${x>=y?a:b}`];ctx.show('أنهي جملة الأرقام تثبتها؟',`ده سؤال قصير عن «${s}» لمجموعة واحدة. نعرف إجابات المجموعة دي بس.`, `<div class="b32-trays b33-counts"><span><b>${a}</b>${ar(x)}</span><span><b>${b}</b>${ar(y)}</span></div>`);b24Ans(ctx,choices,z=>z,z=>z===g,'قارن الرقمين. الجدول مش فيه أي إجابات من برّه المجموعة.',()=>g);};
const B33_FILL=[['AA','AB'],['AB','BB'],['BA','AB'],['AAB','BAB','BBA'],['ABB','AAB','BBA'],['ABA','AAB','BBB'],['AAAB','BBAB','AABB','ABAA'],['ABAB','ABBA','AABB','BBAA'],['ABBA','AABA','BABB','BAAA']];
const B33_TARGET=[0,1,3,1,3,4,2,10,13];
function b33Patch(rows,seed){const n=rows.length,a=rows.join(''),done=new Set([seed]),q=[seed];while(q.length){const i=q.pop(),x=i%n,y=Math.floor(i/n);for(const j of [x>0?i-1:-1,x<n-1?i+1:-1,y>0?i-n:-1,y<n-1?i+n:-1])if(j>=0&&a[j]===a[seed]&&!done.has(j)){done.add(j);q.push(j);}}return [...done].sort((a,b)=>a-b);}
ENGINES['one-touch-fill-region']=ctx=>{const k=ctx.level*3+ctx.round,rows=B33_FILL[k],a=rows.join(''),seed=B33_TARGET[k],region=b33Patch(rows,seed),picked=new Set();ctx.show('لو اللون بدأ من الخانة اللي عليها دايرة، أنهي خانات هتتلوّن؟','علّم على الخانات اللي اللون يقدر يوصل لها من الدايرة. يعدّي بين خانات من نفس اللون من الجنب، مش من الركن.',`<div class="b33-fill" style="--n:${rows.length}" dir="ltr">${[...a].map((v,i)=>`<button data-fill-cell="${i}" data-color="${v}" aria-pressed="false" aria-label="خانة ${ar(i+1)}، ${v==='A'?'بنفسجي':'أخضر'}${i===seed?'، نقطة البداية':''}">${i===seed?'◉':''}</button>`).join('')}</div><div class="batch-controls"><button class="pill" data-fill-check>جرّب اللون</button></div>`);const keys=b8All(ctx,'[data-fill-cell]');keys.forEach((b,i)=>b.onclick=()=>{picked.has(i)?picked.delete(i):picked.add(i);b.setAttribute('aria-pressed',String(picked.has(i)));b.textContent=(i===seed?'◉ ':'')+(picked.has(i)?'✓':'');ctx.note();});ctx.area.querySelector('[data-fill-check]').onclick=()=>{if(region.length!==picked.size||region.some(i=>!picked.has(i)))return ctx.nudge('ابدأ من الدايرة نفسها ووصل منها للمربعات اللي جنبها من نفس اللون.');keys.forEach((x,j)=>{x.disabled=true;if(picked.has(j))x.dataset.color='new';});b8End(ctx,`اللون وصل لـ ${ar(picked.size)} من الخانات المتوصّلة.`);};};


;

'use strict';
const COLORING = [
 {id:'kite',title:'طيّارة في الهوا',icon:'🪁',art:`<path data-label="جناح الطيّارة اليمين" d="M150 37 241 113l-91 101Z"/><path data-label="جناح الطيّارة الشمال" d="M150 37 59 113l91 101Z"/><path data-label="الشمس" d="M250 35a25 25 0 1 0 0 50 25 25 0 0 0 0-50Z"/><path data-label="السحابة" d="M17 183q5-17 21-14 4-11 14-11 14 0 17 13 22-1 24 12 1 15-21 16H39q-25 0-22-16Z"/><path class="ink" d="M150 214q31 9 27 36t28 33"/><path data-label="الفيونكة" d="m163 244 37-15-13 33Z"/>`},
 {id:'rocket',title:'رحلة للفضا',icon:'🚀',art:`<path data-label="جسم الصاروخ" d="M152 15c42 38 56 98 35 170h-69C97 113 111 53 152 15Z"/><circle data-label="الشبّاك" cx="152" cy="98" r="29"/><path data-label="الجناح الشمال" d="M113 132q-44 15-49 68l55-20Z"/><path data-label="الجناح اليمين" d="M191 132q44 15 49 68l-55-20Z"/><path data-label="الشعلة" d="M125 185h55q13 42-28 93-41-51-27-93Z"/><path data-label="النجمة" d="m47 58 8 16 17 3-12 12 3 17-16-8-15 8 3-17-12-12 17-3Z"/><path data-label="القمر" d="M242 37c-40 19-37 62 4 72 15 3 30-4 38-14-33 5-50-25-42-58Z"/>`},
 {id:'flower',title:'وردة في الجنينة',icon:'🌻',art:`<path class="ink" d="M152 137v117h-6"/><path data-label="الورقة اليمين" d="M154 217q40-56 92-34-24 44-92 34Z"/><path data-label="الورقة الشمال" d="M147 232q-32-57-85-49 12 48 85 49Z"/><path data-label="بتلات الوردة" d="M150 50q18-42 42-24 16 12 7 36 32-14 43 11 11 25-24 40 31 18 17 40-15 24-45 3 3 38-24 40-23 2-27-28-20 30-45 11-17-15-1-40-35 9-39-20-3-24 33-28-31-17-21-38 13-28 48-3-5-32 23-31 19 0 23 31Z"/><circle data-label="قلب الوردة" cx="147" cy="108" r="31"/><path data-label="الأرض" d="M27 249q127-22 246 0v27H27Z"/>`},
 {id:'snail-art',title:'بيت الحلزون',icon:'🐌',art:`<path data-label="جسم الحلزون" d="M55 196q17-31 53-31h90q-2-57 39-61 31-3 37 34 10 70-62 79H40q0-12 15-21Z"/><circle data-label="صدفة الحلزون" cx="127" cy="117" r="65"/><path class="ink" d="M127 116q7-16 20-8 20 13 4 35-23 32-53 8-34-27-16-60 21-39 59-30M227 111l-9-35m27 29 14-36M246 144q8 6 14-3"/><circle data-label="عين الحلزون" cx="236" cy="130" r="6"/><path data-label="ورقة الشجر" d="M33 246q49-32 94-9 12 7 21 24-65 21-115-15Z"/>`}
];
const LETTERS = [
 {id:'alef',letter:'أ',name:'ألف', examples:[['🐰','أرنب'],['🍍','أناناس']], tone:1},
 {id:'baa',letter:'ب',name:'باء', examples:[['🦆','بطّة'],['🎈','بالونة']], tone:2},
 {id:'taa',letter:'ت',name:'تاء', examples:[['🍎','تفّاحة'],['🐊','تمساح']], tone:4},
 {id:'thaa',letter:'ث',name:'ثاء', examples:[['🦊','ثعلب'],['🐍','ثعبان']], tone:3},
 {id:'jeem',letter:'ج',name:'جيم', examples:[['🐪','جمل'],['🥕','جزرة']], tone:5},
 {id:'haa',letter:'ح',name:'حاء', examples:[['🐋','حوت'],['🐌','حلزون']], tone:0}
];
const PALETTE=[['بنفسجي','#ad79e7'],['برتقالي','#ffa065'],['أصفر','#ffdd61'],['وردي','#f88fc5'],['أخضر','#5bd694'],['أزرق','#64c8f7']];
function paintArt(activity,preview=false){
 const art=preview?activity.art.replaceAll('data-label=','data-region-label='):activity.art;
 return `<svg class="color-art${preview?' is-cover':''}" viewBox="0 0 300 300" ${preview?'aria-hidden="true"':'role="group" aria-label="الرسمة"'}>${art}</svg>`;
}
function coloring(){
 setMain(`<div class="page-head"><span class="badge">${pic('🎨')} العب بالألوان</span><h1>التلوين</h1><p class="sub">اختار رسمة، ولوّن كل جزء باللون اللي تحبه.</p></div><div class="activity-grid"><button class="activity-card draw-link tones-3" data-to="drawing">${pic('🖍️')}<strong>ارسم اللي في بالك</strong></button>${COLORING.map((a,i)=>`<button class="activity-card tones-${i}" data-to="paint/${a.id}">${paintArt(a,true)}<strong>${a.title}</strong></button>`).join('')}</div>`);
}
function showPaint(activity){
 setMain(`<article class="game-wrap">${back('coloring','التلوين')}<div class="game-heading"><span class="sign tones-1" aria-hidden="true">${pic(activity.icon)}</span><h1>${activity.title}</h1></div><div class="board paint-board"><p class="sub">اختار لون، وبعدين اضغط على الجزء اللي عايز تلوّنه.</p>${paintArt(activity)}<div class="palette" aria-label="الألوان">${PALETTE.map(([label,value],i)=>`<button aria-label="${label}" aria-pressed="${i===0}" data-color="${i}" style="--swatch:${value}"></button>`).join('')}</div><div class="paint-tools"><button class="pill soft" data-undo disabled>ارجع خطوة</button><button class="pill soft" data-clear disabled>امسح الألوان</button></div><p class="small-note" role="status" id="paint-note"></p></div></article>`);
 const paint=root.querySelector('.color-art'); const paths=[...paint.querySelectorAll('[data-label]')];const swatches=[...root.querySelectorAll('[data-color]')];const undo=root.querySelector('[data-undo]');const clear=root.querySelector('[data-clear]');const status=root.querySelector('#paint-note');
 const k='paint/'+activity.id,saved=activityRead(k),prior=[];let selected=0;
 const legal=/^(#[0-9a-f]{3,8}|rgb\(\d{1,3}, \d{1,3}, \d{1,3}\))$/i;if(Array.isArray(saved.fills))paths.forEach((x,i)=>{const tint=saved.fills[i];if(typeof tint==='string'&&legal.test(tint))x.style.fill=tint;});
 function update(){undo.disabled=prior.length===0;clear.disabled=!paths.some(p=>p.style.fill);activityWrite(k,{fills:paths.map(x=>x.style.fill)});}update();
 swatches.forEach((b,i)=>b.onclick=()=>{selected=i;swatches.forEach((x,j)=>x.setAttribute('aria-pressed',String(j===i)));status.textContent=`اللون اللي اخترته: ${PALETTE[i][0]}`;});
 paths.forEach(part=>{
  part.setAttribute('role','button');part.setAttribute('tabindex','0');part.setAttribute('aria-label',part.dataset.label);
  function apply(){const value=PALETTE[selected][1];const previous=part.style.fill;part.style.fill=value;if(part.style.fill===previous)return;prior.push([part,previous]);status.textContent=`لوّنت ${part.dataset.label}.`;update();}
  part.addEventListener('click',apply);part.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();apply();}});
 });
 undo.onclick=()=>{if(prior.length){const [p,value]=prior.pop();p.style.fill=value;status.textContent='رجّعنا آخر خطوة.';update();}};
 clear.onclick=()=>{paths.forEach(p=>p.style.fill='');prior.length=0;status.textContent='الرسمة فاضية تاني.';update();};
}
function letters(){
 setMain(`<div class="page-head"><span class="badge">${pic('📚')} نتعلّم سوا</span><h1>الحروف</h1><p class="sub">اختار حرف وشوف كلمتين بيبتدوا بيه.</p></div><div class="activity-grid letter-grid">${LETTERS.map(x=>`<button class="activity-card tones-${x.tone}" data-to="letter/${x.id}"><span class="big-letter">${x.letter}</span><strong>${x.name}</strong></button>`).join('')}</div>`);
}
function showLetter(l){
 const i=LETTERS.indexOf(l);const neighbor=LETTERS[i+1];
 setMain(`<article class="game-wrap">${back('letters','الحروف')}<section class="board letter-board tones-${l.tone}"><span class="big-letter" aria-hidden="true">${l.letter}</span><h1>حرف ${l.name}</h1><p class="sub">اضغط على الصورة عشان تظهر الكلمة.</p><div class="letter-pictures">${l.examples.map(([icon,word],i)=>`<button aria-label="اظهر الكلمة: ${word}" aria-expanded="false" data-word="${i}">${exampleArt(icon,word)}<strong hidden><b>${word.slice(0,1)}</b>${word.slice(1)}</strong></button>`).join('')}</div><div>${neighbor?btn('الحرف اللي بعده',`letter/${neighbor.id}`):btn('كل الحروف','letters')}</div></section></article>`);
 root.querySelectorAll('[data-word]').forEach(button=>button.onclick=()=>{const state=button.getAttribute('aria-expanded')!=='true';button.querySelector('strong').hidden=!state;button.setAttribute('aria-expanded',String(state));});
}


;

'use strict';
for(const [id,letter,name,a,b] of [
 ['khaa','خ','خاء',['🐑','خروف'],['🥒','خيار']],
 ['dal','د','دال',['🐻','دُبّ'],['🚲','درّاجة']],
 ['dhal','ذ','ذال',['🌽','ذُرة'],['🪙','ذهب']],
 ['raa','ر','راء',['🪶','ريشة'],['🦵','رِجل']],
 ['zay','ز','زاي',['🌸','زهرة'],['🦒','زرافة']],
 ['seen','س','سين',['🐟','سمكة'],['🚢','سفينة']],
 ['sheen','ش','شين',['☀️','شمس'],['🌳','شجرة']],
 ['sad','ص','صاد',['🚀','صاروخ'],['📦','صندوق']],
 ['dad','ض','ضاد',['🐸','ضفدع'],['🦷','ضرس']],
 ['tah','ط','طاء',['✈️','طيّارة'],['🥁','طبلة']],
 ['zah','ظ','ظاء',['✉️','ظرف'],[null,'ظلّ']],
 ['ain','ع','عين',['👁️','عين'],['🍇','عنب']],
 ['ghain','غ','غين',['☁️','غيمة'],['🦍','غوريلا']],
 ['faa','ف','فاء',['🦋','فراشة'],['🐘','فيل']],
 ['qaf','ق','قاف',['🌙','قمر'],['🚂','قطار']],
 ['kaf','ك','كاف',['🐶','كلب'],['📘','كتاب']],
 ['lam','ل','لام',['🍋','ليمون'],['🧸','لعبة']],
 ['meem','م','ميم',['🔑','مفتاح'],['🍌','موز']],
 ['noon','ن','نون',['🐝','نحلة'],['⭐','نجمة']],
 ['heh','ه','هاء',['🎁','هديّة'],['🌙','هلال']],
 ['waw','و','واو',['🌹','وردة'],['🙂','وجه']],
 ['yaa','ي','ياء',['✋','يد'],[null,'يقطين']]
])LETTERS.push({id,letter,name,examples:[a,b],tone:(LETTERS.length+1)%6});
function exampleArt(icon,word){
 if(icon)return pic(icon);
 const a=word==='ظلّ'?`<rect width="64" height="64" rx="12" fill="#ffeebe"/><ellipse cx="28" cy="51" rx="22" ry="7" fill="#897895"/><circle cx="37" cy="31" r="13" fill="#9fcdec" stroke="#54758e" stroke-width="2"/><circle cx="53" cy="12" r="6" fill="#ffca54"/>`:`<path d="M30 21q-4-13 5-16" fill="none" stroke="#4f985e" stroke-width="5" stroke-linecap="round"/><ellipse cx="20" cy="38" rx="14" ry="17" fill="#f7a554" stroke="#b77c45" stroke-width="2"/><ellipse cx="44" cy="38" rx="14" ry="17" fill="#f7a554" stroke="#b77c45" stroke-width="2"/><ellipse cx="32" cy="38" rx="13" ry="20" fill="#ffb560" stroke="#b77c45" stroke-width="2"/>`;
 return `<svg viewBox="0 0 64 64" class="emoji example-art" aria-hidden="true">${a}</svg>`;
}


;
