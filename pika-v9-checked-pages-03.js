
'use strict';
const NUMBERS=[
 {id:'1',n:1,title:'واحد',item:['⭐','نجمة']},{id:'2',n:2,title:'اتنين',item:['🍋','ليمونة']},{id:'3',n:3,title:'تلاتة',item:['🐱','قطة']},
 {id:'4',n:4,title:'أربعة',item:['🍇','حبة عنب']},{id:'5',n:5,title:'خمسة',item:['🌻','وردة']},{id:'6',n:6,title:'ستّة',item:['🦋','فراشة']},
 {id:'7',n:7,title:'سبعة',item:['🚗','عربية']},{id:'8',n:8,title:'تمانية',item:['🐞','دعسوقة']},{id:'9',n:9,title:'تسعة',item:['🍓','فرولة']},{id:'10',n:10,title:'عشرة',item:['💎','جوهرة']}
];
function numbers(){
 setMain(`<div class="page-head"><span class="badge">${pic('🔢')} نتعلّم سوا</span><h1>الأرقام</h1><p class="sub">اختار رقم، وجرّب تعدّ واحدة واحدة بإيدك.</p></div><div class="activity-grid letter-grid">${NUMBERS.map(x=>`<button class="activity-card tones-${(x.n-1)%6}" data-to="number/${x.id}"><span class="big-letter">${ar(x.n)}</span><strong>${x.title}</strong></button>`).join('')}</div>`);
}
function showNumber(x){
 const [icon,label]=x.item;const next=NUMBERS.find(a=>a.n===x.n+1);let touched=0;
 setMain(`<article class="game-wrap">${back('numbers','الأرقام')}<section class="board letter-board tones-${(x.n-1)%6}"><span class="big-letter" aria-hidden="true">${ar(x.n)}</span><h1>${x.title}</h1><p class="sub">المس كل صورة مرّة عشان تعدّها.</p><div class="number-pictures" style="--number-cols:${x.n<=5?x.n:x.n===6?3:x.n<=8?4:5}">${range(x.n).map(i=>`<button type="button" aria-label="${label} ${ar(i+1)}" aria-pressed="false" data-bead="${i}">${pic(icon)}<small aria-hidden="true"></small></button>`).join('')}</div><div class="feedback" role="status"><span aria-hidden="true">${ar(0)} / ${ar(x.n)}</span></div><div class="batch-controls"><button class="pill soft" data-reset-number type="button">عُدّ من الأول</button>${next?btn('الرقم اللي بعده',`number/${next.id}`):btn('كل الأرقام','numbers')}</div></section></article>`);
 const cells=[...root.querySelectorAll('[data-bead]')];const note=root.querySelector('.feedback');
 cells.forEach(b=>b.onclick=()=>{if(b.getAttribute('aria-pressed')==='true')return;b.setAttribute('aria-pressed','true');b.querySelector('small').textContent=ar(++touched);note.textContent=touched===x.n?`برافو! عدّيت ${x.title}.`:`${ar(touched)} من ${ar(x.n)}`;});
 root.querySelector('[data-reset-number]').onclick=()=>{touched=0;cells.forEach(b=>{b.setAttribute('aria-pressed','false');b.querySelector('small').textContent='';});note.textContent=`${ar(0)} من ${ar(x.n)}`;};
}
function drawing(){
 setMain(`<article class="game-wrap">${back('coloring','التلوين')}<div class="game-heading"><span class="sign tones-3" aria-hidden="true">${pic('🖍️')}</span><h1>ارسم اللي في بالك</h1></div><div class="board draw-board"><p class="sub">اختار لون وارسم بإصبعك. تقدر تمسح أو ترجع خطوة.</p><svg viewBox="0 0 500 450" class="free-draw" role="application" aria-label="لوحة للرسم الحر" tabindex="0"><rect width="500" height="450" rx="10" fill="#fffdfa"/><g class="ink-lines"></g><circle class="draw-cursor" cx="250" cy="225" r="8" fill="none" stroke="#674498" stroke-width="2" visibility="hidden"/></svg><div class="palette" aria-label="الألوان">${PALETTE.map(([label,value],i)=>`<button aria-label="${label}" aria-pressed="${i===0}" data-color="${i}" style="--swatch:${value}"></button>`).join('')}</div><div class="paint-tools"><button class="pill soft" data-eraser aria-pressed="false">ممحاة</button><button class="pill soft" data-undo disabled>ارجع خطوة</button><button class="pill soft" data-clear disabled>امسح الرسمة</button></div><p class="sub draw-note" role="status"></p><p class="small-note">للّوحة بالمفاتيح: الأسهم بتحرّك المؤشر، والمسافة بتبدأ وتوقف الرسم.</p></div></article>`);
 const palette=[...root.querySelectorAll('[data-color]')];const undo=root.querySelector('[data-undo]');const clear=root.querySelector('[data-clear]');const erase=root.querySelector('[data-eraser]');
 const board=root.querySelector('.free-draw');const group=board.querySelector('.ink-lines');const cursor=board.querySelector('.draw-cursor');const note=root.querySelector('.draw-note');
 const ns='http://www.w3.org/2000/svg';let current=0;let erasing=false;let stroke=null;let pointer=null;let kdraw=false;let kx=250,ky=225;let last;
 function ready(){undo.disabled=clear.disabled=!group.children.length;}
 function position(evt){const rect=board.getBoundingClientRect();return [Math.round(Math.max(0,Math.min(500,(evt.clientX-rect.left)*500/rect.width))),Math.round(Math.max(0,Math.min(450,(evt.clientY-rect.top)*450/rect.height)))];}
 function start(x,y){
  if(group.children.length>=180){note.textContent='اللوحة مليانة خطوط. امسح خطوة أو ابدأ لوحة جديدة.';return;}
  const p=document.createElementNS(ns,'path');p.setAttribute('stroke',erasing?'#fffdfa':PALETTE[current][1]);p.setAttribute('stroke-width',erasing?'25':'9');p.setAttribute('fill','none');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');p.setAttribute('d',`M${x} ${y}l.1 0`);group.appendChild(p);stroke=p;last=[x,y];ready();saveDrawing();
 }
 function extend(x,y){if(!stroke||stroke.getAttribute('d').length>15000)return;if(Math.hypot(last[0]-x,last[1]-y)<2)return;stroke.setAttribute('d',`${stroke.getAttribute('d')}L${x} ${y}`);last=[x,y];clearTimeout(drawTimer);drawTimer=setTimeout(saveDrawing,270);}
 let drawTimer=0;const pathData=/^[MLl .0-9]+$/;
 function saveDrawing(){clearTimeout(drawTimer);const strokes=[...group.children].map(p=>({d:p.getAttribute('d'),c:p.getAttribute('stroke'),w:p.getAttribute('stroke-width')}));activityWrite('drawing',{strokes});}
 const former=activityRead('drawing').strokes;if(Array.isArray(former))former.slice(0,180).forEach(item=>{if(!item||typeof item.d!=='string'||item.d.length>15030||!pathData.test(item.d)||!/^#[0-9a-f]{3,8}$/i.test(item.c)||!['9','25'].includes(item.w))return;const shape=document.createElementNS(ns,'path');for(const [a,v] of [['d',item.d],['stroke',item.c],['stroke-width',item.w],['fill','none'],['stroke-linecap','round'],['stroke-linejoin','round']])shape.setAttribute(a,v);group.append(shape);});ready();
 function stop(){if(stroke)saveDrawing();stroke=null;pointer=null;kdraw=false;}
 disposeScreen=()=>saveDrawing();
 palette.forEach((b,i)=>b.onclick=()=>{stop();current=i;erasing=false;erase.setAttribute('aria-pressed','false');palette.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));note.textContent=`اللون اللي اخترته: ${PALETTE[i][0]}`;});
 erase.onclick=()=>{stop();erasing=!erasing;erase.setAttribute('aria-pressed',String(erasing));palette.forEach((x,j)=>x.setAttribute('aria-pressed',String(!erasing&&current===j)));note.textContent=erasing?'الممحاة شغّالة.':'رجعنا للّون.';};
 undo.onclick=()=>{stop();group.lastElementChild?.remove();ready();saveDrawing();note.textContent='رجّعنا آخر حركة.';};
 clear.onclick=()=>{stop();group.replaceChildren();ready();saveDrawing();note.textContent='اللوحة فاضية تاني.';};
 board.addEventListener('pointerdown',e=>{if(pointer!==null||e.button!==0)return;e.preventDefault();stop();pointer=e.pointerId;board.setPointerCapture(pointer);start(...position(e));});
 board.addEventListener('pointermove',e=>{if(pointer===e.pointerId)extend(...position(e));});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(event,e=>{if(pointer===e.pointerId)stop();});
 board.addEventListener('focus',()=>cursor.setAttribute('visibility','visible'));board.addEventListener('blur',()=>{cursor.setAttribute('visibility','hidden');if(kdraw)stop();});
 board.addEventListener('keydown',e=>{const d={ArrowRight:[8,0],ArrowLeft:[-8,0],ArrowUp:[0,-8],ArrowDown:[0,8]};if(e.key===' '){e.preventDefault();if(kdraw){stop();return;}start(kx,ky);kdraw=Boolean(stroke);}else if(d[e.key]){e.preventDefault();kx=Math.max(4,Math.min(496,kx+d[e.key][0]));ky=Math.max(4,Math.min(446,ky+d[e.key][1]));cursor.setAttribute('cx',kx);cursor.setAttribute('cy',ky);if(kdraw)extend(kx,ky);}});
}


;

'use strict';
const DISCOVER=[
 {id:'earth',title:'ليل ونهار',icon:'🌍',tone:5,actions:['خليه نهار','خليه ليل'],captions:['حتّتنا على الأرض بتواجه الشمس دلوقتي، فبنلاقي نور النهار.','الأرض بتلفّ، وحتّتنا بقت على الناحية اللي مش مواجهة للشمس. دلوقتي عندنا ليل.']},
 {id:'moon',title:'أشكال القمر',icon:'🌙',tone:0,actions:['هلال','تربيع أول','بدر'],captions:['شايفين حتّة رفيعة من الجزء اللي الشمس منوّراه. ده هلال.','شايفين نص وشّ القمر منوّر. ده التربيع الأول.','شايفين وشّ القمر اللي ناحيتنا منوّر تقريبًا كله. ده بدر. القمر نفسه ما بيطلعش نور.']},
 {id:'rain',title:'من الميّه للمطر',icon:'🌧️',tone:5,actions:['بخار','سُحُب','مطر'],captions:['لما الميّه بتتبخّر، بتبقى بخار ميّه مش بنشوفه. الخطوط في الرسمة بتورّينا اتجاهه.','لما البخار يبرد، بيتحوّل لنقط ميّه صغيّرة ممكن تعمل سحابة.','لما نُقط الميّه تكبر جوّه السحابة، ممكن تنزل مطر.']},
 {id:'seed',title:'بذرة بتكبر',icon:'🌱',tone:2,actions:['بذرة','جِدر','نبتة'],captions:['البذرة بتبدأ تنبت لما تلاقي ميّه وهواء وحرارة مناسبة.','الأول، الجِدر بيطلع من البذرة وينزل لتحت.','وبعدين جزء تاني بيطلع لفوق، وتنمو ورق النبتة.']},
 {id:'shadow',title:'لعبة الضلّ',icon:'🔦',tone:3,actions:['نور من الشمال','نور من اليمين'],captions:['النور من الشمال. الشجرة حاجبة النور، فالضلّ باين على اليمين.','نقلنا النور لليمين، فالضلّ بقى على الشمال.']},
 {id:'float',title:'يطفو ولا يغرق؟',icon:'🪨',tone:1,actions:['جرّب الفلّين','جرّب الحصوة'],captions:['قطعة الفلّين بتفضل على سطح الميّه. كده هي طافية.','الحصوة دي نزلت لقاع الإناء. كده هي غطست.']}
];
const S=`<circle cx="84" cy="69" r="36" fill="#ffd66b"/><g stroke="#ffda80" stroke-width="4" stroke-linecap="round"><path d="M84 24V14m0 107v11M39 69H26m105 0h12M54 40l-9-9m71 70 9 9m-10-69 8-9m-69 69-9 9"/></g>`;
const STARS=`<g fill="#ffe79a"><circle cx="74" cy="53" r="4"/><circle cx="116" cy="167" r="3"/><circle cx="297" cy="63" r="4"/><circle cx="359" cy="109" r="5"/><circle cx="330" cy="162" r="3"/><circle cx="39" cy="139" r="3"/><circle cx="352" cy="27" r="3"/></g>`;
const CLOUD=`<path d="M121 78q-10-22 12-36 18-8 34 0 9-26 40-26 31 0 42 20 27-13 41 9 12 28-16 39H138q-14 0-17-6Z" fill="#edf1f8" stroke="#9cb3ca" stroke-width="3"/>`;
const TREE=`<path d="M188 156V96h18v60" fill="#b57c66"/><path d="M161 109c-22-4-22-43 1-48-3-24 31-32 43-13 23-6 42 11 34 31 18 15 1 37-21 35Z" fill="#77ba90" stroke="#519275" stroke-width="3"/>`;
function worldArt(id,s){
 let layer='';let bg='#c6e6ee';
 if(id==='earth'){
  bg='#322456';layer=STARS+`<g transform="translate(-10 42)">${S}</g><g stroke="#fff1a6" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M126 82h58m-60 30h58m-60 30h58"/></g><circle cx="265" cy="109" r="68" fill="#5565a9" stroke="#a7abe3" stroke-width="3"/><path d="M265 41a68 68 0 0 0 0 136Z" fill="#81c9dc"/><path d="M230 56q-18 16-27 40l17 27 27-5-3-28 17-24Zm35 79-27 22 15 14h12Z" fill="#9ad18c"/><path d="M276 54q26 3 49 29l-11 20-29-7-14-15Z" fill="#4e887e"/><circle cx="${s===0?232:296}" cy="${s===0?102:122}" r="9" fill="#ffb879" stroke="#fff6cc" stroke-width="3"/>`;
 }else if(id==='moon'){
  bg='#332350';const faces=[`<path d="M230 44a67 67 0 0 1 0 134q67-67 0-134Z" fill="#ffe391"/>`,`<path d="M200 43a67 67 0 0 1 0 134z" fill="#ffe391"/>`,`<circle cx="200" cy="110" r="67" fill="#ffe391"/><g opacity=".43" fill="#d99f74"><circle cx="169" cy="97" r="10"/><circle cx="211" cy="129" r="17"/><circle cx="224" cy="79" r="8"/></g>`];
  if(s===0)faces[0]=`<path d="M200 43a67 67 0 0 1 0 134q100-67 0-134Z" fill="#ffe391"/>`;
  layer=STARS+`<circle cx="200" cy="110" r="67" fill="#4d406f" stroke="#8875ae" stroke-width="2"/>`+faces[s];
 }else if(id==='rain'){
  layer=`<path d="M0 160q65-14 132 0t134 0 134 0v60H0Z" fill="#82bada"/><path d="M16 191h48m30 11h55m153-11h70" stroke="#c5f2ff" stroke-width="5" stroke-linecap="round"/>`;
  if(s===0)layer+=S+`<path d="M147 147q16-20 0-37m59 37q16-25 0-51m58 49q16-20 0-36" stroke="#f5f5ff" fill="none" stroke-linecap="round" stroke-width="4" stroke-dasharray="5 8"/>`;
  else layer+=CLOUD+(s===1?`<g fill="#91c8e1"><circle cx="164" cy="61" r="5"/><circle cx="195" cy="44" r="5"/><circle cx="218" cy="60" r="6"/><circle cx="264" cy="52" r="5"/></g>`:`<path d="m155 101-14 20m56-22-15 21m45-19-16 23m53-22-12 23m-65 8-9 12m68-13-8 12" stroke="#4383b6" stroke-width="5" stroke-linecap="round"/>`);
 }else if(id==='seed'){
  bg='#dff5df';layer=`<path d="M0 103q109-8 207 0t193 0v117H0Z" fill="#b88771"/><path d="M0 104q98-7 203 0t197 0" stroke="#946b62" stroke-width="3"/><g fill="#d1a184"><circle cx="86" cy="129" r="4"/><circle cx="119" cy="168" r="5"/><circle cx="247" cy="139" r="5"/><circle cx="295" cy="188" r="5"/><circle cx="334" cy="132" r="4"/></g><ellipse cx="198" cy="134" rx="19" ry="13" transform="rotate(-25 198 134)" fill="#e6ae6b" stroke="#935b50" stroke-width="3"/>`;
  if(s>=1)layer+=`<path d="M201 140q17 21 10 33-10 13 5 29m-11-31-18 18m26-12 12 10" fill="none" stroke="#fff3bc" stroke-width="4" stroke-linecap="round"/>`;
  if(s===2)layer+=`<path d="M198 133q16-29 11-64l-2-23" fill="none" stroke="#437e69" stroke-width="6" stroke-linecap="round"/><path d="M208 71q-43-8-41-31 32 0 41 31Zm1-17q13-28 42-26-3 23-42 26Z" fill="#7eca97" stroke="#437e69" stroke-width="2.5"/>`;
 }else if(id==='shadow'){
  bg='#fff2c9';layer=`<path d="M0 151h400v69H0Z" fill="#d8dfb8"/><g transform="translate(${s?220:0} 0)">${S}</g>`+(s?`<path d="M194 152 86 171 92 183l112-25Z" fill="#7a7296" opacity=".65"/>`:`<path d="m197 152 117 18-2 13-124-25Z" fill="#7a7296" opacity=".65"/>`)+TREE;
 }else if(id==='float'){
  layer=`<rect x="100" y="31" width="200" height="153" rx="19" fill="#eef7fa"/><path d="M103 101q45 7 94 0t100 0v63q0 17-16 17H119q-16 0-16-17Z" fill="#89cee8"/><rect x="100" y="31" width="200" height="153" rx="19" fill="none" stroke="#5f9ab6" stroke-width="4"/><path d="M123 124h40m75 12h37" stroke="#cbf0f7" stroke-width="3" stroke-linecap="round"/>`;
  if(s===0)layer+=`<rect x="174" y="83" width="51" height="25" rx="9" fill="#edaa69" stroke="#b57157" stroke-width="3"/><path d="M184 92h11m11 7h10" stroke="#a96e58" stroke-width="2"/>`;
  else layer+=`<path d="M172 173q-8-16 8-26 30-17 51 9 10 16-9 21h-42Z" fill="#8292ad" stroke="#63718c" stroke-width="3"/>`;
 }
 return `<svg class="discover-art" viewBox="0 0 400 220" aria-hidden="true" style="background:${bg}">${layer}</svg>`;
}
function discover(){setMain(`<div class="page-head"><span class="badge">${pic('🔎')} عندك فضول؟</span><h1>اكتشف العالم</h1><p class="sub">رسومات بتتغيّر بإيدك. جرّب وشوف إيه اللي بيحصل!</p></div><div class="activity-grid">${DISCOVER.map(d=>`<button class="activity-card discover-card tones-${d.tone}" data-to="discover/${d.id}">${pic(d.icon)}<strong>${d.title}</strong></button>`).join('')}</div>`);}
function showDiscover(d){
 setMain(`<article class="game-wrap discover-wrap">${back('discover','اكتشف العالم')}<div class="game-heading"><span class="sign tones-${d.tone}" aria-hidden="true">${pic(d.icon)}</span><h1>${d.title}</h1></div><div class="board"><div class="discover-poster"></div><div class="batch-controls" aria-label="جرّب بنفسك">${d.actions.map((label,i)=>`<button class="pill soft" data-step="${i}" aria-pressed="false" type="button">${label}</button>`).join('')}</div><p class="discover-caption" role="status"></p></div></article>`);
 const art=root.querySelector('.discover-poster'), btns=[...root.querySelectorAll('[data-step]')],note=root.querySelector('.discover-caption');
 const saveId='discover/'+d.id;function show(i){art.innerHTML=worldArt(d.id,i);note.textContent=d.captions[i];btns.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));activityWrite(saveId,{step:i});}
 btns.forEach((b,i)=>b.onclick=()=>show(i));show(validIndex(activityRead(saveId).step,btns.length));
}


;

'use strict';
const MUSIC = [
 {id:'keys',title:'عزف حر',icon:'🎹',tone:0,desc:'العب على المفاتيح الملوّنة واعمل لحنك.'},
 {id:'tiny-moon',title:'لحن القمر الصغير',icon:'🌙',tone:5,desc:'نغمات هادية على مهل.', tempo:.41, notes:[0,2,4,3,2,0,1,-1,0,1,2,4,3,1,0,0]},
 {id:'flowers',title:'خطوات الورد',icon:'🌷',tone:4,desc:'نغمات مرحة طالعة ونازلة.',tempo:.27,notes:[1,3,4,3,2,5,4,-1,1,3,4,6,5,3,2,1]},
 {id:'little-boat',title:'مركب من ورق',icon:'⛵',tone:2,desc:'اللحن بيتمايل زي مركب على الميّه.',tempo:.35,notes:[3,4,2,1,3,5,4,-1,4,5,3,2,4,2,1,0]},
 {id:'spaces',title:'نجوم على السلم',icon:'✨',tone:3,desc:'لحن بيطلع لحد فوق، وبيرجع تاني.',tempo:.29,notes:[0,3,2,4,6,-1,4,5,7,6,5,4,-1,2,3,0]}
];
const NOTE_FREQ=[261.626,293.665,329.628,349.228,391.995,440,493.883,523.251];
const NOTE_NAMES=['دو','ري','مي','فا','صول','لا','سي','دو عالي'];
const NOTE_COLORS=['#f5a5be','#ffd6a0','#ffeca3','#aee2b6','#a4e2de','#a7c7f7','#ccbcf3','#ebbbf1'];
function music(){setMain(`<div class="page-head"><span class="badge">${pic('🎵')} أصوات وألحان</span><h1>ركن الموسيقى</h1><p class="sub">اعزف من دماغك، أو اسمع الألحان وحاول تقلّدها.</p></div><div class="activity-grid">${MUSIC.map(d=>`<button class="activity-card discover-card tones-${d.tone}" data-to="music/${d.id}">${pic(d.icon)}<strong>${d.title}</strong></button>`).join('')}</div>`);}
function showMusic(d){
 setMain(`<article class="game-wrap">${back('music','ركن الموسيقى')}<div class="game-heading"><span class="sign tones-${d.tone}" aria-hidden="true">${pic(d.icon)}</span><h1>${d.title}</h1></div><div class="board music-board"><p class="sub">${d.desc}</p><div class="music-keys" aria-label="المفاتيح الملوّنة" dir="ltr">${NOTE_NAMES.map((name,i)=>`<button type="button" data-note="${i}" aria-label="${name}" style="--key:${NOTE_COLORS[i]}"><span class="note-dot" aria-hidden="true"></span><span>${name}</span></button>`).join('')}</div>${d.notes?`<div class="batch-controls"><button class="pill" type="button" data-play-tune>${play} شغّل اللحن</button><button class="pill soft" type="button" data-stop-tune disabled>وقّف</button></div>`:''}<p class="feedback" role="status"></p></div></article>`);
 const keys=[...root.querySelectorAll('[data-note]')];const note=root.querySelector('.feedback');const begin=root.querySelector('[data-play-tune]');const stop=root.querySelector('[data-stop-tune]');let active=new Set();let running=false;let closed=false;let seq=0;let jobs=[];
 async function audio(){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw new Error('no audio');const ac=playTones.ac ||= new Audio();if(ac.state==='suspended')await ac.resume();return ac;}
 function ring(ac,index,at,life){const osc=ac.createOscillator(),gain=ac.createGain();osc.type='sine';osc.frequency.value=NOTE_FREQ[index];gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.13,at+.02);gain.gain.exponentialRampToValueAtTime(.001,at+life);osc.connect(gain).connect(ac.destination);osc.start(at);osc.stop(at+life+.02);active.add(osc);osc.onended=()=>{active.delete(osc);gain.disconnect();};}
 function flash(i){keys.forEach((b,j)=>b.classList.toggle('sounding',i===j));}
 function within(fn,t){jobs.push(setTimeout(()=>{if(!closed)fn();},t));}
 function quiet(say=false){seq++;jobs.forEach(clearTimeout);jobs=[];active.forEach(osc=>{try{osc.stop();}catch{}});active.clear();running=false;flash(-1);if(begin){begin.disabled=false;stop.disabled=true;}if(say)note.textContent='اللحن وقف.';}
 disposeScreen=()=>{closed=true;quiet();};
 keys.forEach((b,i)=>b.onclick=async()=>{try{const ac=await audio();if(closed)return;ring(ac,i,ac.currentTime+.015,.28);if(!running){flash(i);note.textContent=NOTE_NAMES[i];within(()=>{if(!running)flash(-1);},300);}}catch{if(!closed)note.textContent='الصوت مش متاح في المتصفّح ده.';}});
 if(begin){begin.onclick=async()=>{if(running)return;quiet();const ticket=seq;running=true;begin.disabled=true;stop.disabled=false;note.textContent='اللحن شغّال.';
  try{const ac=await audio();if(closed||ticket!==seq)return;const start=ac.currentTime+.06;
   d.notes.forEach((n,i)=>{if(n>=0)ring(ac,n,start+i*d.tempo,d.tempo*.93);within(()=>flash(n),60+i*d.tempo*1000);});
   within(()=>{quiet();note.textContent='اللحن خلص. تقدر تعزف أو تسمعه تاني.';},90+d.notes.length*d.tempo*1000);
  }catch{if(!closed&&ticket===seq){quiet();note.textContent='الصوت مش متاح في المتصفّح ده.';}}
 };stop.onclick=()=>quiet(true);}
}


;

'use strict';
const EVERYDAY=[
 {id:'turns',icon:'🧩',label:'ناخد دور',tone:0,set:'نوح وأنس الاتنين عايزين يلعبوا بنفس البازل.',plays:[['نرتّب الدور','نوح يحطّ حتّة، وأنس يحطّ حتّة، وبعدين يبدّلوا.'],['نلعب سوا','واحد يدوّر على لون الحتّة، والتاني يجرّب يحطّها.']],ask:'لما اتنين يحبّوا نفس اللعبة، إيه طريقة تخلّي الاتنين يلعبوا؟'},
 {id:'share-a-colour',icon:'🖍️',label:'نشارك لون',tone:4,set:'أنس بيلوّن شجرة، ونوح محتاج القلم الأخضر كمان.',plays:[['نستأذن','نوح يقول: ممكن أستعمل الأخضر لما تخلّص؟'],['نجرّب حاجة تانية','نوح يبدأ بالسما بلون تاني، ولما الأخضر يفضى يرجع للشجرة.']],ask:'في لون تاني ينفع تبدأ بيه رسمة الشجرة؟'},
 {id:'keep-drawing',icon:'🎨',label:'رسمة اتغيّرت',tone:4,set:'لون وقع في نص رسمة نوح. الخط بقى بقعة كبيرة.',plays:[['نحوّلها لرسمة','ممكن تبقى البقعة ورقة شجر، غيمة، أو كورة ملوّنة.'],['نبدأ تاني','ينفع نوح يجرّب ورقة تانية لو هو عايز.']],ask:'لو البقعة كانت قدامك، كنت هتعمل منها إيه؟'},
 {id:'quiet',icon:'🌙',label:'عايز حتّة هادية',tone:5,set:'المكان صوته عالي، وأنس عايز يرتاح شوية.',plays:[['نقول للكبير','ممكن يشاور أو يقول: عايز مكان أهدى. الكبير يسمعه ويساعده.'],['نقلّل الصوت','لو الصوت من عندنا، ممكن نوطّيه شوية.']],ask:'إيه الحاجة الهادية اللي بتحب تعملها؟'},
 {id:'welcome',icon:'👋',label:'صاحب جديد',tone:3,set:'في طفل جديد بيبصّ للّعبة ومش عارف يبدأ.',plays:[['ندعوه يلعب','ممكن نقول: تحب تلعب معانا؟ ونستنى إجابته.'],['نسيب له وقت','لو مش عايز دلوقتي، ممكن نقول أهلاً ونكمّل.']],ask:'إيه كلمة بتحب تسمعها لما تروح مكان جديد؟'},
 {id:'help',icon:'🤝',label:'أطلب مساعدة',tone:2,set:'العلبة مش بتتفتح مع نوح، وهو عايز يوصل للألوان.',plays:[['أشرح اللي محتاجه','ممكن يقول: ساعدني أفتح العلبة دي.'],['أجرّب خطوة صغيرة','الكبير يمسك العلبة، ونوح يرفع الغطا لو يقدر.']],ask:'إيه حاجة بتحب تعمل أول خطوة فيها لوحدك، وبعدين تطلب مساعدة؟'},
 {id:'feelings',icon:'💛',label:'إحساسين مع بعض',tone:3,set:'بكرة أول يوم لنوح في مكان جديد. هو متحمّس ومش مطمّن كمان.',plays:[['نسمّي الإحساس','ينفع يحبّ يروح، ويكون عايز يعرف مين هيقابله هناك.'],['نسأل عن اللي جاي','ممكن يسأل الكبير: أول ما نوصل، هنعمل إيه؟']],ask:'إيه اللي ممكن يسهّل عليك لما تجرّب حاجة أول مرة؟'},
 {id:'gentle',icon:'🧸',label:'إيدينا بالراحة',tone:1,set:'البرج اتهدّ من غير قصد. أنس زعلان، ونوح مش عارف يقول إيه.',plays:[['نطمن على صاحبنا','ممكن يقول: زعلت؟ أنا آسف إن البرج وقع.'],['نسأل قبل ما نصلّح','ممكن يسأل: تحب أبنيه معاك، ولا تحب ترتاح الأول؟']],ask:'لو كنت مكان أنس، كنت تحب تساعد في إعادة بناء البرج دلوقتي ولا بعد شوية؟'}
];
function everyday(){setMain(`<div class="page-head"><span class="badge">${pic('🤝')} كلام نجرّبه سوا</span><h1>مواقف صغيرة</h1><p class="sub">كل كارت فيه موقف، وطريقتين نجربهم، وسؤال للكبير والطفل.</p></div><div class="activity-grid">${EVERYDAY.map(d=>`<button class="activity-card discover-card" data-to="everyday/${d.id}"><span class="sign tones-${d.tone}">${pic(d.icon)}</span><strong>${d.label}</strong></button>`).join('')}</div>`);}
function showEveryday(d){setMain(`<article class="game-wrap">${back('everyday','مواقف صغيرة')}<div class="game-heading"><span class="sign tones-${d.tone}">${pic(d.icon)}</span><h1>${d.label}</h1></div><div class="board everyday-board"><p class="everyday-scene">${d.set}</p><p class="sub">إيه اللي ممكن يحصل دلوقتي؟</p><div class="everyday-options">${d.plays.map(([title],i)=>`<button data-play-choice="${i}" class="pill soft" type="button" aria-pressed="false">${title}</button>`).join('')}</div><p class="everyday-result" role="status" hidden></p><details class="transcript"><summary>سؤال نتكلم فيه سوا</summary><p>${d.ask}</p></details></div></article>`);
 const buttons=[...root.querySelectorAll('[data-play-choice]')],result=root.querySelector('.everyday-result');
 const saveId='everyday/'+d.id;const select=i=>{buttons.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));result.hidden=false;result.textContent=d.plays[i][1];activityWrite(saveId,{choice:i});};buttons.forEach((b,i)=>b.onclick=()=>select(i));const previous=validIndex(activityRead(saveId).choice,buttons.length,-1);if(previous>=0)select(previous);
}


;

'use strict';
/* Three picture decisions make one original little story. No choice is graded. */
const STUDIO=[
 {id:'tracks',title:'آثار على الرمل',icon:'🐾',tint:2,places:[['🏖️','على الرمل جنب البحر'],['🌳','في أرض طريّة جنب الشجرة']],heroes:[['🐱','قطّة صغيرة'],['🐢','سلحفاة فضوليّة']],surprises:[['🐚','صدفة شبه قلب'],['🍃','ورقة على شكل مركب']],prompt:'لو مشيت جنب الأثر ده، هتسمع إيه؟'},
 {id:'puppet',title:'مسرح الضلّ',icon:'🌙',tint:4,places:[['🛋️','جنب الكنبة'],['⛺','في خيمة من ملاية']],heroes:[['🐰','أرنب من ورق'],['🐸','ضفدع عامل نفسه مغنّي']],surprises:[['⭐','نجمة بتطلع وتختفي'],['☁️','سحابة عاملة وش بيضحك']],prompt:'اعمل شكل بإيدك. شايفه شبه إيه؟'},
 {id:'message',title:'رسالة من البحر',icon:'🐚',tint:2,places:[['🏖️','على الشطّ'],['⛵','جنب مركب على الرمل']],heroes:[['🦀','كابوريا بتحبّ الألغاز'],['🐧','بطريق شايل شنطة']],surprises:[['💌','رسالة فيها رسمة من غير كلام'],['🪁','طيّارة ورق مربوطة في الرسالة']],prompt:'ارسم في الهوا العلامة اللي كانت في الرسالة.'},
 {id:'blanketcamp',title:'ليلة في خيمة الملاية',icon:'⛺',tint:3,places:[['🛋️','وسط أوضة القعدة'],['🌙','جنب الشباك بالليل']],heroes:[['🧸','دبدوب مش عارف ينام'],['🐰','أرنب شايل مخدّة']],surprises:[['🎵','أغنية قصيرة تتقال بالهمس'],['🌟','نجمة من ورق فوق الخيمة']],prompt:'قول للدبدوب أو الأرنب كلام يطمنه قبل النوم.'},
 {id:'button',title:'الزرار التايه',icon:'🧵',tint:1,places:[['🪑','تحت الكرسي'],['📚','جنب رفّ الكتب']],heroes:[['🐵','قرد بيدوّر على زراره'],['🦊','ثعلب لابس جاكِت واسع']],surprises:[['🎀','فيونكة بدل الزرار'],['💜','زرار على شكل قلب']],prompt:'لو الزرار كان بيتكلّم، كان هيحكي إيه عن رحلته؟'},
 {id:'kite',title:'طيّارة جاية تزورنا',icon:'🪁',tint:5,places:[['🌳','في الجنينة'],['🏖️','على الرمل بعيد عن الميّه']],heroes:[['🐥','كتكوت مستنّي الهوا'],['🐰','أرنب شايل بكرة خيط']],surprises:[['🌈','شريط بألوان قوس قزح'],['🐦','عصفور بيطير جنب الطيّارة']],prompt:'حرّك إيدك كأنها طيارة، واحكيلنا راحت فين.'},
 {id:'market',title:'السلة اللي اتلخبطت',icon:'🧺',tint:3,places:[['🍎','جنب بياع الفاكهة'],['🥕','قدّام عربية الخضار']],heroes:[['🐢','سلحفاة شايلة سلّة'],['🦊','ثعلب كاتب طلباته على ورقة']],surprises:[['🍉','بطيخة في سلّة صغيرة'],['🍌','موز عامل شكل هلال']],prompt:'لو صاحب السلة قالك «ساعدني»، هترد عليه بإيه؟'},
 {id:'bakery',title:'العيش اللي عامل شكل',icon:'🍞',tint:3,places:[['🍞','في مخبز صغير'],['🍽️','جنب ترابيزة الفطار']],heroes:[['🐻','دبّ لابس مريلة'],['🐱','قطّة بتختار الفطار']],surprises:[['🌟','رغيف على شكل نجمة'],['💜','رغيف على شكل قلب']],prompt:'لو عملت رغيف من خيالك، هيبقى شكله إيه؟'},
 {id:'starscene',title:'نجمة من شباكنا',icon:'🌟',tint:4,places:[['🌙','قدّام الشباك بالليل'],['⛺','في خيمة جنب الشباك']],heroes:[['🦉','بومة بتعدّ النجوم'],['🐧','بطريق لابس شراب صوف']],surprises:[['☁️','سحابة عاملة شكل دبّ'],['🌠','نجمة صغيرة وسط نجوم كبيرة']],prompt:'اختار اسم للنجمة واهمس بيه.'},
 {id:'bridge',title:'مفاجأة تحت الكوبري',icon:'🌉',tint:2,places:[['🌉','جنب كوبري صغير'],['🍃','على ممرّ عليه ورق شجر']],heroes:[['🐸','ضفدعة بتسمع الصدى'],['🐢','سلحفاة ماشية براحة']],surprises:[['🪷','زهرة بتطفو فوق الميّه'],['🦆','بطة بتعمل دايرة وهي بتعوم']],prompt:'قلّد صوت من المشهد. حدّ تاني يقدر يعرفه؟'},
 {id:'robotlaugh',title:'الروبوت اللي بيضحك',icon:'🤖',tint:5,places:[['🧩','في ورشة لعب'],['🛋️','في أوضة القعدة']],heroes:[['🤖','روبوت بياخد الكلام بالحرف'],['🐵','قرد بيحبّ النُّكت']],surprises:[['🧦','شراب متعلّق مكان القبّعة'],['🎩','قبّعة عليها وش بيضحك']],prompt:'قول جملة الروبوت ممكن يفهمها غلط وحاول تمثّلها.'},
 {id:'bus',title:'محطّة اللعب',icon:'🚌',tint:0,places:[['🚌','عند محطّة الأتوبيس'],['🌳','عند باب الجنينة']],heroes:[['🐧','بطريق بيدوّر على مكانه'],['🐰','أرنب فاكر إن المحطّة ملعب']],surprises:[['⚽','كورة مستخبيّة جوّه شنطة'],['🎈','بالونة مربوطة في كرسي']],prompt:'لو إنت السواق، هتقول للركّاب إيه بصوت خفيف؟'}
];
const STUDIO_STEPS=[['places','الحكاية هتبدأ فين؟','المكان'],['heroes','مين بطل الحكاية؟','البطل'],['surprises','إيه المفاجأة؟','المفاجأة']];
function studio(){
 setMain(`<div class="page-head"><span class="badge">${pic('🎭')} ${ar(STUDIO.length)} مشهد من خيالك</span><h1>احكيها بطريقتك</h1><p class="sub">كل مرة اختار مكان وبطل ومفاجأة بالصور. مفيش إجابة صح وغلط. ممكن تحكيها لحد جنبك!</p></div><div class="activity-grid">${STUDIO.map(a=>`<button class="activity-card" data-to="studio/${a.id}"><span class="sign tones-${a.tint}">${pic(a.icon)}</span><strong>${a.title}</strong><span class="sub">اختيارات بالصور</span></button>`).join('')}</div>`);
}
function showStudio(a){
 setMain(`<article class="studio-wrap">${back('studio','احكيها بطريقتك')}<h1>${a.title}</h1><div class="studio-content"></div></article>`);
 const box=root.querySelector('.studio-content'),saveId='studio/'+a.id;let selection=[];const previous=activityRead(saveId).choices;if(Array.isArray(previous))for(const [i,v] of previous.slice(0,3).entries()){const options=a[STUDIO_STEPS[i][0]];if(validIndex(v,options.length,-1)<0)break;selection.push(options[v]);}
 function paint(focus=false){
  const step=selection.length;activityWrite(saveId,{choices:selection.map((item,j)=>a[STUDIO_STEPS[j][0]].indexOf(item))});
  const stage=`<div class="studio-scene tones-${a.tint}" aria-hidden="true"><span class="studio-orbit"></span>${selection.length?selection.map(([icon],i)=>`<span class="studio-drawing draw-${i}">${pic(icon)}</span>`).join(''):`<span class="studio-drawing draw-0">${pic(a.icon)}</span>`}</div>`;
  const marks=`<div class="studio-steps" aria-label="اختيارات الحكاية">${STUDIO_STEPS.map(([,,label],i)=>`<span class="${i<step?'done':i===step?'active':''}">${i<step?'✓ ':''}${label}</span>`).join('')}</div>`;
  if(step===3){const [place,hero,surprise]=selection.map(x=>x[1]);box.innerHTML=`${stage}${marks}<section class="studio-panel"><h2 tabindex="-1">حكايتك بقت جاهزة</h2><p>كانت الحكاية ${place}. كان فيها ${hero}.</p><p>وفجأة ظهرت مفاجأة: ${surprise}!</p><p class="studio-prompt">${a.prompt}</p>${a.id==='puppet'?`<div class="puppet-narration"><button type="button" class="pill" data-puppet-say="${selection.map((x,i)=>a[STUDIO_STEPS[i][0]].indexOf(x)).join('')}">◖)) احكيلي الحدوتة</button><button type="button" class="pill soft" data-puppet-stop>وقّف الصوت</button><p class="sub" data-puppet-status role="status"></p></div>`:''}<button class="pill" data-studio-reset>احكيها من الأول</button></section>`;box.querySelector('[data-studio-reset]').onclick=()=>{selection=[];paint(true);};}
  else{const [key,label]=STUDIO_STEPS[step];box.innerHTML=`${stage}${marks}<section class="studio-panel"><h2 tabindex="-1">${label}</h2><div class="studio-choices">${a[key].map(([icon,txt],i)=>`<button type="button" data-studio-pick="${i}">${pic(icon)}<strong>${txt}</strong></button>`).join('')}</div>${step?'<button class="pill soft" data-studio-prev>ارجع للاختيار اللي فات</button>':''}</section>`;
   box.querySelectorAll('[data-studio-pick]').forEach((b,i)=>b.onclick=()=>{selection.push(a[key][i]);paint(true);});const undo=box.querySelector('[data-studio-prev]');if(undo)undo.onclick=()=>{selection.pop();paint(true);};
  }
  if(focus)box.querySelector('h2').focus({preventScroll:true});
 }
 paint();
}


;

'use strict';
const STAMPS=[
 ['garden-stamps','جنينة الفراشات','🦋','mint',['🌷','🦋','🐝','🍃'],'ورّي حدّ جنبك الفراشة هتروح لأنهي وردة.'],
 ['ocean-stamps','تحت الميّه','🐟','sea',['🐟','🐚','🐢','💧'],'اختر مكان للسمكة الصغيرة تستخبّى فيه.'],
 ['space-stamps','في السما البعيدة','🚀','night',['🚀','🌙','🌟','🌍'],'خلّي الصاروخ يزور حتّة ما زارهاش قبل كده.'],
 ['kitchen-stamps','ترابيزة الفطار','🍞','peach',['🍞','🍌','🍎','🥛'],'رتّب فطار نوح وأنس زي ما تحب.'],
 ['road-stamps','شارعنا الصغير','🚗','lilac',['🚗','🚌','🚲','🌳'],'حُطّ شجرة جنب الطريق وورّينا كل عربية رايحة فين.'],
 ['rain-stamps','بعد المطر','🌧️','sea',['🌧️','🌈','🌱','🐸'],'حُطّ الضفدعة في مكان تقدر تنطّ منه على ورقة.'],
 ['snow-stamps','أرض التلج','🧊','sky',['🧊','🐧','☁️','🧦'],'خلّي البطريق يلاقي حاجة تدفّيه.'],
 ['camp-stamps','خيمة بين النجوم','⛺','night',['⛺','🌟','🦉','🌳'],'اختار مكان هادي للبومة بعيد عن الخيمة.'],
 ['farm-stamps','صُبح في المزرعة','🐑','mint',['🐑','🐥','🌽','☀️'],'حُطّ حاجة في المزرعة ممكن تشوفها الصبح ومش بالليل.'],
 ['party-stamps','عيد ميلاد في البيت','🎈','rose',['🎈','🎁','🎀','🧸'],'زيّن ناحية من الأوضة عشان فيها مفاجأة.'],
 ['beach-stamps','يوم على الشطّ','⛵','sand',['⛵','🐚','🏖️','🪁'],'اعمل مكان للمركب ومكان للصدف.'],
 ['puppets-stamps','عرض العرايس','🎭','rose',['🐰','🦊','🎩','🌟'],'حُطّ اتنين على المسرح وخلّيهم يقولوا لبعض سلام.']
];
const STAMP_NAMES={'🌷':'وردة','🦋':'فراشة','🐝':'نحلة','🍃':'ورقة','🐟':'سمكة','🐚':'صدفة','🐢':'سلحفاة','💧':'نقطة ميّه','🚀':'صاروخ','🌙':'هلال','🌟':'نجمة','🌍':'الأرض','🍞':'عيش','🍌':'موزة','🍎':'تفّاحة','🥛':'كوباية لبن','🚗':'عربية','🚌':'أتوبيس','🚲':'عجلة','🌳':'شجرة','🌧️':'مطر','🌈':'قوس قزح','🌱':'نبتة','🐸':'ضفدعة','🧊':'تلج','🐧':'بطريق','☁️':'سحابة','🧦':'شراب','⛺':'خيمة','🦉':'بومة','🐑':'خروف','🐥':'كتكوت','🌽':'ذرة','☀️':'شمس','🎈':'بالونة','🎁':'هدية','🎀':'فيونكة','🧸':'دبدوب','⛵':'مركب','🏖️':'شمسيّة','🪁':'طيّارة ورق','🐰':'أرنب','🦊':'ثعلب','🎩':'قبّعة'};
function stamps(){setMain(`<div class="page-head"><span class="badge">${pic('🖼️')} ${ar(STAMPS.length)} لوحة</span><h1>لوحات بالاستيكرز</h1><p class="sub">اختار لوحة وزيّنها برسومات صغيرة. مفيش ترتيب صح أو غلط.</p></div><div class="activity-grid">${STAMPS.map(([id,title,icon,tone])=>`<button class="activity-card stamp-${tone}" data-to="stamps/${id}"><span class="sign">${pic(icon)}</span><strong>${title}</strong><span class="sub">استيكرز تحطّها بنفسك</span></button>`).join('')}</div>`);}
function showStamps(a){const [id,title,icon,tone,icons,prompt]=a,saveId='stamps/'+id,prior=activityRead(saveId).cells;let selected=0,placed=Array.from({length:9},(_,j)=>Array.isArray(prior)&&icons.includes(prior[j])?prior[j]:null),past=[];
 setMain(`<article class="studio-wrap">${back('stamps','لوحات بالاستيكرز')}<h1>${title}</h1><p class="sub">اختار استيكر، وبعدين المسّ أي مكان في اللوحة.</p><div class="stamp-workspace"><div class="stamp-board stamp-${tone}" role="group" aria-label="اللوحة">${range(9).map(i=>`<button class="stamp-cell" type="button" data-stamp-pos="${i}"></button>`).join('')}</div><div class="stamp-tools" role="group" aria-label="الاستيكرز">${icons.map((x,i)=>`<button data-stamp-tool="${i}">${pic(x)}<small>${STAMP_NAMES[x]}</small></button>`).join('')}<button data-stamp-tool="-1"><strong aria-hidden="true">×</strong><small>ممحاة</small></button></div><div class="batch-controls"><button class="pill soft" data-stamp-undo>تراجع</button><button class="pill soft" data-stamp-clear>امسح اللوحة</button></div><p class="stamp-status sub" role="status"></p><p class="studio-prompt">${pic(icon)} ${prompt}</p></div></article>`);
 const buttons=[...root.querySelectorAll('[data-stamp-pos]')],tools=[...root.querySelectorAll('[data-stamp-tool]')],undo=root.querySelector('[data-stamp-undo]'),clear=root.querySelector('[data-stamp-clear]'),status=root.querySelector('.stamp-status');
 function paint(){buttons.forEach((b,i)=>{const x=placed[i];b.innerHTML=x?pic(x):'<span aria-hidden="true">+</span>';b.setAttribute('aria-label',`خانة ${ar(i+1)}: ${x?STAMP_NAMES[x]:'فاضية'}`);b.classList.toggle('filled',Boolean(x));});tools.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.stampTool===selected)));undo.disabled=past.length===0;clear.disabled=placed.every(x=>x===null);activityWrite(saveId,{cells:placed});}
 function change(next,msg){if(past.length===40)past.shift();past.push(placed);placed=next;status.textContent=msg;paint();}
 tools.forEach(b=>b.onclick=()=>{selected=+b.dataset.stampTool;paint();});buttons.forEach((b,i)=>b.onclick=()=>{const item=selected<0?null:icons[selected];if(placed[i]===item)return;change(placed.map((x,j)=>i===j?item:x),item?`اتحطّ استيكر ${STAMP_NAMES[item]}.`:'الاستيكر اتمسح.');});undo.onclick=()=>{if(!past.length)return;placed=past.pop();status.textContent='رجّعنا اللوحة خطوة.';paint();};clear.onclick=()=>change(Array(9).fill(null),'اللوحة بقت فاضية.');paint();
}


;

'use strict';
const MOVEMENT=[
 {id:'little-rain',title:'مطرة على الركبة',icon:'🌧️',tone:2,parts:[['💧','خبّط بصباع واحد برفق على ركبتك.'],['✋','جرّب أكتر من صباع، كأنّ المطر زاد.'],['☁️','وقّف إيدك خالص. هديت السما.']]},
 {id:'open-flower',title:'وردة في إيدك',icon:'🌷',tone:0,parts:[['🌱','اقفل إيدك براحة، كأنّ فيها بذرة.'],['🌷','افتح صوابعك واحدة واحدة. الوردة بتفتح.'],['☀️','ميل الوردة ناحية الشمس من غير ما تشدّ إيدك.']]},
 {id:'turtle-shell',title:'السُلحفاة بتبُصّ',icon:'🐢',tone:2,parts:[['🐢','خلّي قبضة إيدك صدفة السلحفاة.'],['👋','طلّع الإبهام شوية. السلحفاة بتسلّم.'],['🐢','خبّي الإبهام جوّه إيدك تاني براحة.']]},
 {id:'tiny-bird',title:'جناحات عصفور صغير',icon:'🐦',tone:5,parts:[['🐦','افتح إيدينك قريب من صدرك.'],['🍃','حرّك كفوفك مرة أو اتنين، زي جناحين صغيرين.'],['🌳','ريّح إيدينك على رجلك. العصفور وقف على الشجرة.']]},
 {id:'soft-drum',title:'طبلة بهدوء',icon:'🥁',tone:4,parts:[['✋','حطّ كفّك على ركبتك.'],['🥁','طبّطِب كفّ واحد، وبعدين التاني.'],['🌙','وقّف الطبلة شوية. تقدر تسمع الدنيا هديت؟']]},
 {id:'butterfly-trail',title:'فراشة بتطير',icon:'🦋',tone:5,parts:[['🌸','حُطّ إصبعك في الهوا قدّامك قريب من صدرك.'],['🦋','ارسم دايرة صغيرة في الهوا بطرف صباعك.'],['🌷','نزّل إصبعك براحة، كأنّ الفراشة حطّت على الوردة.']]},
 {id:'quiet-boat',title:'مركب في إيدينا',icon:'⛵',tone:2,parts:[['⛵','قرّب كفوفك من بعض على شكل طبق صغير.'],['🌊','ميل كفوفك شمال سنة، وبعدين يمين سنة.'],['🌙','ثبّت المركب. البحر هدي.']]},
 {id:'smile-signal',title:'وشّ بيقول أهلاً',icon:'🙂',tone:3,parts:[['👁️','بُصّ ناحية حدّ معاك لو حابب، أو قدّامك.'],['🙂','اعمل ابتسامة صغيرة، أو سلّم بإيدك.'],['👋','سيب حدّ جنبك يختار سلام جديد وتقدر تقلّده.']]},
 {id:'soft-wind',title:'نسمة على الكفّ',icon:'🍃',tone:2,parts:[['✋','طلّع كفّك قدّامك براحة.'],['🍃','حرّك الكفّ التاني فوقها زي هوا خفيف.'],['🪶','خلّي النسمة تبطّأ وبعدين استريح.']]},
 {id:'hands-books',title:'الكتاب بيفتح',icon:'📚',tone:4,parts:[['📘','قرّب كفوفك من بعض كأنّهم غلاف كتاب.'],['📚','افتح الكفوف براحة كأنّك بتفتح الكتاب.'],['✨','قول أو أشِر لحاجة خيالية شفتها جوّه.']]},
 {id:'cloud-waves',title:'سحابة راجعة للبيت',icon:'☁️',tone:5,parts:[['☁️','اعمل نصّ دايرة بكفّك في الهوا.'],['👋','لوّح للسحابة كأنّها ماشية بعيد.'],['🌙','نزّل إيدك وارتح. السحابة راحت تنام.']]},
 {id:'little-owl',title:'بومة هادية',icon:'🦉',tone:4,parts:[['🦉','غمّض عين واحدة لو مرتاح، أو ارمش بعينين.'],['🌙','بُصّ حوالينك براحة من غير حركة كبيرة.'],['🌟','ورّي حدّ جنبك حاجة صغيرة شفتها.']]}
];
function movement(){setMain(`<div class="page-head"><span class="badge">${pic('👋')} ${ar(MOVEMENT.length)} فكرة للّعب سوا</span><h1>إيدينا بتلعب</h1><p class="sub">حركات صغيرة وإنت قاعد. حدّ كبير ممكن يقرا أو يعمل الحركة معاك. دوس «اللي بعده» لما تبقى جاهز.</p></div><div class="activity-grid">${MOVEMENT.map(a=>`<button class="activity-card" data-to="movement/${a.id}"><span class="sign tones-${a.tone}">${pic(a.icon)}</span><strong>${a.title}</strong><span class="sub">حركة صغيرة، خطوة خطوة</span></button>`).join('')}</div>`);}
function showMovement(a){const saveId='movement/'+a.id;let step=validIndex(activityRead(saveId).step,a.parts.length+1);
 setMain(`<article class="studio-wrap">${back('movement','إيدينا بتلعب')}<h1>${a.title}</h1><div class="move-workspace"></div></article>`);
 const box=root.querySelector('.move-workspace');function paint(focus=false){activityWrite(saveId,{step});const done=step>=a.parts.length;
  box.innerHTML=`<div class="move-stage move-tint-${a.tone}" aria-hidden="true"><span class="move-orbit"></span><span class="move-icon">${pic(done?a.icon:a.parts[step][0])}</span></div><div class="move-dots" aria-hidden="true">${a.parts.map((_,i)=>`<span class="${i<step?'finished':i===step?'now':''}"></span>`).join('')}</div><div class="move-panel">${done?`<h2 tabindex="-1">برافو، خلّصنا!</h2><p>تقدر تعيدها، أو تسيب الشاشة وتجرّبها مع حدّ جنبك.</p><button class="pill" data-move-reset>نعملها تاني</button>`:`<p class="sub">خطوة ${ar(step+1)} من ${ar(a.parts.length)}</p><h2 tabindex="-1">${a.parts[step][1]}</h2><div class="batch-controls"><button class="pill" data-move-next>${step===a.parts.length-1?'خلّصنا':'الحركة اللي بعدها'}</button>${step?'<button class="pill soft" data-move-back>ارجع خطوة</button>':''}</div>`}</div>`;
  const next=box.querySelector('[data-move-next]'),prev=box.querySelector('[data-move-back]'),reset=box.querySelector('[data-move-reset]');if(next)next.onclick=()=>{step++;paint(true);};if(prev)prev.onclick=()=>{step--;paint(true);};if(reset)reset.onclick=()=>{step=0;paint(true);};if(focus)box.querySelector('h2').focus({preventScroll:true});
 }paint();
}


;

'use strict';
// Twelve authored, offline seek-and-find scenes. Each clue and reveal is specific to its scene.
const TRAILS=[
 {id:'garden',title:'مشوار الجنينة',icon:'🌷',land:'meadow',items:[['🌷','وردة','دوّر على حاجة لها ورق وردي.','الوردة عند السور.'],['🦋','فراشة','مين عندها جناحين ملوّنين؟','الفراشة طايرة فوق الزرع.'],['🐢','سلحفاة','مين شايلة الصدفة على ظهرها؟','السلحفاة ماشية على التراب.']],decoys:[['🌳','شجرة'],['🐦','عصفور'],['🍄','عُشّ غراب']],pos:[3,0,4,2,1,5],question:'إيه حابب تزرع لو كان عندك جنينة؟'},
 {id:'bakery',title:'الفُرن الصغير',icon:'🥐',land:'inside',items:[['🍞','عيش','إيه اللي اتخبز عشان نعمل ساندوتش؟','لقينا العيش على الرّف.'],['🥄','معلقة','لقّي حاجة صغيرة نقدر نقلّب بيها.','المعلقة جنب الطبق.'],['🍎','تفاحة','دوّر على الفاكهة الحمرا.','التفاحة جنب الفرن.']],decoys:[['🧀','جبنة'],['🥐','كرواسون'],['📦','علبة']],pos:[2,4,3,0,1,5],question:'لو عملت ساندوتش خيالي، تحطّ جواه إيه؟'},
 {id:'beach',title:'على الرملة',icon:'🐚',land:'sand',items:[['🐚','صدفة','دوّر على صدفة جنب الشط.','الصدفة جنب الموج.'],['⛵','مركب شراع','إيه اللي طالع منه شراع فوق الميّه؟','المركب بعيد عن الرملة.'],['🦀','كابوريا','مين عندها مخلبين؟','الكابوريا على الشط.']],decoys:[['🐟','سمكة'],['☀️','شمس'],['⭐','نجمة رسمة']],pos:[4,1,5,2,0,3],question:'تقدر ترسم موجة بإصبعك في الهوا؟'},
 {id:'library',title:'المكتبة الهادية',icon:'📚',land:'inside',items:[['📘','كتاب أزرق','دوّر على كتاب مقفول بغلاف أزرق.','الكتاب الأزرق على الرّف.'],['🔖','علامة كتاب','لقّي الشريط اللي ممكن يعلّم لنا الصفحة.','علامة الكتاب بين الكتب.'],['🪑','كرسي','فين الحاجة اللي نقعد عليها عشان نقرا؟','الكرسي جنب الطرابيزة.']],decoys:[['📗','كتاب أخضر'],['💡','لمبة'],['🖼️','برواز']],pos:[0,1,4,2,3,5],question:'تحبّ تفتح كتاب عن البحر ولا عن السما؟'},
 {id:'night-camp',title:'ليلة قدّام الخيمة',icon:'⛺',land:'night',items:[['⛺','خيمة','إيه المكان الصغير اللي عامل زي مثلّث؟','الخيمة مفتوحة في الرسمة.'],['🌙','هلال','دوّر على شكل منوّر عامل زي القوس.','الهلال فوق الجبل.'],['🔦','كشّاف','فين الحاجة اللي نقدر نمسكها وننوّر بيها؟','الكشّاف على الأرض.']],decoys:[['🌲','شجرة'],['⭐','نجمة'],['👢','جزمة']],pos:[4,0,5,3,1,2],question:'لو بصّيت للسما من الخيمة، تحبّ تشوف إيه؟'},
 {id:'farm',title:'يوم عند الفلّاح',icon:'🌾',land:'meadow',items:[['🥕','جزرة','دوّر على خضار برتقاني له ورق من فوق.','الجزرة جنب الممرّ.'],['🐄','بقرة','لقّي الحيوان الكبير اللي عليه بُقع.','البقرة قدّام السور.'],['🐣','كتكوت خارج','مين لسه خارج من البيضة؟','الكتكوت تحت عند الزرع.']],decoys:[['🍅','طماطم'],['🐑','خروف'],['🌽','ذرة']],pos:[3,2,5,4,1,0],question:'قول أو قلّد صوت واحد من الحيوانات اللي في الرسمة.'},
 {id:'weather',title:'السما بعد المطرة',icon:'🌈',land:'sky',items:[['🌈','قوس قزح','دوّر على قوس بألوان كتير.','قوس قزح فوق السحاب.'],['☂️','شمسيّة','إيه اللي نحطّه فوق راسنا عشان المطر؟','الشمسيّة مفتوحة.'],['💧','نقطة ميّه','فين نقطة الميّه اللي شكلها زي دمعة؟','نقطة الميّه نازلة ناحية الأرض.']],decoys:[['🌤️','شمس وسحابة'],['☁️','سحابة'],['🧢','كاب']],pos:[1,3,5,0,2,4],question:'أنهي لون في القوس عجبك؟'},
 {id:'shop',title:'جولة في سوق الفاكهة',icon:'🍉',land:'inside',items:[['🍉','حتّة بطّيخ','دوّر على فاكهة قصّينا منها مثلّث أحمر.','البطيخ على الرّف.'],['🍌','موز','إيه الفاكهة الصفرا اللي شكلها منحني؟','الموز على الرّف التاني.'],['🧺','سلّة','نحطّ الفاكهة في إيه عشان نشيلها؟','السلّة قدّام السوق.']],decoys:[['🍇','عنب'],['🍊','برتقان'],['🍓','فراولة']],pos:[1,2,5,4,3,0],question:'اختار فاكهتين تعمل منهم طبق ألوان.'},
 {id:'music-room',title:'أوضة الفرقة',icon:'🥁',land:'inside',items:[['🥁','طبلة','إيه الآلة اللي نطبّل عليها؟','الطبلة جنب المسرح.'],['🎺','ترومبيت','فين الآلة الدهبي اللي بننفخ فيها؟','الترومبيت على الرّف.'],['🎸','جيتار','دوّر على آلة فيها أوتار ورقبة طويلة.','الجيتار مستنّي العازف.']],decoys:[['🎹','بيانو'],['🎤','ميكروفون'],['🎵','علامة نغمة']],pos:[3,0,5,1,2,4],question:'تحبّ تبدأ الفرقة بدقّة صُغيرة ولا نغمة طويلة؟'},
 {id:'space',title:'شُبّاك في سفينة الفضا',icon:'🚀',land:'space',items:[['🚀','صاروخ','دوّر على المركبة اللي وراها شعلة.','الصاروخ ظاهر من الشُبّاك.'],['🪐','كوكب بحلقة','مين حواليه حلقة زي الطوق؟','الكوكب ظاهر على يمين الشُبّاك.'],['🌍','الأرض','دوّر على الكوكب الأزرق والأخضر في الرسمة.','الأرض باينة من الشُبّاك.']],decoys:[['🌙','هلال'],['⭐','نجمة'],['☄️','مذنّب']],pos:[4,2,3,0,1,5],question:'لو ينفع ترسم علامة لسفينتك، تختار شكل إيه؟'},
 {id:'snow',title:'حديقة في التلج',icon:'⛄',land:'snow',items:[['⛄','رجل تلج','مين جسمه كور تلج؟','رجل التلج جنب الطريق.'],['🧣','كوفية','فين القماشة الطويلة اللي على الرقبة؟','الكوفية فوق السور.'],['🛷','زلّاجة','إيه اللي ممكن يزحلق على التلج؟','الزلّاجة تحت التل.']],decoys:[['🌲','شجرة'],['❄️','ندفة'],['🧤','قفّازات']],pos:[4,2,3,1,0,5],question:'لو عملت رجل تلج في رسمة، تحبّ تلوّن الكوفية بإيه؟'},
 {id:'toy-room',title:'الألعاب قبل ترتيبها',icon:'🧸',land:'inside',items:[['🧸','دبدوب','دوّر على لعبة ليها ودنين مدوّرين.','الدبدوب عند طرف السجادة.'],['🧩','قطعة بازل','إيه القطعة اللي فيها أطراف بتدخل في بعض؟','قطعة البازل جنب العلبة.'],['🚂','قطر لعبة','لقّي اللعبة اللي بتمشي على سِكّة.','القطر على السجّادة.']],decoys:[['🪁','طيّارة ورق'],['🎈','بالونة'],['⚽','كورة']],pos:[3,1,4,0,2,5],question:'لو هترتّب لعبك، هتبدأ بأنهي حاجة؟'}
];
const TRAIL_PALETTE={meadow:['#d9f3f6','#a2d6a1','#83c298','#e8c68e'],inside:['#fff1d5','#f3d8ea','#d9b6a9','#f5cc91'],sand:['#d9f0fd','#93d8e7','#f8de9b','#f9e9b9'],space:['#c0d3f2','#737fbd','#a8b8e2','#d9e1fa'],night:['#d8ddf8','#b6b7e9','#a9b2dc','#9ba6d1'],sky:['#d6ebfd','#ebf6ff','#b4d7ed','#c9e4f7'],snow:['#d9ecfb','#ebf7fc','#f3faff','#c3dfe7']};
function trailBackdrop(land){const [top,middle,bottom,path]=TRAIL_PALETTE[land];const env={
 inside:`<rect width="360" height="230" fill="${top}"/><path d="M0 160h360v70H0" fill="${bottom}"/><path d="M0 68h360v85H0" fill="${middle}"/><path d="M0 104h360M0 154h360" stroke="${path}" stroke-width="7"/><path d="M121 195h109l41 35H83z" fill="${path}"/>`,
 sand:`<rect width="360" height="230" fill="${top}"/><path d="M0 70Q150 47 360 82V190H0" fill="${middle}"/><path d="M0 150Q150 174 360 130V230H0Z" fill="${bottom}"/><path d="M0 150Q150 174 360 130" fill="none" stroke="${path}" stroke-width="9"/>`,
 sky:`<rect width="360" height="230" fill="${top}"/><path d="M0 127Q55 66 120 130T240 132T360 102V161H0Z" fill="${middle}"/><path d="M0 187Q120 178 190 209T360 179V230H0Z" fill="${bottom}"/>`,
 space:`<rect width="360" height="230" fill="${top}"/><ellipse cx="180" cy="114" rx="171" ry="109" fill="${middle}" stroke="${bottom}" stroke-width="8"/><g fill="${path}"><circle cx="36" cy="91" r="2"/><circle cx="120" cy="22" r="2"/><circle cx="129" cy="84" r="2.5"/><circle cx="233" cy="42" r="2"/><circle cx="233" cy="129" r="2.5"/><circle cx="333" cy="97" r="2"/><circle cx="89" cy="117" r="2"/><circle cx="312" cy="140" r="2"/><circle cx="193" cy="204" r="2.5"/></g>`,
 night:`<rect width="360" height="230" fill="${top}"/><path d="M0 175l76-61 54 59 58-88 65 88 52-45 55 49v53H0" fill="${middle}"/><path d="M0 198Q119 167 224 195T360 180V230H0Z" fill="${bottom}"/><g fill="white" opacity=".75"><circle cx="33" cy="28" r="3"/><circle cx="132" cy="29" r="3"/><circle cx="249" cy="57" r="3"/><circle cx="291" cy="22" r="3"/></g>`,
 snow:`<rect width="360" height="230" fill="${top}"/><path d="M0 163L70 104l50 51 75-81 61 81 45-41 59 46v70H0z" fill="${middle}"/><path d="M0 178q180-33 360 11v41H0" fill="${bottom}"/><path d="M12 230q186-74 349-35" fill="none" stroke="${path}" stroke-width="14"/>`,
 meadow:`<rect width="360" height="230" fill="${top}"/><path d="M0 134Q110 71 217 142T360 128V230H0" fill="${middle}"/><path d="M0 161Q186 138 360 177V230H0" fill="${bottom}"/><path d="M60 230Q100 205 186 194t80-35" fill="none" stroke="${path}" stroke-width="13"/>`};return `<svg viewBox="0 0 360 230" preserveAspectRatio="none" aria-hidden="true">${env[land]}</svg>`;}
const TRAIL_POS=[[22,28],[50,20],[80,36],[21,72],[51,76],[79,73]];
function trails(){setMain(`<div class="page-head"><span class="badge">${pic('🗺️')} ${ar(TRAILS.length)} مشوار بالصور</span><h1>مشاوير صغيرة</h1><p class="sub">دوّر على تلات حاجات في كل رسمة. حدّ كبير ممكن يقرا السؤال وإنت تشير للحاجة اللي لقيتها.</p></div><div class="activity-grid">${TRAILS.map((x,i)=>`<button class="activity-card" data-to="trails/${x.id}"><span class="sign tones-${i%6}" aria-hidden="true">${pic(x.icon)}</span><strong>${x.title}</strong><span class="sub">٣ حاجات تدور عليهم</span></button>`).join('')}</div>`);}
function showTrail(a){const saveId='trails/'+a.id;let step=validIndex(activityRead(saveId).step,a.items.length+1);
 const all=[...a.items,...a.decoys];
 setMain(`<article class="studio-wrap trail-wrap">${back('trails','مشاوير صغيرة')}<h1>${a.title}</h1><div class="trail-work"></div></article>`);
 const work=root.querySelector('.trail-work');
 function paint(){activityWrite(saveId,{step});const done=step===a.items.length,now=a.items[step];work.innerHTML=`<div class="trail-scene">${trailBackdrop(a.land)}${all.map(([icon,label],i)=>{const [x,y]=TRAIL_POS[a.pos[i]];return `<button type="button" class="trail-object ${i<step?'trail-found':''}" style="--tx:${x}%;--ty:${y}%" data-trail-object="${i}" aria-label="${label}${i<step?'، لقيناها':''}" ${i<step||done?'disabled':''}>${pic(icon)}${i<step?'<span class="trail-check" aria-hidden="true">✓</span>':''}</button>`;}).join('')}</div><div class="trail-panel"><p class="sub">لقيت ${ar(step)} من ${ar(a.items.length)}</p><h2 tabindex="-1">${done?'برافو، لقيتهم كلّهم!':now[2]}</h2>${step?`<p class="trail-reveal">${a.items[step-1][3]}</p>`:''}<p class="trail-status sub" role="status"></p>${done?`<p>${a.question}</p><button class="pill" data-trail-reset>ندور تاني</button>`:`<button class="pill soft" data-trail-hint>ممكن تلميح؟</button>`}</div>`;
  const status=work.querySelector('.trail-status'),reset=work.querySelector('[data-trail-reset]'),hint=work.querySelector('[data-trail-hint]');
  work.querySelectorAll('[data-trail-object]').forEach(b=>b.onclick=()=>{if(+b.dataset.trailObject===step){step++;paint();work.querySelector('h2').focus({preventScroll:true});}else{status.textContent='دي حاجة تانية. بُصّ في الرسمة تاني.';}});
  if(hint)hint.onclick=()=>{status.textContent=`دوّر على: ${now[1]}.`;work.querySelector(`[data-trail-object="${step}"]`).classList.add('trail-hint');};
  if(reset)reset.onclick=()=>{step=0;paint();work.querySelector('h2').focus({preventScroll:true});};
 }paint();
}


;

'use strict';
const NOTICING=[
 ['three-yellows','درجات الأصفر','🎨','ألوان','بُصّ على الدواير التلاتة. شاور على الأصفر الفاتح والأصفر الغامق.','لو اللون اللي في النص كان لون أكلة، هيبقى لون إيه؟'],
 ['shadow-corners','الضِلّ الصغير','☁️','نور','شاور على ناحية من الصورة فيها نور وناحية أغمق. وبُصّ حواليك على حيطة قريبة.','فين تقدر تشوف الضِلّ دلوقتي؟ لو متشوفوش، اختار مكان تحب تدور عليه.'],
 ['two-sounds','صوت قريب وصوت بعيد','👂','صوت','اسمع حواليك من غير ما تغمّض عينك. شاور قريب لو سمعت صوت جنبك، وبعيد لو سمعت صوت من برّه.','إيه أول صوت أخدت بالك منه؟ ينفع تقول إنك مسمعتش صوت.'],
 ['soft-fold','خطوط في القماش','🧦','ملمس','بُصّ في الرسمة على الخطوط اللي ماشية جنب بعض. لو جنبك هدوم على قدّك، بصّ للقماشة من قريب.','الخطوط مستقيمة، ولا فيها لفّة؟'],
 ['round-and-square','داير ولا فيه ركن؟','🔷','أشكال','قارن الدايرة والمربّع في الرسمة، وتتبع كل شكل بصباعك في الهوا.','تفتكر فين في الأوضة شكل تقدر تلاقي فيه أربع زوايا؟'],
 ['far-close','قريب وبعيد','🌳','مكان','لاحظ الشجرة الصغيرة والكرسي الكبير في الرسمة. شاور أقرب حاجة لصاحب الصورة.','من مكانك، إيه أول حاجة تقدر تشاور عليها؟ وإيه أبعد حاجة باينة؟'],
 ['window-sky','حتّة من السما','☀️','نور','تخيّل الصورة شُبّاك. بُصّ على ناحية السما المرسومة ونقّط في الهوا في مكان لون لفت نظرك.','لو تقدر تشوف السما من مكانك من غير ما تقوم، لونها شبه الرسمة ولا مختلف؟'],
 ['paper-tap','صوت الخَبطة','🥁','صوت','لو عايز، اسمع حدّ كبير بيطبّطب برفق مرة على جنبه ومرة على مخدّة، من مكانكم. أو تخيّل الصوتين.','أنهي نغمة شكلها أهدى؟ ينفع تكون الاتنين شبه بعض.'],
 ['half-mark','ورقة بنصّين','🍃','أشكال','بُصّ على خط نصّ الورقة. عدّ كام خطّ صغير في كل ناحية.','تقدر تلاقي حاجة تانية في الرسمة شكلها مختلف عن الورقة؟'],
 ['surface-dots','ملمس بالنظر','✨','ملمس','الرسمة فيها سطح منقّط وسطح خطوطه طويلة. قارنهم بعينك وبس.','أنهي واحد تتخيّل تحسّ عليه بنُتوءات أكتر؟ ليه؟'],
 ['follow-a-line','الخط بيلفّ فين؟','🪁','مكان','اتتبّع كل خطّ من تحت لحدّ الطيّارة بتاعته. واحد متقطّع والتاني متّصل.','الخطّين اتقابلوا فين في الصورة؟'],
 ['first-last-color','أول لون وآخر لون','🌈','ألوان','امشِ بعينك على الشريط، من علامة البداية الخضرا لحد المربّع اللي فوق.','إيه أول لون شفته وإيه آخر لون؟ تقدر تحكي عن لون في النص؟']
].map(([id,title,icon,tag,activity,prompt],i)=>({id,title,icon,tag,activity,prompt,tone:i%6}));
const NOTE_ART=[
 '<circle cx="85" cy="70" r="42" fill="#fff0a5"/><circle cx="180" cy="70" r="42" fill="#ffcb59"/><circle cx="275" cy="70" r="42" fill="#c78226"/>',
 '<path d="M160 29h48v83h-48z" fill="#9e70c0"/><path d="M159 112h49l47 23H204z" fill="#65396c" opacity=".28"/><path d="M41 33h74M49 54h71M63 73h60" stroke="#f4bb49" stroke-width="5"/>',
 '<circle cx="110" cy="72" r="36" fill="#d1b9f2"/><circle cx="110" cy="72" r="20" fill="#a382cd"/><circle cx="110" cy="72" r="7" fill="#694786"/><path d="M199 73h104m-44-20 42 20-42 20" fill="none" stroke="#81ab9e" stroke-width="6"/>',
 '<path d="M88 35q60 20 130-9l61 68q-78 36-168 7z" fill="#f8b8ce"/><path d="M102 57q64 13 129-14m-124 29q65 16 136-14m-130 30q67 14 145-16" fill="none" stroke="#a65786" stroke-width="3"/>',
 '<circle cx="107" cy="70" r="44" fill="#9ad7cc"/><rect x="205" y="26" height="88" width="88" fill="#e3a6dc"/>',
 '<path d="M212 84q-11-24 8-35 25-3 36 10 10 15-7 26z" fill="#7baf8f"/><path d="M237 85v21M90 90v39m66-40v39m-67-38h67l-4-34H94z" fill="#ffb18e" stroke="#984d64" stroke-width="4"/>',
 '<rect x="88" y="20" width="184" height="104" rx="13" fill="#a9ddf3" stroke="#826397" stroke-width="5"/><circle cx="214" cy="53" r="14" fill="#ffc761"/><path d="M111 96h53q9-12-1-17-4-11-18-9-7-6-14 4-16-1-20 22" fill="#fff9ed"/><path d="M180 21v102" stroke="#826397" stroke-width="5"/>',
 '<path d="M194 76q27-19 75-8l12 31q-46 16-88 2z" fill="#b3d1ed"/><path d="M82 101q-9-20 9-40l23-19q9-7 13 4-6 11-14 21l27-14q14-9 15 3l-12 11 15-1q5 10-6 14l-13 5q12 4 7 13-32 22-64 3z" fill="#f5bca0"/><path d="M167 37v17m18-11-9 15" stroke="#9263a9" stroke-width="4"/>',
 '<path d="M108 111Q104 35 238 28q-11 111-130 83" fill="#a8d59e"/><path d="M103 117l115-74m-92 53 6-29m17 14 13-34m13 18 20-28m-68 59 37 6m-10-26 39 8m-10-26 33 9" fill="none" stroke="#4b7756" stroke-width="4"/><circle cx="263" cy="96" r="9" fill="#eaa268"/>',
 '<rect x="79" y="33" width="87" height="78" rx="12" fill="#f9d0e2"/><rect x="195" y="33" width="87" height="78" rx="12" fill="#bce5d7"/><path d="M100 53h.1m22 0h.1m22 0h.1m-44 18h.1m22 0h.1m22 0h.1m-44 18h.1m22 0h.1m22 0h.1M211 55h53m-53 16h53m-53 16h53" fill="none" stroke="#6f5485" stroke-width="6" stroke-linecap="round"/>',
 '<path d="M55 119Q148 68 270 49" fill="none" stroke="#986bbc" stroke-dasharray="8 6" stroke-width="4"/><path d="M55 104q93 10 147-65" fill="none" stroke="#538b7e" stroke-width="4"/><path d="m197 32 30-23 15 33-34 14z" fill="#b0dfd8"/><path d="m260 45 27-22 16 25-26 25z" fill="#eec2f1"/>',
 '<path d="M67 104h45" stroke="#62ad86" stroke-width="26"/><path d="M112 104h55" stroke="#f8b374" stroke-width="26"/><path d="M167 104q60-3 66-40" stroke="#f2a5c7" stroke-width="26" fill="none"/><path d="M233 64v-26" stroke="#aa8bd6" stroke-width="26"/><rect x="218" y="21" width="30" height="30" rx="3" fill="#7861a9"/><circle cx="64" cy="104" r="14" fill="#327655"/>',
];
const NOTE_ALT=['تلات دواير: الشمال أصفر فاتح، والوسط أصفر ذهبي، واليمين أصفر غامق.','مستطيل طويل وعلى يمينه ضلّ نازل للأرض.','دواير جوا بعضها وسهم بيشاور بعيد.','قماشة عليها خطوط منحنية.','دايرة جنب مربّع.','كرسي كبير في المقدّمة وشجرة صغيرة وراه.','شبّاك نصّين: سحابة شمال والشمس يمين.','إيد جنب مخدّة.','ورقة بخط في النص وست خطوط أصغر، ودايرة صغيرة.','مربّع عليه نقط ومربّع تاني عليه خطوط.','خط أخضر متّصل وخط بنفسجي متقطّع، وكل واحد بينتهي بطيّارة ورق.','شريط بيبدأ بدايرة خضرا، بعدها برتقالي فاتح وبعدين وردي، وفي آخره مربّع بنفسجي.'];
function noteImage(i,detail=false){return `<svg viewBox="0 0 360 144" class="noticing-art" ${detail?`role="img" aria-label="${esc(NOTE_ALT[i])}"`:'aria-hidden="true"'}><rect x="3" y="3" width="354" height="138" rx="20" fill="#f9ecff"/>${NOTE_ART[i]}</svg>`;}
function noticing(){setMain(`<div class="page-head"><span class="badge">${pic('✨')} ${ar(NOTICING.length)} لحظة ملاحظة</span><h1>بُصّ واسمع</h1><p class="sub">بُصّ على الرسمة، وجرّب تلاحظ حاجة حواليك وإنت قاعد. مفيش إجابة صح وغلط. حدّ كبير يقدر يقرا لك.</p></div><div class="activity-grid">${NOTICING.map((x,i)=>`<button class="activity-card" data-to="noticing/${x.id}">${noteImage(i)}<strong>${x.title}</strong><span class="sub">${x.tag}</span></button>`).join('')}</div>`);}
function showNoticing(a){const i=NOTICING.indexOf(a);setMain(`<article class="studio-wrap noticing-wrap">${back('noticing','بُصّ واسمع')}<span class="badge">${esc(a.tag)}</span><h1>${esc(a.title)}</h1>${noteImage(i,true)}<div class="noticing-card"><h2>جرّب ملاحظة</h2><p>${esc(a.activity)}</p><button class="pill soft" aria-expanded="false" aria-controls="notice-prompt" data-note-prompt>إيه اللي لاحظته؟</button><p id="notice-prompt" hidden>${esc(a.prompt)}</p></div><div class="batch-controls">${i<NOTICING.length-1?btn('لحظة تانية',`noticing/${NOTICING[i+1].id}`):btn('كل اللحظات','noticing')}</div></article>`);const b=root.querySelector('[data-note-prompt]'),p=root.querySelector('#notice-prompt');b.onclick=()=>{p.hidden=!p.hidden;b.setAttribute('aria-expanded',String(!p.hidden));b.textContent=p.hidden?'إيه اللي لاحظته؟':'خبّي السؤال';};}


;

'use strict';
const WORKSHOP=[
 {id:'hinge',name:'الباب والمِفصَلَة',icon:'🏠',motion:'افتح الباب',reverse:'اقفل الباب',before:'الباب مقفول والمفصلة على طرفه.',after:'الباب اتحرّك حوالين المفصلة. المفصلة مكانها ثابت.',parts:[['الباب','دي الحتّة اللي اتفتحت واتقفلت.'],['المِفصَلَة','طرف الباب بيلفّ عندها وهو ثابت في الحيطة.']],art:'<path d="M78 20h174v108H78Z" fill="#ddcce9" stroke="#765388"/><g class="wp-move" style="--time:360ms;--origin:98px 75px;--motion:scaleX(.43)"><rect x="98" y="26" width="132" height="96" rx="5" fill="#eba78a" stroke="#8b5661"/><circle cx="204" cy="75" r="6" fill="#885b96" stroke="none"/></g><path d="M98 43v17m0 29v17" stroke="#5b4174" stroke-width="7"/>'},
 {id:'wheel',name:'العَجلة والمِحور',icon:'⚙️',motion:'لفّ العجلة',reverse:'رجّع العجلة',before:'العجلة شايلة الرسمة فوقها.',after:'العجلة لفّت حوالين النص. العلامة في العجلة غيّرت مكانها.',parts:[['العَجلة','الحافّة المدَوّرة بتلفّ.'],['المِحور','المِحور في المنتصف. العجلة بتلفّ حوالين مكانه.']],art:'<path d="M46 25h228v24H46z" fill="#edc68c" stroke="#90654b"/><path d="M161 48v62" stroke="#7b5889" stroke-width="8"/><g class="wp-move" style="--time:420ms;--origin:161px 92px;--motion:rotate(90deg)"><circle cx="161" cy="92" r="38" fill="#9cbadb" stroke="#5c4f83"/><path d="M129 92h64m-32-32v64" stroke="#e4f0f8" stroke-width="5"/><circle cx="161" cy="63" r="6" fill="#eaa2bf" stroke="none"/></g><circle cx="161" cy="92" r="8" fill="#774f8e" stroke="none"/>'},
 {id:'zipper',name:'السوستة والسِّنان',icon:'🧵',motion:'افتح السوستة',reverse:'اقفل السوستة',before:'السنان داخلة في بعض في الرسمة.',after:'العَرَبة نزلت، والسنان اللي فوقها اتفصلت.',parts:[['السِّنان','سنان الناحيتين بتمسك في بعض.'],['العَرَبة','دي الحتّة اللي بتتحرّك عشان تفصل السنان أو تقرّبهم.']],art:'<rect x="78" y="10" width="164" height="126" rx="21" fill="#edb9d2" stroke="#9a6791"/><path class="wp-fade" d="M153 22h14m-14 10h14m-14 10h14m-14 10h14m-14 10h14m-14 10h14m-14 10h14m-14 10h14m-14 10h14m-14 10h14" fill="none" stroke="#80588e" stroke-width="5"/><g class="wp-wake" opacity="0"><path d="M131 21q2 36 26 64m32-64q-2 36-26 64" fill="none" stroke="#634777" stroke-width="5" stroke-dasharray="4 5"/><path d="M156 100h8m-8 10h8m-8 10h8" stroke="#634777" stroke-width="5"/></g><g class="wp-move" style="--motion:translateY(64px)"><rect x="145" y="27" width="30" height="19" rx="5" fill="#f8d184" stroke="#88554b"/><circle cx="160" cy="38" r="4" fill="#845747" stroke="none"/></g>'},
 {id:'umbrella',name:'الشّمسيّة والضّلوع',icon:'☂️',motion:'افتح الشمسيّة',reverse:'اقفل الشمسيّة',before:'القماش والضلوع قريبين من العصاية.',after:'الضلوع بعدت عن العصاية وشدّت القماش، فبقى له شكل واسع.',parts:[['الضّلوع','دي عيدان خفيفة شايلة القماش من تحت.'],['القماش','القماش بيفرش لما الضلوع تتفتح.']],art:'<path d="M160 33v84q0 20 16 14 8-2 8-12" fill="none" stroke="#795486" stroke-width="5"/><g class="wp-fade"><path d="M160 30q-18 39-19 83l19-11 19 11q-1-44-19-83Z" fill="#bd96e2" stroke="#794f91"/></g><g class="wp-wake" opacity="0"><path d="M62 73q98-112 196 0-37-18-65 0-33-18-66 0-29-18-65 0Z" fill="#bd96e2" stroke="#794f91"/><path d="M160 24Q142 46 127 73m33-49q18 22 33 49" fill="none" stroke="#8356a1"/></g>'},
 {id:'bell',name:'الجرس والحَبّة اللي جوّه',icon:'🎵',motion:'ورّيني حركة الجرس',reverse:'رجّع الحَبّة',before:'الحبّة اللي جوّه متدلّية في النص.',after:'الحبّة قربت من الجنب. في الجرس الحقيقي لو خبطت فيه، الجرس بيرنّ. الرسم ده من غير صوت.',parts:[['جسم الجرس','الجسم بيرنّ لما حاجة تخبط فيه.'],['الحَبّة','الحتّة المعلّقة جوّه هي اللي بتلمس الجنب.']],art:'<path d="M110 111q14-19 13-42c0-54 74-54 74 0q-1 23 13 42z" fill="#ffdea0" stroke="#976749"/><g class="wp-move" style="--origin:160px 65px;--motion:rotate(-50deg)"><path d="M160 65v36" stroke="#866294" stroke-width="5"/><circle cx="160" cy="101" r="8" fill="#be8bc9" stroke="#89548b"/></g><path d="M109 111h102M155 20h10" stroke="#976749" stroke-width="5" stroke-linecap="round"/>'},
 {id:'spring',name:'الزُنبرُك بيتضغط',icon:'🌀',motion:'اضغط في الرسمة',reverse:'سيبه يرجع',before:'اللفات بينها مسافة.',after:'اللفات قربت من بعض. لو سبت الزنبرك، يرجع يتمدّد.',parts:[['اللّفّات','المعدن متلفّ زي الحلزون.'],['القاعدة','طرف الزنبرك التحتاني ثابت فوقها في الرسم.']],art:'<path d="M103 122h114" stroke="#8b658e" stroke-width="10" stroke-linecap="round"/><g class="wp-move" style="--origin:160px 119px;--motion:scaleY(.52)"><path d="M144 116c-50-8 82-10 34-21-90-7 81-10 1-23-91-5 79-13 0-24-72-3 51-13-6-19h-22" fill="none" stroke="#6c78bc" stroke-width="5" stroke-linecap="round"/><path d="M130 25h60" stroke="#c78ba9" stroke-width="6" stroke-linecap="round"/></g>'},
 {id:'pulley',name:'حَبْل وبَكرة',icon:'🎈',motion:'شدّ الحبل في الرسمة',reverse:'نزّل العَلَم',before:'العلم تحت، والحبل راكب على البَكرة.',after:'لما طرف الحبل التاني نزل، طرف العلم طلع. نفس الحبل بيتحرّك على البَكرة.',parts:[['البَكرة','دي عجلة صغيرة بتوجّه الحبل.'],['الحَبْل','كل طرف بيتحرّك في ناحية عكس الطرف التاني.']],art:'<circle cx="157" cy="45" r="26" fill="#a9c9e5" stroke="#5e5f91"/><path d="M130 43q0-24 27-24t27 24" fill="none" stroke="#865696" stroke-width="4"/><path class="wp-move" style="--origin:130px 43px;--motion:scaleY(.566)" d="M130 43v76" stroke="#865696" stroke-width="4"/><path class="wp-move" style="--origin:184px 43px;--motion:scaleY(1.303)" d="M184 43v66" stroke="#865696" stroke-width="4"/><g class="wp-move" style="--motion:translateY(-33px)"><path d="M129 118h-44v-29h44z" fill="#ee9db9" stroke="#9a6088"/></g><g class="wp-move" style="--motion:translateY(20px)"><circle cx="184" cy="108" r="6" fill="#9d78c5" stroke="none"/></g><circle cx="157" cy="45" r="5" fill="#5e5f91" stroke="none"/>'},
 {id:'fan',name:'المِروحة الورق',icon:'🌈',motion:'افتح المروحة',reverse:'اقفل المروحة',before:'الشرائح قريبة من بعض.',after:'الشرائح اتفرّقت. كلّها بتلفّ عند نفس النقطة تحت.',parts:[['الشّرايح','شرائح المروحة بتفرش ناحية اليمين والشمال.'],['نقطة الربط','الشرائح كلها بتتحرّك حوالين النقطة دي.']],art:'<g class="wp-move" style="--origin:160px 119px;--motion:rotate(-46deg)"><path d="M150 21h20l-8 98h-4z" fill="#e9b4d6" stroke="#935f91"/></g><g class="wp-move" style="--origin:160px 119px;--motion:rotate(-23deg)"><path d="M150 24h20l-8 95h-4z" fill="#a9e0d2" stroke="#5c9d9a"/></g><g class="wp-move" style="--origin:160px 119px;--motion:rotate(46deg)"><path d="M150 18h20l-8 101h-4z" fill="#f6be91" stroke="#98634b"/></g><g class="wp-move" style="--origin:160px 119px;--motion:rotate(24deg)"><path d="M150 22h20l-8 97h-4z" fill="#b6ccf4" stroke="#687caf"/></g><path d="M150 18h20l-8 101h-4z" fill="#fadd96" stroke="#98664e"/><circle cx="160" cy="118" r="4" fill="#85536c" stroke="none"/>'},
 {id:'swing',name:'الأُرجوحة بتتمرجح',icon:'☁️',motion:'ميل الأرجوحة',reverse:'رجّع الكرسي',before:'الكرسي تحت نقطة التعليق.',after:'الكرسي اتحرّك مع الحبل، ونقطة التعليق ما اتحركتش.',parts:[['الكُرسي','ده الجزء اللي راكب في آخر الحبل.'],['نقطة التعليق','مكان ربط الحبل في العارضة فوق.']],art:'<path d="M73 130 110 26h100l37 104M110 26h100" fill="none" stroke="#a289b5" stroke-width="6"/><g class="wp-move" style="--origin:160px 27px;--motion:rotate(-26deg)"><path d="M143 27v82m34-82v82" stroke="#6b5290" stroke-width="4"/><path d="M132 105h56v14h-56z" fill="#f3b885" stroke="#97634e"/></g><circle cx="160" cy="27" r="4" fill="#92649f" stroke="none"/>'},
 {id:'wedge',name:'إسفين تحت الباب',icon:'🔷',motion:'قرّب الإسفين',reverse:'بعّد الإسفين',before:'الإسفين بعيد عن الباب.',after:'الطرف الرفيع دخل تحت حافة الباب. الجزء السميك يمنع الباب يتحرّك في نفس الناحية.',parts:[['الطرف الرفيع','ده اللي يبدأ يدخل تحت الباب.'],['الطرف السميك','السمك بيزيد بالتدريج، فالإسفين بيثبّت الباب لو كان بالمقاس.']],art:'<path d="M65 118h190" stroke="#a483a2" stroke-width="4"/><rect x="84" y="18" width="58" height="85" rx="5" fill="#eea88e" stroke="#9b6155"/><circle cx="122" cy="59" r="6" fill="#9a6592" stroke="none"/><g class="wp-move" style="--motion:translateX(-44px)"><path d="M169 116l62-31v31Z" fill="#9fc9e9" stroke="#666797"/></g>'},
 {id:'spool',name:'بَكْرة خيط',icon:'🧵',motion:'اسحب الخيط في الرسمة',reverse:'لفّ الخيط تاني',before:'الخيط الملفوف ظاهر على البكرة.',after:'طرف الخيط بَعِد عن البكرة، وعلامة البكرة لفّت.',parts:[['البَكرة','دي ماسكة الخيط الملفوف حواليها.'],['طرف الخيط','لما الطرف يتسحب والبكرة تلفّ، يطلع خيط أكتر.']],art:'<path d="M63 114h196" stroke="#a78fb3" stroke-width="4"/><g class="wp-move" style="--origin:127px 73px;--motion:rotate(-65deg)"><circle cx="127" cy="73" r="41" fill="#edbfdc" stroke="#936197"/><circle cx="127" cy="73" r="31" fill="#bb92d5" stroke="#8b5995"/><path d="M114 53l24 40m-18-47 25 43m-38-30 24 42" stroke="#805593" stroke-width="3"/><circle cx="127" cy="73" r="8" fill="#edc8e2" stroke="#89588f"/></g><g class="wp-move" style="--origin:127px 107px;--motion:scaleX(2)"><path d="M128 107q35 0 65-21" fill="none" stroke="#805593" stroke-width="4" stroke-linecap="round"/></g>'},
 {id:'handle',name:'إيد الشّنطة بتطوّل',icon:'📦',motion:'طلّع الإيد',reverse:'نزّل الإيد',before:'الإيد قريبة من الشنطة.',after:'الأنبوبين الصغيرين طلعوا من الأنبوبين الكبار، فالإيد عليت.',parts:[['الأنبوبين الكبار','الكبار ثابتين جوا جسم الشنطة.'],['الأنبوبين الصغيرين','الصغيرين بيتزحلقوا جوا الكبار وفوقهم إيد الشنطة.']],art:'<path d="M118 66v50m84-50v50" stroke="#917397" stroke-width="8"/><g class="wp-move" style="--motion:translateY(-28px)"><path d="M123 94v-45q0-8 10-8h54q10 0 10 8v45" fill="none" stroke="#69619c" stroke-width="5"/><path d="M132 41h56" stroke="#aa7ebf" stroke-width="9" stroke-linecap="round"/></g><rect x="107" y="65" width="106" height="67" rx="10" fill="#f2be91" stroke="#996661"/><path d="M128 81v38m64-38v38" stroke="#c3877a" stroke-width="5"/>'}
];
function workArt(a,detail=false){return `<svg viewBox="0 0 320 146" class="workshop-art" ${detail?`role="img" aria-label="${esc(a.before)}"`:'aria-hidden="true"'}><rect x="2" y="2" width="316" height="142" rx="18" fill="#f7ebfc"/><g stroke-width="2.6" stroke-linejoin="round">${a.art}</g></svg>`;}
function workshop(){setMain(`<div class="page-head"><span class="badge">${pic('⚙️')} ${ar(WORKSHOP.length)} رسمة تتحرّك</span><h1>بتتحرّك إزّاي؟</h1><p class="sub">جرّب الحركة في الرسمة واتفرّج على الأجزاء. مش لازم تجرّب على أي حاجة في البيت.</p></div><div class="activity-grid">${WORKSHOP.map(a=>`<button class="activity-card" data-to="workshop/${a.id}">${workArt(a)}<strong>${a.name}</strong><span class="sub">شوف الحركة</span></button>`).join('')}</div>`);}
function showWorkshop(a){const i=WORKSHOP.indexOf(a),saveId='workshop/'+a.id,was=activityRead(saveId);let moved=was.moved===true,part=validIndex(was.part,a.parts.length,-1);
 setMain(`<article class="studio-wrap workshop-wrap">${back('workshop','بتتحرّك إزّاي؟')}<h1>${a.name}</h1><div class="workshop-figure" data-extended="false">${workArt(a,true)}</div><div class="batch-controls"><button class="pill" data-work-motion aria-pressed="false">${a.motion}</button></div><p class="workshop-status" role="status">${a.before}</p><div class="workshop-parts"><h2>أجزاء الرسمة</h2><div class="batch-controls">${a.parts.map(([name],j)=>`<button class="pill soft" data-work-part="${j}" aria-expanded="false" aria-controls="work-info">${name}</button>`).join('')}</div><p id="work-info" hidden></p></div><div class="batch-controls">${i<WORKSHOP.length-1?btn('رسمة تانية',`workshop/${WORKSHOP[i+1].id}`):btn('كل الرسومات','workshop')}</div></article>`);
 const fig=root.querySelector('.workshop-figure'),motion=root.querySelector('[data-work-motion]'),status=root.querySelector('.workshop-status'),info=root.querySelector('#work-info'),buttons=[...root.querySelectorAll('[data-work-part]')];
 function paint(){fig.dataset.extended=String(moved);motion.setAttribute('aria-pressed',String(moved));motion.textContent=moved?a.reverse:a.motion;status.textContent=moved?a.after:a.before;fig.firstElementChild.setAttribute('aria-label',status.textContent);for(const [k,key] of buttons.entries())key.setAttribute('aria-expanded',String(k===part));info.hidden=part<0;info.textContent=part<0?'':a.parts[part][1];activityWrite(saveId,{moved,part});}
 motion.onclick=()=>{moved=!moved;paint();};buttons.forEach((b,j)=>b.onclick=()=>{part=part===j?-1:j;paint();});paint();
}


;

'use strict';
const SOUNDSCAPES=[
 {id:'drops',title:'نُقط ميّه',ink:'#6a82bb',bg:'#e5efff',types:['نقط متباعدة','نقط قريبة'],desc:['أربع نُقط، كل نقطة لوحدها.','ستّ نُقط ورا بعض بسرعة.'],q:'أنهي واحدة شبه آخر نُقط بعد المطر؟',art:'<path d="M52 17c-10 14-13 18-13 24a13 13 0 0 0 26 0c0-6-4-11-13-24zm38 20c-8 11-10 15-10 19a10 10 0 0 0 20 0c0-4-2-8-10-19zm27-17c-5 7-7 11-7 14a7 7 0 0 0 14 0c0-3-2-7-7-14z" fill="#b4d8fb"/><path d="M24 70q10-5 20 0m62 7q10-5 20 0" fill="none"/>'},
 {id:'steps',title:'وِقع خطوات',ink:'#8070a6',bg:'#f0e8ff',types:['خطوات براحة','خطوات بسرعة'],desc:['دَبّة، وبعدين مسافة، وبعدين دَبّة.','نفس الدَبّة، لكن فواصلها أصغر.'],q:'لو حد بيتمشّى على مهله، تتخيّل الخطوات فيهم أنهي؟',art:'<path d="M35 67q-9-8-1-13l11-4 11-15q6-7 12 0l9 15q6 10-2 13l-28 8q-8 2-12-4zm59-19q-7-6-2-13l8-3 11-15q6-6 12 0l8 14q5 8-2 11l-26 9q-5 2-9-3z" fill="#c3b8ec"/><path d="M35 63q6 5 13 2l23-8m24-12q4 2 11 0l21-8" fill="none"/>'},
 {id:'window-knocks',title:'خَبْط عالشبّاك',ink:'#97678b',bg:'#fae9f0',types:['خبطة واحدة','خبطتين'],desc:['دفعة صوت واحدة وبعدها سُكوت.','دفعتين، بينهم سكتة قصيرة.'],q:'جرّب تقول الخبطات بـ«تُكّ» بصوت هادي. بينهم سكتة قدّ إيه؟',art:'<rect x="43" y="13" width="65" height="59" rx="6" fill="#bddded"/><path d="M75 14v58M44 42h63M36 75h79" fill="none"/><path d="M120 20l9-8m-6 17 13-4m-11 14 13 2" fill="none"/>'},
 {id:'paper-rustle',title:'خَشخَشة الورق',ink:'#99794e',bg:'#fff1d9',types:['ورقة واحدة','ورق ورا بعض'],desc:['خشخشة قصيرة بتبدأ وتخلص.','خشخشة على دفعات، زي تقليب ورق.'],q:'الخَشخَشة دي شبه الورق وهو بيتقلّب ولا صوت جسم بيخبط؟',art:'<path d="M49 18l59 4 7 53-61 2z" fill="#f7cfa5"/><path d="M42 13h54l-6 57H37Z" fill="#fffaf0"/><path d="M53 25h24m-25 10h29M50 45h17m39-30 5-6m7 12 8-3" fill="none"/>'},
 {id:'wind',title:'هَوا بين الورق',ink:'#568878',bg:'#e2f6e8',types:['هوا خفيف','دفعة هوا'],desc:['صوت ممتدّ بيخف شوية شوية.','الهوا بيعلى في النص ويرجع يهدى.'],q:'فين أعلى حتّة في الصوت التاني؟ بصّ على الرسم كمان.',art:'<path d="M21 48q25-17 53-5 24 10 45-6M39 63q23-9 45-2 20 6 40-3" fill="none"/><path d="M80 32q-16-10-3-22 9 12 3 22zm32 6q-13-11 0-21 8 12 0 21zm-58 6Q35 47 34 30q17 0 20 14z" fill="#a1d5b8"/>'},
 {id:'bird-phrase',title:'زَقزَقة عصفور',ink:'#5d819d',bg:'#e2f2f6',types:['زقزقة قصيرة','زقزقتين مختلفتين'],desc:['نغمة بتطلع بسرعة وتنزل مرة واحدة.','نداء وبعده نداء أعلى شوية.'],q:'أنهي صوت يخليك تتخيّل عصفور بيردّ على عصفور؟',art:'<path d="M32 67q38-12 93-6" fill="none"/><path d="M55 48 41 35q18-4 26 5 12-18 30-5l12 4-10 5q-3 16-28 12z" fill="#ffd28d"/><circle cx="91" cy="36" r="2" fill="#455773"/><path d="M130 19q-7-8-14-1m7-9-4 5m16-2-4 4" fill="none"/>'},
 {id:'soft-bell',title:'جَرس هادي',ink:'#8c678e',bg:'#f5e7f9',types:['رَنّة قصيرة','رَنّة ممدودة'],desc:['الرنّة بتخلص بسرعة.','صوت الرنّة يفضل موجود وبعدين يخفّ.'],q:'الجرس التاني سكت مرة واحدة ولا هدي واحدة واحدة؟',art:'<path d="M53 54q10-7 10-25a13 13 0 0 1 26 0q0 18 10 25zm13 1a10 10 0 0 0 20 0Z" fill="#f4cd83"/><path d="M44 28q-6 10-5 19m9-22q-3 6-4 14m65-8q4 8 4 17m5-22q6 12 5 24" fill="none"/>'},
 {id:'little-train',title:'صوت قطر اللعبة',ink:'#666dad',bg:'#e9e6ff',types:['القطر بطيء','القطر سرّع'],desc:['نفخات قليلة بينها سكتات.','النفخات بتقرب من بعض تدريجيًا.'],q:'في صوت القطر التاني، المسافة بين النفخات كبرت ولا صغرت؟',art:'<path d="M33 44h48V25h27v30h14v8H33z" fill="#b7aceb"/><path d="M47 43V31h14v12m24-12h17v11H85z" fill="#d5ecf9"/><circle cx="51" cy="66" r="8" fill="#f2b1c5"/><circle cx="96" cy="66" r="8" fill="#f2b1c5"/><path d="M54 24q15-8 5-13m12 7q12-6 8-11M25 76h104" fill="none"/>'},
 {id:'tiny-stream',title:'مَجرى ميّه صغير',ink:'#6088a8',bg:'#e7f4ff',types:['مجرى هادي','مجرى أسرع'],desc:['صوت ناعم وطويل وفيه فقاقيع قليلة.','نفس الخلفية مع فقاقيع أسرع.'],q:'الصوت هنا مستمر في الخلفية. فين الفرق لما تيجي الفقاقيع؟',art:'<path d="M24 54q19-16 41-2 22 14 44 0 12-7 21-4v24q-10-1-22 7-21 13-45 0-24-12-39 3z" fill="#a5d9ed"/><path d="M33 61q16-7 30 2t31 1m8 3q13-7 21-6" fill="none"/><circle cx="75" cy="31" r="6" fill="#fff"/><circle cx="94" cy="22" r="4" fill="#fff"/>'},
 {id:'owl-calls',title:'نداء بومة',ink:'#7e628c',bg:'#f3eafb',types:['نداء واحد','نداءين'],desc:['صوت غليظ قصير، وبعده هدوء.','صوتين غلاظ بينهم سكتة.'],q:'فرق صوت البومة عن زقزقة العصفور إيه؟',art:'<path d="M56 66q-10-15-2-33l-1-12 13 7h19l13-8-1 14q9 17-3 32z" fill="#d3b5e3"/><circle cx="66" cy="42" r="9" fill="#fff9e7"/><circle cx="87" cy="42" r="9" fill="#fff9e7"/><path d="M66 41v2m21-2v2m-15 8h9l-5 5zm-23 17h62" fill="none"/>'},
 {id:'tap-drum',title:'طَبلة صغيرة',ink:'#976475',bg:'#fceaf1',types:['دقّات زيّ بعض','دقّة أوضح'],desc:['ثلاث دقّات شدّتهم قريبة من بعض.','الدقّة اللي في النصّ أوضح شوية.'],q:'في الصوت التاني، أنهي دقّة أوضح؟ عدّ واحدة، اتنين، تلاتة.',art:'<path d="M45 34h64v25q-4 11-32 11t-32-11z" fill="#f4bfcc"/><ellipse cx="77" cy="34" rx="32" ry="11" fill="#fff6dd"/><path d="M50 47l11 16 16-16 16 16 11-16M52 19l16 10m35-12L89 28" fill="none"/>'},
 {id:'bouncing',title:'نَطّ الكورة',ink:'#8074a0',bg:'#eee8fa',types:['نَطّتين','نَطّات بتقرب'],desc:['نطة ونطة، وبينهم مسافة.','في الأول النطّات بعيدة، وبعدين بتقرب.'],q:'آخر النطّات في الصوت التاني أسرع ولا أبطأ من أولها؟',art:'<circle cx="57" cy="31" r="15" fill="#f6b3b9"/><path d="M43 30q13-7 27 0M55 16q-9 16 4 29M33 72h98M71 65q17-29 34 0 11-20 22-6" fill="none"/>'}
];
const SC_RATE=12000,SC_SECONDS=2.3;
function scPCM(id,v){
 const size=Math.floor(SC_RATE*SC_SECONDS),out=new Float32Array(size),turn=2*Math.PI;let seed=(1738+id.length*23+v*965)|0;
 const noise=()=>{seed=(Math.imul(1664525,seed)+1013904223)|0;return (seed>>>0)/2147483648-1;};
 function put(start,secs,voice,amp=.32){let lp=0,fast=0,phase=0;for(let i=0;i<Math.floor(secs*SC_RATE);i++){
  const j=Math.floor(start*SC_RATE)+i;if(j>=size)break;const t=i/SC_RATE,k=t/secs,exc=noise();lp+=.05*(exc-lp);fast+=.28*(exc-fast);const sample=voice(t,k,lp,fast,exc,()=>phase,d=>{phase+=d/SC_RATE;return phase;});
  out[j]+=amp*sample*Math.min(1,t/.013,(secs-t)/.018);
 }}
 const plain=(f,d=.12)=>(t,k)=>Math.sin(turn*f*t)*Math.exp(-t/d);
 const sweep=(dir,f,d)=>(t,k,lp,fast,exc,ph,add)=>Math.sin(turn*add(f+dir*Math.sin(Math.PI*k)*d))*(1-k)**1.2;
 const thud=(f)=>(t,k,lp,fast)=>Math.exp(-22*t)*(.62*Math.sin(turn*(f*t+2*k*(1-k)))+.38*fast);
 const list=(times,secs,voice,vol=.35)=>times.forEach((x,i)=>put(x,secs,voice(i),vol));
 switch(id){
 case 'drops':list(v?[.04,.37,.62,.89,1.16,1.39]:[.05,.57,1.11,1.67],.18,i=>sweep(-1,756+i*33,295));break;
 case 'steps':list(v?[.08,.36,.64,.92,1.20,1.48]:[.09,.66,1.28],.27,i=>thud(60+i%2*16),.37);break;
 case 'window-knocks':list(v?[.07,.53]:[.07],.22,i=>thud(186-i*15),.39);break;
 case 'paper-rustle':list(v?[.12,.57,1.06]:[.12],.48,()=> (t,k,lp,fast,exc)=>(fast*.6+exc*.35)*Math.sin(Math.PI*k)**1.4*(.68+.3*Math.sin(turn*19*t)),.39);break;
 case 'wind':put(.03,2.1,(t,k,lp,fast)=> (4*lp+.15*fast)*(v?(.12)+.85*Math.sin(Math.PI*k)**4:.49*(1-k)**.6),.42);break;
 case 'bird-phrase':list(v?[.1,.52]:[.1],.32,i=>sweep(1,820+i*189,850),.25);break;
 case 'soft-bell':put(.06,v?1.8:.35,(t)=> (plain(578,v?.5:.10)(t)+.22*plain(821,v?.34:.05)(t))*.7,.36);break;
 case 'little-train':list(v?[.04,.53,.94,1.27,1.52,1.71]:[.04,.63,1.28],.18,()=> (t,k,lp,fast)=>(2.9*lp+fast)*Math.sin(Math.PI*k),.39);break;
 case 'tiny-stream':put(0,2.22,(t,k,lp,fast)=>(lp*.42+fast*.27)*Math.sin(Math.PI*k)**.28,.37);list(v?[.15,.38,.51,.70,.93,1.06,1.28,1.52,1.73,1.91]:[.11,.68,1.23,1.7],.14,i=>sweep(1,222+i%5*58,235),.15);break;
 case 'owl-calls':list(v?[.07,.80]:[.07],.48,i=>sweep(-1,338-i*39,84),.29);break;
 case 'tap-drum':[.09,.55,1.03].forEach((at,i)=>put(at,.28,thud(100),v&&i===1?.49:.31));break;
 case 'bouncing':list(v?[.06,.71,1.16,1.48,1.69,1.85]:[.06,.77],.15,i=>thud(136+i*23),.32);break;
 }
 const peak=out.reduce((p,a)=>Math.max(p,Math.abs(a)),0),factor=peak>.48?.48/peak:1;for(let i=0;i<size;i++)out[i]*=factor;return out;
}
function scGraph(pcm,alt){const bars=range(48).map(i=>{let m=0;for(let j=Math.floor(i*pcm.length/48);j<Math.floor((i+1)*pcm.length/48);j++)m=Math.max(m,Math.abs(pcm[j]));const h=Math.max(2,Math.round(m*99));return `<rect x="${9+i*4.67}" y="${31-h/2}" width="2.7" rx="1.35" height="${h}" fill="currentColor"/>`;});return `<svg viewBox="0 0 240 62" role="img" aria-label="${alt}"><path d="M8 31h224" stroke="currentColor" opacity=".2"/>${bars.join('')}</svg>`;}
function scArt(a){return `<svg viewBox="0 0 152 90" class="soundscape-art" aria-hidden="true" fill="none" stroke="${a.ink}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><rect width="152" height="90" rx="13" fill="${a.bg}" stroke="none"/>${a.art}</svg>`;}
function soundscapes(){setMain(`<div class="page-head"><span class="badge">${pic('🎵')} اسمع أو بُصّ على شكل الصوت</span><h1>أصوات من حوالينا</h1><p class="sub">كل كارت فيه صوتين عملناهم عشان يشبهوا اللي بنسمعه. الأصوات مش تسجيلات، ومش هتشتغل من غير ما تدوس.</p></div><div class="activity-grid">${SOUNDSCAPES.map(a=>`<button class="activity-card discover-card" data-to="soundscapes/${a.id}">${scArt(a)}<strong>${a.title}</strong></button>`).join('')}</div>`);}
function showSoundscape(a){const i=SOUNDSCAPES.indexOf(a),all=a.types.map((_,v)=>scPCM(a.id,v));
 setMain(`<article class="game-wrap soundscape-wrap">${back('soundscapes','أصوات من حوالينا')}<h1>${a.title}</h1>${scArt(a)}<div class="soundscape-pair">${a.types.map((label,v)=>`<section class="soundscape-box" style="--sc-bg:${a.bg};--sc-ink:${a.ink}"><div class="soundscape-top"><strong>${label}</strong><button class="pill" data-sc-play="${v}" aria-label="اسمع ${label}" aria-pressed="false">اسمع</button></div>${scGraph(all[v],a.desc[v])}<p class="sub">${a.desc[v]}</p></section>`).join('')}</div><p class="sc-status sub" role="status"></p><details class="transcript"><summary>سؤال نحكي فيه سوا</summary><p>${a.q}</p></details><div class="batch-controls">${btn('صوت تاني',`soundscapes/${SOUNDSCAPES[(i+1)%SOUNDSCAPES.length].id}`)}</div></article>`);
 const buttons=[...root.querySelectorAll('[data-sc-play]')],status=root.querySelector('.sc-status');let source=null,seq=0,playing=-1,closed=false;const saveId='soundscapes/'+a.id,last=validIndex(activityRead(saveId).sound,a.types.length,-1);if(last>=0){status.textContent=`آخر صوت سمعته: ${a.types[last]}`;buttons[last].dataset.lastSound='1';}
 const display=(v)=>buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===v));b.setAttribute('aria-label',`${j===v?'وقّف':'اسمع'} ${a.types[j]}`);b.textContent=j===v?'وقّف':'اسمع';});
 function stop(){seq++;if(source){source.onended=null;try{source.stop();}catch{}source.disconnect();source.scGain?.disconnect();source=null;}playing=-1;display(-1);}
 buttons.forEach((b,v)=>b.onclick=async()=>{if(playing===v){stop();status.textContent='الصوت وقف.';return;}stop();const key=seq;playing=v;display(v);status.textContent='';try{
  const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('Audio unavailable');const ac=scPCM.audio ||= new C();if(ac.state==='suspended')await ac.resume();if(closed||key!==seq)return;
  const node=ac.createBufferSource(),gain=ac.createGain(),buffer=ac.createBuffer(1,all[v].length,SC_RATE);buffer.copyToChannel(all[v],0);node.buffer=buffer;gain.gain.value=.34;node.connect(gain).connect(ac.destination);node.scGain=gain;source=node;node.onended=()=>{gain.disconnect();if(key===seq){source=null;playing=-1;display(-1);status.textContent='الصوت خلص.';}};node.start();status.textContent=`شغّال: ${a.types[v]}`;buttons.forEach((b,j)=>b.toggleAttribute('data-last-sound',j===v));activityWrite(saveId,{sound:v});
 }catch{if(!closed&&key===seq){stop();status.textContent='الصوت مش متاح هنا. ممكن تقرا الوصف أو تبصّ على رسم الصوت.';}}});
 disposeScreen=()=>{closed=true;stop();};
}


;

'use strict';
const MADE=[
 ['bread','رغيف العيش',['🌾','سَنابل قمح','حبوب القمح بتكبر جوّه السنبلة. بعد الحصاد، الحبوب بتروح للمطحن.'],['flour','دقيق','المطحن يطحن حبوب القمح، فتطلع دقيق ناعم. الدقيق يدخل في العجين.'],['🍞','عيش','الخبّاز يخبز العجين في الفرن. لما العيش يبرد شوية، يبقى جاهز على السفرة.'],'بُصّ على العيش اللي تعرفه. هو رفيع ولا تخين، وداير ولا طويل؟'],
 ['popcorn','الفشار',['🌽','حبوب مخصوصة','الفشار يطلع من نوع ذرة حبوبه فيها ميّه من جوّه وقشرة صلبة من برّه.'],['kernel','البخار جوّه الحبّة','لما الحبّة تسخن، الميّه جوّه تتحوّل لبخار بيضغط على القشرة.'],['pop','فشار منفوخ','القشرة تتفتح فجأة، وجوّه الحبّة يتمدّد. ده اللي بيخلّي شكل الفشار أبيض ومنفوخ.'],'إيه اللي اتغيّر في حجم الحبّة بين أول رسمة وآخر رسمة؟'],
 ['cotton','تي شيرت قطن',['cotton','نبات القطن','بعد ما ثمرة القطن تتفتح، الألياف الطرية تبان حوالين البذور.'],['🧵','خيط وقماش','الألياف تتفصل من البذور، وتتغزل خيط. الخيوط تتنسج أو تتربط عشان تبقى قماش.'],['👕','تي شيرت','القماش يتقصّ ويتخاط. لو بصّيت على جنب التي شيرت تقدر تلاحظ مكان الخياطة.'],'فين ممكن تلاقي خياطة في التي شيرت في الرسمة؟'],
 ['wool','كوفية صوف',['🐑','صوف الخروف','المربّين بيقصّوا الصوف من الخروف. الصوف بيتنضّف قبل ما يروح للغزل.'],['yarn','خيط صوف','الألياف تتجمّع وتتغزل في خيط طويل. لون الخيط ممكن يتغيّر بالصبغة.'],['🧣','كوفية','الخيوط ممكن تتربط غُرَز جنب بعض فتطلع كوفية أو حاجة تانية تلبسها.'],'بُصّ على الغرز في الرسمة. كلها ماشية في اتجاه واحد؟'],
 ['honey','عسل النحل',['🌼','رحيق الزهور','النحلة بتجمع سائل حلو صغير من الزهور اسمه رحيق.'],['🐝','النحل في الخليّة','النحل بينقل الرحيق لعيون الشمع في الخليّة. كمان بيهوّي بجناحاته عشان الميّه تقلّ.'],['honey','عسل في الشمع','الرحيق يتغيّر ويبقى عسل. النحل بيخزّنه في عيون الشمع، ومنها مربي النحل بيجمعه.'],'بُصّ على شكل عيون الشمع. فيها كام ضلع؟'],
 ['jam','مربّى الفراولة',['🍓','فراولة ناضجة','الفراولة بتتجمع وهي ناضجة، وتتجهّز عشان تتحوّل لمربّى.'],['fruitpot','فاكهة بتتماسك','في المربّى، الفاكهة بتتسوى مع سكّر وبتبقى أتقل من العصير، وفيها ممكن تفضل حتت من الفاكهة.'],['jar','برطمان مربّى','المربّى بتتعبّى في برطمانات. فيه مربّى من فواكه تانية زي المشمش كمان.'],'فكّر في فاكهة لونها مختلف. لو بقت مربّى، تتوقّع لونها يبقى إيه؟'],
 ['juice','عصير بُرتقان',['🍊','بُرتقان','البرتقال بيتقطف من الشجر. العصير جوّه الفصوص.'],['juicepress','العصر','في العصّارة، الضغط بيطلّع السائل من الفصوص. القشر ما بيدخلش في العصير العادي.'],['glass','كوباية عصير','العصير بيتصبّ في كوباية أو يتعبّى. بعض العصير يفضل فيه حتت صغيرة من اللُّب.'],'إيه الفرق بين شكل البرتقالة وشكل العصير في الكوباية؟'],
 ['cheese','قطعة جِبنة',['🥛','لبن','أنواع كتير من الجبنة بتبدأ بلبن، ممكن يبقى لبن بقرة أو ماعز أو غيرهم.'],['curd','الجزء المتماسك','وقت صنع الجبنة، اللبن يبقى فيه جزء متماسك بنسمّيه خَثرة، وجزء سايل اسمه شِرش اللبن.'],['🧀','جبنة','بيتفصل الجزء المتماسك، وبعدين طريقة شغله بتختلف حسب نوع الجبنة.'],'تفتكر شكل أو لون جبنتين شفتهم قبل كده؟ إيه الفرق بينهم؟'],
 ['paper','ورق ليه حياة تانية',['📚','ورق مستخدم','في إعادة التدوير، الورق اللي ينفع يتجمع ويتفرز حسب نوعه.'],['pulp','خليط ألياف','في المصنع، الورق القديم يتفكّك لألياف وسط الميّه، وتتزال الحاجات اللي مش ورق.'],['sheet','ورق جديد','الألياف تتفرد وتتجفف عشان تبقى ورق تاني. نوع الورق الجديد ممكن يختلف عن القديم.'],'إيه ورقة استخدمتها من ناحية ولسه الناحية التانية فاضية؟'],
 ['glass','زُجاجة ليها حياة تانية',['bottle','زُجاج مُستخدَم','بعض الزُجاجات والبرطمانات القديمة ينفع تتجمع لإعادة التدوير، حسب نظام المكان.'],['chips','فرز في المصنع','الزُجاج يتفرز ويتنضّف، وقطع الزجاج المجهزة ممكن تتبعت لمصنع الزُجاج.'],['newbottle','زُجاج جديد','في المصنع، الزُجاج المتجهّز ممكن يتصهر ويتشكّل تاني لزجاجات أو منتجات جديدة.'],'تقدر تفرق بين البرطمان والزُجاجة بالنظر للفتحة؟'],
 ['clay','طبق فخّار',['clay','طين بيتشكّل','الفخّار بيبدأ من طين ناعم وهو لسه قابل للتشكيل.'],['bowl','شكل الطبق','الفخّارِي يشكّل الطين. ممكن يشكّله بإيده أو على عجلة مخصصة.'],['kiln','طبق ناشف وصلب','بعد ما ينشف، بيتحرق في فرن مخصص بحرارة عالية عشان يبقى أصلب. دي رسمة نشوفها، مش شغل نجرّبه.'],'لو هترسم طبق فخّار، تحب تزَيّنه بخطوط ولا بنقط؟'],
 ['wood','رفّ الكتب',['🌳','خشب من شجر','الخشب اللي بيتعمل منه أثاث جاي من الشجر. مش كل أنواع الخشب شكلها واحد.'],['boards','ألواح','الخشب ممكن يتقصّ ويتجهّز في ألواح. الخطوط في كل لوح ممكن تبان مختلفة.'],['shelf','رفّ كتب','النجّار يركّب الألواح مع بعض عشان تبقى رفّ. كل لوح له مكان في الشكل النهائي.'],'اتتبّع لوح واحد في الرسمة. هو بيفصل بين الكتب ولا شايلها من تحت؟']
].map(([id,title,...values],i)=>({id,title,stages:values.slice(0,3),prompt:values[3],tone:i%6}));
const MADE_DRAW={
 flour:'<path d="M32 24h35l-4 12 11 42H24l11-42z" fill="#ecd1a9"/><path d="M35 36h28m-12 17v16m0-11 6-4m-6 9-6-5"/>',kernel:'<path d="M29 70q-9-26 22-47 25 26 17 47-6 10-20 10t-19-10Z" fill="#ffd683"/><path d="M46 62q-6-7 1-13m9 17q9-9 1-15"/>',pop:'<path d="M25 54q-3-12 9-16-5-12 2-17 10-7 16 3 12-8 17 2 3 7-1 12 11 4 5 16-4 9-15 6-5 10-16 2-14 4-17-8Z" fill="#fff4dd"/><path d="M36 41q8-7 16 2m0-18q-2 6 4 10"/>',cotton:'<path d="M49 76V47m0 22q-15 0-18-12 15-1 18 12m0-9q11-15 21-10-4 11-21 10" stroke="#629176"/><path d="M29 37q-5-11 6-16 4-12 15-8 10-4 16 8 11 4 6 15-4 10-13 6-7 13-18 4-10 3-12-9z" fill="#fff9ef"/>',yarn:'<circle cx="49" cy="45" r="27" fill="#ebb6cf"/><path d="M29 38q21-3 32-15M25 49q28-5 45-18M31 60q27-8 42-18m-32 26q25-6 34-16M55 73q10 12 25 6"/>',honey:'<path d="M50 18l14 8v16l-14 8-14-8V26zm15 25 14 8v16l-14 8-14-8V51zm-30 0 14 8v16l-14 8-14-8V51z" fill="#ffd889"/>',fruitpot:'<path d="M23 43h54l-5 31H29z" fill="#f2b3cb"/><path d="M19 44h64m-47-8q-6-9 2-15m14 15q-6-9 2-15m14 15q-6-9 2-15m-41 27 9-2m20 4 11 1"/>',jar:'<rect x="32" y="28" width="37" height="49" rx="8" fill="#efabc3"/><rect x="29" y="19" width="43" height="12" rx="4" fill="#f5d389"/><path d="M32 47h37v16H32z" fill="#fff5e1"/><path d="M42 53h17"/>',juicepress:'<path d="M26 43a23 23 0 0 1 46 0z" fill="#f6c17b"/><path d="M49 43V21m0 22-15-15m15 15 16-16m-42 21h54l-12 19H34zM44 67v10m11-10v10M37 79h25"/>',glass:'<path d="M29 26h43l-6 52H35z" fill="#ffe2b2"/><path d="M32 43h37l-4 32H36z" fill="#ffbf66"/><path d="M38 49v13" stroke="#fff3cf"/>',curd:'<path d="M20 49h60q-4 28-30 28T20 49Z" fill="#b9d7ee"/><path d="M29 48l4-12 13-2 5 10 8-12 13 5 2 11z" fill="#fff2d5"/>',pulp:'<path d="M22 36h56l-7 37H29z" fill="#b4d8ea"/><path d="M23 43q8-8 18-1t18 0 18 0M36 54l9 4m7 5 11-6m-7-9 11 2"/>',sheet:'<path d="M35 15h31l11 11v53H35z" fill="#fff8e7"/><path d="M66 15v12h10M45 38h21M45 47h21M45 56h14"/>',bottle:'<path d="M41 16h18v19l12 13v27q0 4-6 4H35q-6 0-6-4V48l12-13z" fill="#b1dac4"/><path d="M38 16h24M29 59h42M37 49v6"/>',chips:'<path d="M18 55l15-21 16 8-4 16-14 10zm32 4L67 37l14 9-3 17-20 11zm-9-36 11-7 10 12-14 9z" fill="#addccb"/>',newbottle:'<path d="M42 17h16v18l11 13v29H31V48l11-13z" fill="#a4d9e5"/><path d="M41 17h19m-24 35h29m10-31 5-7m-2 16 10-3"/>',clay:'<path d="M21 62q3-17 15-22 5-17 22-11 13 3 14 15 11 5 9 19-4 13-29 13-24 0-31-14z" fill="#e6ad99"/><path d="M35 56q16-6 30 1"/>',bowl:'<path d="M20 46h60Q75 73 50 73T20 46z" fill="#dfac98"/><ellipse cx="50" cy="46" rx="30" ry="8" fill="#efc7b6"/><path d="M36 76h29M31 81h38"/>',kiln:'<ellipse cx="50" cy="55" rx="32" ry="17" fill="#efc4ae"/><ellipse cx="50" cy="52" rx="24" ry="10" fill="#dfa58e"/><path d="M33 34q-4-7 2-14m16 14q-4-7 2-14m16 14q-4-7 2-14"/>',boards:'<path d="M24 37 66 27l12 9-42 11zM25 53l42-10 12 9-42 11zm0 16 42-10 12 9-42 11z" fill="#e5bd91"/><path d="M38 43l29-8m-28 25 30-8m-28 24 30-8"/>',shelf:'<path d="M24 19h52v60H24zm0 30h52m-52 23h52" fill="#e6bd95"/><path d="M30 47V25h8v22m4 0V29h8v18m3 0V22h8v25m2 0 7-18m-35 42V55h8v16m6 0V52h9v19m3 0 8-12" stroke="#6a7389"/>'};
function madePicture(icon){return MADE_DRAW[icon]?`<svg viewBox="0 0 100 92" aria-hidden="true" fill="none" stroke="#775675" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${MADE_DRAW[icon]}</svg>`:pic(icon);}
function made(){setMain(`<div class="page-head"><span class="badge">${pic('📦')} ورا كل حاجة رحلة</span><h1>جِت منين؟</h1><p class="sub">دوس على حاجة تعرفها، وافتح التلات رسومات عشان تشوف رحلتها. دي حكاية مبسّطة، مش خطوات تتعمل في البيت.</p></div><div class="activity-grid">${MADE.map(a=>`<button class="activity-card discover-card" data-to="made/${a.id}"><span class="made-cameo tones-${a.tone}">${madePicture(a.stages[2][0])}</span><strong>${a.title}</strong></button>`).join('')}</div>`);}
function showMade(a){const next=MADE[(MADE.indexOf(a)+1)%MADE.length];setMain(`<article class="game-wrap made-wrap">${back('made','جِت منين؟')}<h1>${a.title}</h1><div class="made-steps" role="group" aria-label="مراحل الرحلة">${a.stages.map(([icon,title],i)=>`<button class="pill soft" data-made-stage="${i}" aria-label="${ar(i+1)}، ${title}" aria-pressed="false">${ar(i+1)}</button>`).join('')}</div><section class="made-display tones-${a.tone}" aria-live="polite"></section><div class="batch-controls"><button class="pill secondary" data-made-prev>اللي قبلها</button><button class="pill" data-made-next>اللي بعدها</button></div><details class="transcript"><summary>سؤال نحكي فيه سوا</summary><p>${a.prompt}</p></details><div class="batch-controls">${btn('رحلة تانية',`made/${next.id}`,'pill soft')}</div></article>`);
 const keys=[...root.querySelectorAll('[data-made-stage]')],display=root.querySelector('.made-display'),prev=root.querySelector('[data-made-prev]'),forward=root.querySelector('[data-made-next]');const saveId='made/'+a.id;let stage=validIndex(activityRead(saveId).stage,a.stages.length);
 function paint(){activityWrite(saveId,{stage});const [icon,title,text]=a.stages[stage];display.innerHTML=`<div class="made-stage-pic">${madePicture(icon)}</div><h2>${title}</h2><p>${text}</p>`;keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===stage)));prev.disabled=stage===0;forward.disabled=stage===a.stages.length-1;}
 keys.forEach((b,i)=>b.onclick=()=>{stage=i;paint();});prev.onclick=()=>{stage=Math.max(0,stage-1);paint();};forward.onclick=()=>{stage=Math.min(a.stages.length-1,stage+1);paint();};paint();
}


;

'use strict';
const MASCOT_OPTIONS=[
 {id:'cloud',name:'سحابة الحكايات',tone:'cloud',desc:'سحابة بنفسجي شايلة نجمة صغيرة، بتموّج بدراعها وتتنطّط فوق الغيم.'},
 {id:'sprout',name:'برعُم المرح',tone:'sprout',desc:'برعُم أخضر بيلبس حزام موف، يحب يطلّ عليك ويعمل نطّة صغيرة.'},
 {id:'rocket',name:'رائد الخيال',tone:'rocket',desc:'مستكشف فضاء لابس خوذة زهرية، يسلّم عليك ويدور كأنه طاير.'}
];
const mascotFigure=(m,cls='')=>`<svg class="${cls}" viewBox="0 0 240 230" role="img" aria-label="${m.name}"><use href="#mascot-${m.id}"/></svg>`;
function mascots(){
 setMain(`<div class="page-head"><h1>أنهي شكل تحب؟</h1><p class="sub">دي تلات أفكار أصلية للشخصية. اختار واحدة وشوف شكلها وحركتها.</p></div><div class="mascot-grid">${MASCOT_OPTIONS.map((m,i)=>`<button class="mascot-card mascot-${m.tone}" data-to="mascot/${m.id}">${mascotFigure(m)}<span class="badge">شكل ${ar(i+1)}</span><strong>${m.name}</strong></button>`).join('')}</div>`);
}
function showMascot(m){
 const motions=[['wave','سلّم'],['hop','نُطّ'],['spin','لُفّ']];
 setMain(`<article class="game-wrap">${back('mascots','أشكال بيكا بو')}<section class="mascot-profile mascot-${m.tone}"><div class="mascot-stage"><span class="sparkle-one" aria-hidden="true">✦</span><span class="sparkle-two" aria-hidden="true">✧</span>${mascotFigure(m,'mascot-figure')}<div class="mascot-wordmark">${BRAND}</div></div><h1>${m.name}</h1><p class="sub">${m.desc}</p><div class="mascot-controls">${motions.map(([motion,label])=>`<button type="button" class="pill soft" data-motion="${motion}">${label}</button>`).join('')}</div><p class="sub" id="mascot-status" role="status"></p></section></article>`);
 const figure=root.querySelector('.mascot-figure');const live=root.querySelector('#mascot-status');
 root.querySelectorAll('[data-motion]').forEach(b=>b.onclick=()=>{figure.classList.remove('wave','hop','spin');figure.getBoundingClientRect();figure.classList.add(b.dataset.motion);live.textContent=`${m.name}: ${b.textContent}`;});
}


;

'use strict';
const root=document.getElementById('main');
const nav=document.querySelector('.nav>div');
const safeGet=key=>{try{return JSON.parse(localStorage.getItem(key));}catch{return null;}};
const safeSet=(key,val)=>{try{localStorage.setItem(key,JSON.stringify(val));return true;}catch{return false;}};
const saved=safeGet('hadouta.progress.v1');
const progress=saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{};
const AVAILABLE_AUDIO = {"star": "./pika-v9-story-star.mp3", "snail": "./pika-v9-story-snail.mp3", "blanket": "./pika-v9-story-blanket.mp3", "rain-bell": "./pika-v9-story-rain-bell.mp3", "paper-boat": "./pika-v9-story-paper-boat.mp3", "cloud-ticket": "./pika-v9-story-cloud-ticket.mp3"};
const SAUDI_STORY_COPY={"star": {"title": "نُوح وأَنَس والنَّجْمَة الضَّايْعَة", "type": "قبل النوم", "desc": "نجمة تومض عند الشباك، ونوح وأنس يكتشفون كيف يدلّونها على مكانها.", "lines": ["فِي لَيْلَة هَادِيَة، كَان نُوح وَأَنَس عِنْد الشُّبَّاك. قَبْل لَا يِقَفِّلُون السِّتَارَة، شَافُوا نَجْمَة صَغِيرَة تِنَوِّر وَتِطْفَى. أَنَس لَوَّح لَهَا وَقَال: «هَلَا يَا نَجْمَة». رَدَّت بِوَمْضَتَيْن، وَبَعْدَهَا اِخْتَفَتْ وَرَا غَيْمَة.", "نُوح قَال: «يُمْكِن ضَاعَ مِنْهَا مَكَانْهَا بَيْن النُّجُوم». جَاب وَرَقَة وَرَسَم قَمَر. أَنَس رَسَم جَنْبَه ثَلَاث نُجُوم، وَحَطّ صُبْعَه فِي المَكَان الفَاضِي. «هِنَا مَكَانْهَا!» رَفَعُوا الوَرَقَة عِنْد الشُّبَّاك، لَكِنّ ضَوّ الغُرْفَة كَان يِنْعَكِس عَلَى الزُّجَاج، وَالرَّسْمَة مَا بَانَت زَيْن.", "أَنَس قَال: «خَلَّنَا نِطَفِّي الضَّوّ شْوَيّ». يَوْم طَفَّوْه، اِخْتَفَى اِنْعِكَاس الغُرْفَة. نُوح قَرَّب الوَرَقَة مِن الشُّبَّاك وَثَبَّتَهَا، وَأَنَس عَدّ ثَلَاث نَفَسَات هَادِيَة. مَرَّت الغَيْمَة، وَبَان القَمَر. وَجَنْبَه ثَلَاث نُجُوم، نَفْس الرَّسْمَة.", "النَّجْمَة الصَّغِيرَة نَوَّرَت، وَمَشَت فِي خَيَالْهُم لين وَصَلَت لِلْفَرَاغ بَيْنَهُم. ثُمَّ وَمَضَت مَرَّة وَاحْدَة، كَأَنَّهَا تِقُول: «شُكْرًا». أَنَس لَفَّ البَطَّانِيَّة عَلَيْه، وَنُوح خَلَّى الرَّسْمَة عِنْد الشُّبَّاك. قَبْل لَا يِنَامُون، قَالُوا: «تِصْبَحِين عَلَى خَيْر، يَا نَجْمَة»."], "seconds": 82}, "snail": {"title": "الحَلَزُون وَعَرَبَة الجَوْز", "type": "مغامرة", "desc": "عربة صغيرة توقّفت عند البركة، وحلزون مستعجل يلحق بصاحبه.", "lines": ["نُوح وَأَنَس كَانُوا فِي الحَدِيقَة، يَوْم سَمِعُوا صَوْت صَغِير: «تِكّ تِكّ». تَحْت وَرَقَة كَبِيرَة، لَقُوا حَلَزُون وَعَرَبَة مِن قِشْرَة جَوْز. قَال الحَلَزُون: «صَاحِبِي يِنْتَظِرْنِي عِنْد الوَرْدَة الصَّفْرَا، بَسّ عَرَبَتِي وَقَفَت عِنْد البِرْكَة».", "جَرَّب نُوح يِحُطّ وَرَقَة نَاشْفَة جِسْر، لَكِنّ الوَرَقَة طَفَت وَرَاحَت بَعِيد. أَنَس شَاف غُصْن عَلَى الأَرْض. قَال: «هَذَا مَا يِطِير مَع المَوْيَة». حَطُّوا الغُصْن بَيْن حَافَّتَيْن قَرِيبَات، وَجَرَّب الحَلَزُون يِحَرِّك عَرَبَتَه.", "«تِكّ... وَوَقَفَت!» لَقَى أَنَس حَبَّة رَمْل وَاقِفَة عِنْد العَجَلَة. نُوح قَرَّب وَرَقَة صَغِيرَة، وَالحَلَزُون دَفَع الحَبَّة عَلَيْهَا. لَفَّت العَجَلَة مِن جَدِيد. مَرَّ الحَلَزُون عَلَى الغُصْن حَبَّة حَبَّة، وَهُمّ يِطَالِعُون مِن مَكَانْهُم عَلَى حَافَّة الطَّرِيق.", "جَنْب الوَرْدَة الصَّفْرَا، كَان صَاحِبَه مِجَهِّز ظِلّ مِن وَرَقَتَيْن. وَصَلَت العَرَبَة، وَالحَلَزُون قَال: «مَرَّت عَرَبَتِي، وَلَقِيت صَاحِبِي بَعْد!» أَنَس سَمَّى الغُصْن «جِسْر التِّكّ تِكّ». وَكُلّ مَا مَرُّوا مِن هِنَاك، لَوَّحُوا لِلْحَلَزُونَيْن مِن بَعِيد."], "seconds": 82}, "blanket": {"title": "البَطَّانِيَّة اللِّي أَخَذَت نَفَس", "type": "قبل النوم", "desc": "بطانية تنتفخ وتصير خيمة، وصوت خفيف يقود الولدين إلى سرّها.", "lines": ["قَبْل النَّوْم، مَسَك أَنَس طَرَف البَطَّانِيَّة وَنُوح مَسَك الطَّرَف الثَّانِي. فَجْأَة اِنْتَفَخَت البَطَّانِيَّة، وَصَارَت خَيْمَة صَغِيرَة. أَنَس هَمَس: «تِتَنَفَّس البَطَّانِيَّة؟» نُوح قَال: «مَا أَدْرِي. خَلَّنَا نِسْمَع».", "سَمِعُوا «فْشْ» خَفِيفَة، وَشَافُوا ظِلّ يِتْحَرَّك عَلَى الجِدَار. حَسِب أَنَس إِنَّه طَيْر. نُوح شَغَّل لَمْبَة صَغِيرَة، وَطَلَع الظِّلّ مُجَرَّد طَرَف السِّتَارَة. يَوْم حَطُّوا خَيْط وَرَق خَفِيف جَنْب السِّتَارَة، تْحَرَّك الخَيْط كُلّ مَرَّة تِنْتَفِخ فِيهَا البَطَّانِيَّة.", "أَنَس شَاوَر عَلَى فَتْحَة صَغِيرَة فِي الشُّبَّاك. «الهَوَا دَاخِل مِن هِنَا!» قَفَّل نُوح الشُّبَّاك، فَهَدَت السِّتَارَة وَنَزَلَت البَطَّانِيَّة شْوَيّ شْوَيّ. قَال أَنَس: «خَيْمَتْنَا رَاحَت». نُوح قَال: «نِقْدَر نِسَوِّي خَيْمَة فِي الخَيَال». رَسَم بِإِصْبَعَه نَجْمَة فِي الهَوَا، وَأَنَس رَسَم جَنْبَهَا قَمَر.", "تَغَطَّوْا، وَتَخَيَّلُوا إِنَّ السَّرِير خَيْمَة هَادِيَة تَحْت النُّجُوم. أَنَس هَمَس: «تِصْبَح عَلَى خَيْر، يَا هَوَا». وَالسِّتَارَة هَدَت تَمَام، كَأَنَّهَا رَدَّت: «وَإِنْت مِنْ أَهْل الخَيْر»."], "seconds": 80}, "rain-bell": {"title": "جَرَس المَطَر", "type": "مغامرة", "desc": "رنّة غامضة بعد المطر، وكوبان يصنعان لحنًا ينتظره نوح وأنس.", "lines": ["بَعْد مَا وَقَف المَطَر، نُوح وَأَنَس طَلَعُوا لِلْحَدِيقَة. سَمِعُوا «تِنّ»، وَبَعْدَهَا «تِنّ تِنّ». أَنَس طَالَع وَرَا الوَرْد، وَنُوح طَالَع تَحْت الكُرْسِيّ. مَا فِيه جَرَس، بَسّ الصَّوْت كُلّ شْوَيّ يِرْجَع.", "سَكَتُوا عَشَان يِسْمَعُون أَحْسَن. عِنْد الكُرْسِيّ، كَان فِيه كُوب مَعْدِن فَاضِي. فَوْقَه وَرَقَة شَجَرَة، وَمِن طَرَفْهَا نَزَلَت قَطْرَة فِي الكُوب: «تِنّ!» أَنَس ضَحَك: «لَقَيْنَا الجَرَس! تِعَال نِجَرِّب كُوب ثَانِي».", "نُوح حَطّ كُوب أَعْرَض جَنْب الأَوَّل، تَحْت وَرَقَة ثَانْيَة. الأَوَّل قَال «تِنّ»، وَالثَّانِي قَال «تُنّ». كُلّ وَاحِد صَار يِتْوَقَّع أَيّ كُوب بِيِرِنّ. بَسّ الهَوَا حَرَّك الوَرَقَة، وَآخِر قَطْرَة طَاحَت جَنْب الكُوب: «طَشّ!»", "أَنَس وَدَّه يِسْمَع اللَّحْن مَرَّة ثَانْيَة. نُوح قَال: «نِخَلِّي القَطَرَات هِي اللِّي تِخْتَار التَّرْتِيب». رَجَّعُوا الكُوب تَحْت طَرَف الوَرَقَة، وَانْتَظَرُوا. جَت قَطْرَة وَحْدَة، وَعَطَتْهُم آخِر نَغْمَة. صَفَّق أَنَس، وَسَمَّوْا اللَّحْن «جَرَس المَطَر». وَتَرَكُوا الحَدِيقَة تِكَمِّل هُدُوءَهَا."], "seconds": 81}, "paper-boat": {"title": "المَرْكَب اللِّي نَام", "type": "قبل النوم", "desc": "مركب ورق يدور على ميناء هادئ وسط بحر من المخدّات.", "lines": ["فِي آخِر اللَّيْل، نُوح طَوَى وَرَقَة لين صَارَت مَرْكَب. أَنَس حَطَّهَا عَلَى مِخَدَّة زَرْقَا، وَسَمَّاهَا «بَحْر المِخَدَّات». فِي خَيَالْهُم، هَزَّت المَرْكَب شِرَاعَهَا وَقَالَت: «دُرْت كَثِير اليَوْم. وِين أَرْسِي وَأَنَام؟»", "جَرَّبُوا أَوَّل مَرْسَى جَنْب جَبَل مِن مِخَدَّة. المَرْكَب مَالَت. جَرَّبُوا ثَانِي مَرْسَى عِنْد طَرَف البَطَّانِيَّة. أَنَس سَحَب البَطَّانِيَّة شْوَيّ، فَتَزَحْلَقَت المَرْكَب وَرَجَعَت لِلْبَحْر. نُوح سَأَلْهَا بِصَوْت وَاطِي: «تَبِينَ مَرْسَى هَادِي بَعِيد عَن المَوْج؟»", "أَنَس لَقَى فُرْجَة مُسْتَوِيَة بَيْن مِخَدَّتَيْن. حَطّ قِطْعَة وَرَق عَلَى شَكْل هِلَال تِصِير عَلامَة المَرْسَى. نُوح حَرَّك المَرْكَب بِإِصْبَعَه، شْوَيّ شْوَيّ، لين وَصَلَت لِلْهِلال وَوَقَفَت مِن دُون مَا تِمِيل.", "غَطَّوْا جَانِب المَرْكَب بِطَرَف البَطَّانِيَّة، وَخَلُّوا الشِّرَاع بَايِن عَشَان يِشُوف ضَوّ القَمَر. نُوح هَمَس: «وَصَلْتِي، يَا مَرْكَب». أَنَس غَمَّض عُيُونَه، وَبَعْد شْوَيّ نَام نُوح بَعْد. هَدَأ بَحْر المِخَدَّات، وَبَقِي الهِلَال الوَرَقِي يِحْرُس المَرْسَى."], "seconds": 72}, "cloud-ticket": {"title": "تَذْكِرَة رِحْلَة السَّحَاب", "type": "مغامرة", "desc": "تذكرة صفراء وباص من سحاب، والجرس الغلط يقول «مياو»!", "lines": ["أَنَس فَتَح كِتَاب وَطَاحَت مِنْه تَذْكِرَة صَفْرَا. نُوح قَرَا: «رِحْلَة السَّحَاب، المَحَطَّة الأُولَى». وَفِي خَيَالْهُم، وَصَل بَاص مِن سَحَاب، يِسُوقَه عُصْفُور لَابِس طَاقِيَّة أَكْبَر مِن رَاسَه. كَان العُصْفُور يِلَفّ يَمِين وَيَسَار، وَمَا عَرَف وِين يِوَقِّف.", "قَال: «جَرَس المَحَطَّة ضَاع. مِن دُونَه، السَّحَاب مَا يِعْرِف إِنَّنَا وَصَلْنَا». عِنْد الكُرْسِيّ كَان فِيه صَنْدُوق يِتْحَرَّك. فَتَحُوه، وَلقَوْا ثَلَاثَة أَجْرَاس. الأَوَّل قَال «تِنّ»، وَالثَّانِي قَال «تَنّ»، وَالثَّالِث قَال... «مِيَاو»! أَنَس ضَحَك: «هَذَا مِبْ جَرَس، هَذِي لُعْبَة بَسَّة!»", "نُوح قَلَب التَّذْكِرَة، وَلَقَى وَرَاهَا إِشَارَة: «دَقَّتَيْن خَفِيفَات». جَرَّب العُصْفُور الثَّانِي، وَتَحَرَّكَت سَحَابَة بَسّ مَا فَتْحَت الطَّرِيق. جَرَّب الأَوَّل: «تِنّ تِنّ». اِنْفَتَح مَمَرّ بَيْن السَّحَاب، وَبَانَت المَحَطَّة.", "نُوح اِخْتَار سَحَابَة عَلَى شَكْل فَرَاشَة. أَنَس اِخْتَار سَحَابَة عَلَى شَكْل مَوْزَة. قَبْل لَا يِسَكِّرُون الكِتَاب، رَسَمُوا الجَرَس الصَّحّ خَلْف التَّذْكِرَة، عَشَان مَا يِضِيع عَن العُصْفُور مَرَّة ثَانْيَة."], "seconds": 73}};
for(const s of STORIES){if(SAUDI_STORY_COPY[s.id])Object.assign(s,SAUDI_STORY_COPY[s.id]);}
const btn=(label,path,cls='pill')=>`<button type="button" class="${cls}" data-to="${path}">${label}</button>`;
const artwork=(id,cls='')=>svg(id,cls,'viewBox="0 0 680 420" preserveAspectRatio="xMidYMid slice"');
const play=svg('play-icon','play-icon');
const back=(path,label)=>btn(`${svg('arrow-icon','line-icon')}${label}`,path,'bare back');
const sectionTitles={stories:'الحكايات',games:'الألعاب'};
let route='';let filter='all';let gameQuery='';let starterOnly=false;let gameState=null;let timers=[];let disposeScreen=null;
const sectionHandlers={home,stories,games,coloring,letters,numbers,drawing,discover,music,everyday,studio,stamps,movement,trails,noticing,workshop,soundscapes,made,mascots};
const collections=[
 {id:'stories',label:'الحكايات',icon:'🌙',subtitle:'حواديت بالمصري',count:STORIES.length,theme:'night-link',tone:0},
 {id:'games',label:'الألعاب',icon:'🎈',subtitle:'لعبة، من السهل للتحدّي',count:GAMES.length,theme:'day-link',tone:3},
 {id:'coloring',label:'التلوين',icon:'🎨',subtitle:'أنشطة تلوين ورسم',count:COLORING.length+1,theme:'art-link',tone:4},
 {id:'letters',label:'الحروف',icon:'📚',subtitle:'بطاقات نتعلّم منها',count:LETTERS.length,theme:'learn-link',tone:2},
 {id:'numbers',label:'الأرقام',icon:'🔢',subtitle:'بطاقات نتعلّم منها',count:NUMBERS.length,theme:'number-link',tone:5},
 {id:'discover',label:'اكتشف العالم',icon:'🔎',subtitle:'تجارب صغيرة',count:DISCOVER.length,theme:'discover-link',tone:2},
 {id:'music',label:'ركن الموسيقى',icon:'🎵',subtitle:'أنشطة عزف وألحان',count:MUSIC.length,theme:'music-link',tone:4},
 {id:'everyday',label:'مواقف صغيرة',icon:'🤝',subtitle:'بطاقات نحكي عنها سوا',count:EVERYDAY.length,theme:'everyday-link',tone:1},
 {id:'studio',label:'احكيها بطريقتك',icon:'🎭',subtitle:'مشهد باختيارات مصوّرة',count:STUDIO.length,theme:'studio-link',tone:0},
 {id:'stamps',label:'لوحات بالاستيكرز',icon:'🖼️',subtitle:'لوحة تزيّنها براحتك',count:STAMPS.length,theme:'stamp-link',tone:3},
 {id:'movement',label:'إيدينا بتلعب',icon:'👋',subtitle:'فكرة للّعب والحركة سوا',count:MOVEMENT.length,theme:'movement-link',tone:2},
 {id:'trails',label:'مشاوير صغيرة',icon:'🗺️',subtitle:'مشوار تدور فيه على حاجات',count:TRAILS.length,theme:'trail-link',tone:5},
 {id:'noticing',label:'بُصّ واسمع',icon:'✨',subtitle:'لَحظة ملاحظة مع حدّ كبير',count:NOTICING.length,theme:'noticing-link',tone:4},
 {id:'workshop',label:'بتتحرّك إزّاي؟',icon:'⚙️',subtitle:'رسمة تكتشف أجزاءها',count:WORKSHOP.length,theme:'workshop-link',tone:2},
 {id:'soundscapes',label:'أصوات من حوالينا',icon:'🎵',subtitle:'صوت قصير نقارنه ونسمعه',count:SOUNDSCAPES.length,theme:'soundscape-link',tone:1},
 {id:'made',label:'جِت منين؟',icon:'📦',subtitle:'رحلة من البداية للآخر',count:MADE.length,theme:'made-link',tone:2}
];
const itemHandlers={story:[STORIES,showStory,'stories'],paint:[COLORING,showPaint,'coloring'],letter:[LETTERS,showLetter,'letters'],number:[NUMBERS,showNumber,'numbers'],discover:[DISCOVER,showDiscover,'discover'],music:[MUSIC,showMusic,'music'],everyday:[EVERYDAY,showEveryday,'everyday'],studio:[STUDIO,showStudio,'studio'],stamps:[STAMPS,showStamps,'stamps'],movement:[MOVEMENT,showMovement,'movement'],trails:[TRAILS,showTrail,'trails'],noticing:[NOTICING,showNoticing,'noticing'],workshop:[WORKSHOP,showWorkshop,'workshop'],soundscapes:[SOUNDSCAPES,showSoundscape,'soundscapes'],made:[MADE,showMade,'made'],mascot:[MASCOT_OPTIONS,showMascot,'mascots']};
function countContent(){return collections.reduce((sum,x)=>sum+x.count,0);}
nav.innerHTML=SECTIONS.map(s=>`<button data-to="${s.id}">${svg(s.icon)}${s.label}</button>`).join('');
document.title=`${BRAND} | عالم للأطفال`;
document.querySelector('.brand span').textContent=BRAND;
document.querySelector('.brand').setAttribute('aria-label',`${BRAND}، الرئيسية`);
function go(path){
 if(window.location.hash===`#${path}`){if(route!==path)render(path);return;}
 window.location.hash=path;
}
document.addEventListener('click',e=>{if(e.target.closest('.skip')){e.preventDefault();root.focus();return;}const trigger=e.target.closest('[data-to]');if(trigger){e.preventDefault();go(trigger.dataset.to);}});
function clearTimers(){timers.forEach(clearTimeout);timers=[];}
function setMain(markup){root.innerHTML=markup;}
function render(path){
 if(path==='main')return;if(/^game\/valley-zirro-pulse(?:\/|$)/.test(path)){go('game/pump/0');return;}if(path==='made/bread'){go('game/valley-festival-oven/0');return;}if(path==='workshop/hinge'){go('game/valley-gear-mill/0');return;}if(path==='music/tiny-moon'){go('game/valley-moon-notes/0');return;}if(/^game\/bridges(?:\/|$)/.test(path)){go('game/valley-balance-ferry/0');return;}
 if(disposeScreen){disposeScreen();disposeScreen=null;}
 clearTimers(); const oldAudio=root.querySelector('audio');if(oldAudio)oldAudio.pause();
 const parts=path.split('/');const first=parts[0];const second=parts[1];const third=parts[2];
 if((first==='game'&&second!==gameState?.id)||first!=='game')gameState=null;
 if(first==='game'){
  const game=GAMES.find(g=>g.id===second);if(!game){render('home');return;}
  const level=['0','1','2'].includes(third)?Number(third):0;
  if(!gameState||gameState.level!==level)gameState={id:second,level,round:0};
  showGame(game);
 } else if(second&&itemHandlers[first]){
  const [list,show,section]=itemHandlers[first];const item=list.find(s=>(s.id??s[0])===second);if(!item){render(section);return;}show(item);
 } else { (sectionHandlers[first] || home)(); }
 route=path;
 const selected=first==='game'?'games':first==='story'?'stories':SECTIONS.some(s=>s.id===first)?first:'home';
 nav.querySelectorAll('button').forEach(b=>{if(b.dataset.to===selected)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 window.scrollTo(0,0);root.focus({preventScroll:true});
}
window.addEventListener('hashchange',()=>render(window.location.hash.slice(1)||'home'));
function storyCard(story,isHome=false){return `<button class="story-card ${isHome?'home-story':''}" data-to="story/${story.id}">${artwork(story.art)}<div class="caption"><span class="badge">${story.type}</span><strong>${story.title}</strong><span class="sub">اسمع الحكاية • ${ar(story.seconds)} ثانية</span>${bookMark(story)}</div></button>`;}
function gameCard(game){const won=LEVELS.reduce((n,_,i)=>n+(Boolean(progress[`${game.id}:${i}`])?1:0),0);return `<button class="game-card" data-to="game/${game.id}/0"><span class="sign tones-${game.tone}" aria-hidden="true">${pic(game.icon)}</span><strong>${game.title}</strong><span class="sub">${game.desc}</span><span class="sub">${won?`${ar(won)} من ${ar(LEVELS.length)} مستويات خلصت`:`${ar(LEVELS.length)} مستويات`}</span></button>`;}
function home(){
 const first=STORIES[0];
 setMain(`<section class="hero day" aria-labelledby="main-heading">
 ${artwork('garden-art','hero-art')}
 <div class="hero-copy"><span class="badge"><span class="dot"></span>عالم الألعاب</span>
 <h1 id="main-heading">يَلّا نكتشف سوا!</h1><p class="sub">اسمع حدوتة، العب، لوّن، واعزف. كل يوم تقدر تختار حاجة جديدة تجربها.</p>
 <div class="hero-actions">${btn(`${play} اسمع حدوتة`,`story/${first.id}`)}${btn(`${svg('games-icon','line-icon')} يَلّا نلعب`,'games','pill secondary')}</div></div></section>
 <section class="section"><div class="section-title"><h2>اختار مغامرتك</h2><span class="sub">${ar(countContent())} حاجات تجربها</span></div><div class="quick-grid">
 ${collections.map(s=>`<button class="quick ${s.theme}" data-to="${s.id}"><span class="sign tones-${s.tone}" aria-hidden="true">${pic(s.icon)}</span><span class="quick-text"><strong>${s.label}</strong><small>${ar(s.count)} ${s.subtitle}</small></span>${svg('arrow-icon','line-icon')}</button>`).join('')}
 </div></section>
 <section class="section"><div class="section-title"><h2>حكاية قبل النوم</h2>${btn('كل الحكايات','stories','bare')}</div>${storyCard(first,true)}</section>
 <section class="section"><button class="quick mascot-link" data-to="mascots"><span class="sign tones-3">${svg('mascot-icon','line-icon')}</span><span class="quick-text"><strong>أشكال بيكا بو</strong><small>٣ أفكار أصلية، لكل واحدة حركة ولوجو مقترح</small></span>${svg('arrow-icon','line-icon')}</button></section>
 <details class="parent-note"><summary>للكبار</summary><p>نسخة تجربة خاصة. مفيش حسابات، إعلانات أو تتبّع. النجوم بتتحفظ في المتصفّح لما يسمح بده. النسخة دي فيها ${ar(countContent())} حاجة للأطفال، منهم ${ar(GAMES.length)} لعبة مستقلة. المستويات مش محسوبة كألعاب زيادة.</p><p dir="ltr">Emoji artwork: Twemoji © Twitter, Inc. and other contributors, CC BY 4.0. <span>https://github.com/jdecked/twemoji</span></p></details>`);
}
function stories(){setMain(`<div class="page-head"><span class="badge">${pic('🌙')} مكتبة بيكا بو</span><h1>${sectionTitles.stories}</h1><p class="sub">اختار حدوتة تسمعها، من غير تشغيل تلقائي.</p></div><div class="story-grid">${STORIES.map(s=>storyCard(s)).join('')}</div>`);}
function showStory(story){
 setMain(`<article class="story-hero">${back('stories','الحكايات')}${artwork(story.art,'poster')}<span class="badge">${story.type} • ${ar(story.seconds)} ثانية</span><h1>${story.title}</h1><p class="sub">${story.desc}</p><div class="player"><p class="sub">اضغط تشغيل عشان تسمع الحكاية.</p><audio controls controlslist="nodownload noremoteplayback" dir="ltr" preload="metadata" aria-label="صوت حكاية ${story.title}"></audio><p class="sub" data-book-point></p><button type="button" class="pill soft" data-book-startover hidden>ابدأ من جديد</button><p class="sub" id="audio-error" role="status" hidden>الصوت مش شغّال في المعاينة دي. افتح الملف في متصفّح، أو اقرأ الحكاية تحت.</p></div><details class="transcript"><summary>اقرأ الحكاية</summary>${story.lines.map(x=>`<p>${x}</p>`).join('')}</details></article>`);
 const audio=root.querySelector('audio');audio.addEventListener('error',()=>{root.querySelector('#audio-error')?.removeAttribute('hidden');},{once:true});storyPlayerSetup(story,audio);audio.src=AVAILABLE_AUDIO[story.id];
}
const STARTER_GAMES=['shape','count','odd','silhouette','sizes','missing-room','stop-go','copy-face','picture-window','sound-length'];
const normalizeGameText=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ـ/g,'').trim().toLowerCase();
function games(){
 setMain(`<div class="page-head"><span class="badge">${pic('🎈')} ${ar(GAMES.length)} لعبة دلوقتي</span><h1>${sectionTitles.games}</h1><p class="sub">كل لعبة فيها ${ar(LEVELS.length)} مستويات. جرّب السهل الأول، أو اختار التحدّي بنفسك.</p></div><div class="game-starter"><button class="pill soft" type="button" aria-pressed="${starterOnly}" data-starter-games>${pic('🌱')} ألعاب سهلة نبدأ بيها</button><span class="sub">اختيارات بالصور وخطوات قصيرة.</span></div><div class="game-search"><label for="game-search-box">دوّر على لعبة</label><div><input type="search" id="game-search-box" placeholder="مثلاً: الساعة" value="${esc(gameQuery)}" autocomplete="off" maxlength="80"><button class="pill soft" data-clear-search>امسح</button></div></div><div class="filters" aria-label="نوع اللعبة">${Object.entries(CATEGORIES).map(([key,label])=>`<button class="filter" type="button" data-filter="${key}" aria-pressed="${key===filter}">${label}</button>`).join('')}</div><p class="search-info sub" aria-live="polite"></p><div class="games-grid"></div>`);
 const field=root.querySelector('#game-search-box'),clear=root.querySelector('[data-clear-search]'),starter=root.querySelector('[data-starter-games]');
 function paint(){const terms=normalizeGameText(gameQuery).split(/\s+/).filter(Boolean),shown=GAMES.filter(g=>(!starterOnly||STARTER_GAMES.includes(g.id))&&(filter==='all'||g.category===filter)&&terms.every(t=>normalizeGameText(`${g.title} ${g.desc}`).includes(t)));
  root.querySelector('.games-grid').innerHTML=shown.map(gameCard).join('');root.querySelector('.search-info').textContent=shown.length?`${ar(shown.length)} لعبة ظاهرة`:'مفيش لعبة بالاختيارات دي. جرّب كلمة تانية أو شيل التصفية.';clear.disabled=!gameQuery;starter.setAttribute('aria-pressed',String(starterOnly));
  root.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
 }
 starter.onclick=()=>{starterOnly=!starterOnly;if(starterOnly){filter='all';field.value=gameQuery='';}paint();};field.oninput=()=>{gameQuery=field.value;paint();};clear.onclick=()=>{field.value=gameQuery='';field.focus();paint();};root.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;paint();});paint();
}
function record(gameId,level){progress[`${gameId}:${level}`]=true;safeSet('hadouta.progress.v1',progress);}
const ROUNDS=3;
function showGame(game,stage=false){
 clearTimers(); const {round,level}=gameState;
 setMain(`<article class="game-wrap" data-game="${game.id}">${back('games','الألعاب')}<div class="game-heading"><span class="sign tones-${game.tone}" aria-hidden="true">${pic(game.icon)}</span><h1>${game.title}</h1></div><div class="game-levels" aria-label="مستوى اللعبة">${LEVELS.map((label,i)=>`<button type="button" data-to="game/${game.id}/${i}" aria-pressed="${i===level}">${Boolean(progress[`${game.id}:${i}`])?'✓ ':''}${label}</button>`).join('')}</div><div class="board">${stage?`<div class="success"><span class="star" aria-hidden="true">${pic('🌟')}</span><h2 tabindex="-1">برافو! خلّصت المستوى</h2><p class="sub">لعبت ${ar(ROUNDS)} جولات من «${game.title}».</p><div class="buttons">${level<LEVELS.length-1?btn('المستوى اللي بعده',`game/${game.id}/${level+1}`):btn('اختار لعبة تانية','games')}<button class="pill soft" data-replay>العب تاني</button></div></div>`:''}</div></article>`);
 const board=root.querySelector('.board');
 if(stage){board.querySelector('h2').focus({preventScroll:true});board.querySelector('[data-replay]').onclick=()=>{gameState.round=0;showGame(game);};return;}
 let finished=false;
 const ctx={
  level,round,area:null,
  show(title,cue,body){
   board.innerHTML=`<div class="round-head"><span class="sub">جولة ${ar(round+1)} من ${ar(ROUNDS)}</span><div class="segments" aria-hidden="true">${range(ROUNDS).map(i=>`<span class="${i<round?'fill':i===round?'now':''}"></span>`).join('')}</div></div><div class="challenge"><strong>${title}</strong>${cue?`<div class="cue">${cue}</div>`:''}</div><div class="game-area">${body}</div><div class="feedback" role="status" aria-live="polite"></div><div class="next-row"></div>`;
   ctx.area=board.querySelector('.game-area');
  },
  later(fn,ms){const t=setTimeout(()=>{if(board.isConnected&&!finished)fn();},ms);timers.push(t);},
  note(msg='',state=''){const f=board.querySelector('.feedback');f.textContent=msg;f.className=`feedback ${state}`;},
  nudge(msg='قريب! جرّب مرّة تانية.'){ctx.note(msg,'nudge');},
  win(msg='برافو! إجابة صح.'){if(finished)return;finished=true;clearTimers();ctx.note(msg,'win');const next=board.querySelector('.next-row');
   next.innerHTML=`<button class="pill" type="button" data-next>${round===ROUNDS-1?'شوف نجمتك':'الجولة اللي بعدها'}</button>`;
   const control=next.querySelector('button');control.onclick=()=>{if(round===ROUNDS-1){record(game.id,level);showGame(game,true);}else{gameState.round++;showGame(game);root.querySelector('.challenge').setAttribute('tabindex','-1');root.querySelector('.challenge').focus({preventScroll:true});}};
   control.focus({preventScroll:true});
  }
 };
 ENGINES[game.id](ctx);
}
render(window.location.hash.slice(1)||'home');

;
