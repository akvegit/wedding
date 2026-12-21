'use strict';
const $ = (q, scope=document) => scope.querySelector(q);
const $$ = (q, scope=document) => Array.from(scope.querySelectorAll(q));
const html = document.documentElement;
const cover = $('#cover'), main = $('#invitation'), motion = matchMedia('(prefers-reduced-motion: reduce)');
const options = new URLSearchParams(location.search);
const brideFirst = html.dataset.side === 'bride' || options.get('side') === 'bride';
if (brideFirst) html.dataset.side = 'bride';
let hindi = options.get('lang') === 'hi';
const t = (en,hi) => hindi ? hi : en;
const names = () => brideFirst ? t(['Priya','Akash'],['प्रिया','आकाश']) : t(['Akash','Priya'],['आकाश','प्रिया']);
const recipientNumbers = brideFirst ? ['9255480786','7015960709','9991748940'] : ['9416443341','9416065946'];
const formatted = n => '+91 '+n.slice(0,5)+' '+n.slice(5);
const family = () => brideFirst ? t('Rohilla','रोहिल्ला') : t('Lakhmara','लखमारा');
const inviteURL = bride => {
  const base = new URL(html.dataset.side === 'bride' ? '../' : './',location.href);
  const url = new URL(bride ? 'bride/' : './',base);
  if (hindi) url.searchParams.set('lang','hi');
  return url.href;
};
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (brideFirst) {
  $('.pair').prepend($('.bride'));
  $('.pair').append($('.groom'));
  $('.seal').innerHTML='P<span>&amp;</span>A';
}
$$('[data-hi]').forEach(node => node.dataset.en = node.innerHTML);
function languages(){
  html.lang=hindi?'hi':'en';
  for (const node of $$('[data-hi]')) node.innerHTML=t(node.dataset.en,node.dataset.hi);
  for (const btn of $$('.lang')){btn.textContent=t('हिन्दी','English');btn.lang=t('hi','en')}
  const [first,second]=names();
  $$('.first').forEach(el=>el.textContent=first);
  $$('.second').forEach(el=>el.textContent=second);
  $$('.amp').forEach(el=>el.textContent=t('&','एवं'));
  document.title=first+t(' & ',' एवं ')+second+t(' · 18 January 2027',' · 18 जनवरी 2027');
  $('#family-name').textContent=brideFirst?t('Rohilla family','रोहिल्ला परिवार'):t('Lakhmara family','लखमारा परिवार');
  $('#sign').textContent=brideFirst?t('The Rohilla & Lakhmara families','रोहिल्ला एवं लखमारा परिवार'):t('The Lakhmara & Rohilla families','लखमारा एवं रोहिल्ला परिवार');
  $('#sendTo').textContent=t('Send to the '+family()+' family',family()+' परिवार को भेजें');
  $('#switchSide').href=inviteURL(!brideFirst);
  $('#switchSide').textContent=brideFirst?t('Groom’s invitation','वर पक्ष का निमंत्रण'):t('Bride’s invitation','वधू पक्ष का निमंत्रण');
  $('#pull').ariaLabel=t('Pull the pearls or tap to open your invitation','मोती खींचें या निमंत्रण खोलने के लिए यहाँ दबाएँ');
  $('#navOpen').ariaLabel=t('Invitation menu','मेन्यू खोलें');
  $('#month').ariaLabel=t('January 2027, Monday the 18th marked with a heart','सोमवार, 18 जनवरी 2027');
  $('#guests').ariaLabel=t('Guests including you','आपको मिलाकर कुल मेहमान');
  $('#menu').ariaLabel=t('Invitation menu','निमंत्रण मेन्यू');
  $$('.close').forEach(el=>el.ariaLabel=t('Close','बंद करें'));
  $$('[data-step]').forEach((el,i)=>el.ariaLabel=i?t('One more guest','एक अतिथि जोड़ें'):t('One fewer guest','एक अतिथि घटाएँ'));
  $$('.moment').forEach((el,i)=>el.ariaLabel=t('View ','देखें ')+photoNames()[i]);
  $('#linkFeedback').textContent=''; $('#manualLink').hidden=true;
  drawCalendar(); updateTimer(); musicState(); syncAttendance();
}
$$('.lang').forEach(btn=>btn.addEventListener('click',()=>{
  hindi=!hindi; languages();
  history.replaceState(null,'',inviteURL(brideFirst)+location.hash);
}));
function bead(x,y,r,gold=false){
  return '<circle cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="'+r.toFixed(2)+'" fill="url(#'+(gold?'gold':'pearl')+')" stroke="#c1975a" stroke-width=".28"/>';
}
function designPendant(){
  let jewellery='';
  for (let n=0;n<5;n++) jewellery+=bead(42,8+9*n,5,n%2===0);
  jewellery+='<path d="M42 42C37 55 14 60 13 80Q43 93 71 80C70 60 47 55 42 42Z" fill="url(#gold)" stroke="#9a5c20"/>';
  for (let i=-2;i<=2;i++) {
    const x=42+i*12;
    jewellery+='<path d="M42 52Q'+x+' 66 '+x+' '+(82-2*Math.abs(i))+'" fill="none" stroke="#ffe099" stroke-width="2.5"/>';
    jewellery+=bead(x,78-1.8*Math.abs(i),4.8);
    const len=6-Math.abs(i)*2;
    for(let j=0;j<len;j++) jewellery+=bead(x,87-3*Math.abs(i)+j*7,3.6,j%2===0);
    jewellery+=bead(x,90-3*Math.abs(i)+len*7,i===0?8.3:6);
  }
  jewellery+='<path d="M42 54Q60 69 42 72Q24 69 42 54Z" fill="#9f2240" stroke="#f6d183" stroke-width="2"/>';
  $('#jewel').innerHTML=jewellery;
}
const tie=$('.tie'), pull=$('#pull'), wrap=$('.bow-wrap'), lRibbon=$('.r-left'),rRibbon=$('.r-right'),strands=$('#strands');
let drag=null, opening=false, bowWidth=0,coverWidth=0,finished=false, stretch=0, fallbackTimer;
function arrangePearls(){
  if(cover.hidden||opening)return;
  coverWidth=cover.clientWidth;
  bowWidth=pull.clientWidth;
  const mid=coverWidth/2, h=bowWidth*.29;
  strands.setAttribute('width',coverWidth);
  strands.setAttribute('height',h+12);
  const radius=Math.min(3.7,Math.max(1.8,bowWidth*.012));
  const count=Math.floor(mid/(radius*2.15));
  let beads='';
  for(let k=0;k<2;k++){
    let strand='';
    for(let i=0;i<count;i++){
      const x=i/count, y=bowWidth*((k ? .102 : .077) + (k ? .092 : .055)*4*x*(1-x)-x*.078);
      const r=radius*(k?1:.70);
      strand+=bead(x*mid,y,r,(i%(k?8:3))===0);
      if(k && i%Math.max(9,Math.round(count/4))===Math.floor(count/8) && x<.8) {
        strand+=bead(x*mid,y+r*1.9,r*.76,true)+bead(x*mid,y+r*4.25,r*1.55);
      }
    }
    beads+='<g>'+strand+'</g><g transform="translate('+coverWidth+' 0) scale(-1 1)">'+strand+'</g>';
  }
  strands.innerHTML=beads;
}
designPendant();
arrangePearls();
window.addEventListener('resize',arrangePearls);
function setTension(y){
  stretch=y;
  const rad=Math.atan2(y,coverWidth/2);
  const scale=Math.sqrt(1+(2*y/coverWidth)**2);
  lRibbon.style.transform='rotate('+rad+'rad) scaleX('+scale+')';
  rRibbon.style.transform='rotate('+(-rad)+'rad) scaleX('+scale+')';
  tie.style.setProperty('--stretch',y+'px');
  tie.style.setProperty('--tight',Math.max(.52,1-y/(bowWidth*1.4)));
  strands.style.transform='translateY('+.40*y+'px)';
  $('.cue').style.opacity=Math.max(0,1-y/40);
}
function release(){
  const orig=stretch, start=performance.now();
  function tick(now){
    if(drag||opening)return;
    const q=Math.min(1,(now-start)/300);
    setTension(orig*Math.pow(1-q,3));
    if(q<1)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
pull.addEventListener('pointerdown',e=>{
  if(opening||!e.isPrimary||e.button!==0)return;
  drag={y:e.clientY,id:e.pointerId,moved:false};
  pull.setPointerCapture(e.pointerId);
});
pull.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const d=e.clientY-drag.y;
  if(Math.abs(d)>7)drag.moved=true;
  setTension(Math.min(bowWidth*.44,Math.max(0,d*.9)));
});
let blockClick=false;
pull.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const undo=drag.moved&&stretch<Math.min(34,bowWidth*.14);
  drag=null;blockClick=undo;
  if(undo)release();else openInvitation(false);
});
pull.addEventListener('pointercancel',()=>{drag=null;release()});
pull.addEventListener('click',e=>{
  if(!blockClick||!e.detail)openInvitation(false);
  blockClick=false;
});
$('#skip').onclick=()=>openInvitation(true);
const audio=$('#sound'),note=$('#music');
let allowMusic=true;
audio.volume=.42;
function musicState(){
  note.setAttribute('aria-pressed',String(!audio.paused));
  note.ariaLabel=audio.paused?t('Play music','संगीत चलाएँ'):t('Pause music','संगीत रोकें');
  note.title=note.ariaLabel;
}
function playMusic(){audio.play().catch(musicState)}
audio.addEventListener('play',musicState);
audio.addEventListener('pause',musicState);
note.onclick=()=>{allowMusic=audio.paused;allowMusic?playMusic():audio.pause()};
function rain(){
  if(motion.matches)return $('#petals').replaceChildren();
  const container=$('#petals');
  container.replaceChildren();
  for(let i=0;i<(innerWidth<640?10:19);i++){
    let petal=document.createElement('s');
    const rand=(a,b)=>a+(b-a)*Math.random();
    petal.style.cssText='left:'+rand(0,100)+'%;--size:'+rand(7,15)+'px;--strength:'+rand(.36,.78)+';--wind:'+rand(-12,11)+'vw;--time:'+rand(11,25)+'s;--delay:-'+rand(0,20)+'s;--speed:'+rand(2,6)+'s';
    container.appendChild(petal);
  }
}
motion.addEventListener('change',rain);rain();
function showContent(){
  if(finished)return;
  clearTimeout(fallbackTimer);
  finished=true;
  cover.hidden=true;
  main.inert=false;
  $('.tools').hidden=false;
  html.classList.remove('sealed','revealing');
  window.scrollTo({top:0,behavior:'instant'});
  $('#welcome').focus({preventScroll:true});
  startWatch();
  updateScrollFX();
  opening=false;
}
function openInvitation(skip){
  if(opening){
    if(skip){
      $$('.greeting,.scenery').forEach(el=>el.getAnimations().forEach(a=>a.finish()));
      showContent();
    }
    return;
  }
  if(cover.hidden)return;
  opening=true;finished=false;
  if(!skip && allowMusic)playMusic();
  if(skip||motion.matches||!cover.animate){showContent();return}
  html.classList.add('revealing');
  cover.style.background='transparent';
  const easing='cubic-bezier(.34,.02,.22,1)';
  const run=(el,frames,duration,delay=0,ease=easing)=>el.animate(frames,{duration,delay,easing:ease,fill:'forwards'});
  const pullDist=Math.max(stretch,bowWidth*.205);
  const rad=Math.atan2(pullDist,coverWidth/2),wide=1/Math.cos(rad);
  const Y='translateY('+pullDist+'px) ';
  run($('.cue'),[{opacity:0}],130);
  run($('.cover-text'),[{opacity:1},{opacity:0,transform:'translateY(-1.6%)'}],610,220);
  run($('.cover-controls'),[{opacity:0}],350,700);
  run(wrap,[
    {transform:getComputedStyle(wrap).transform,opacity:1},
    {transform:Y+'scale(.84,1.02)',offset:.41},
    {transform:Y+'scale(.35,1.18)',offset:.74,opacity:1},
    {transform:'translateY('+pullDist*1.35+'px) scale(.065,.67)',opacity:0}
  ],830,0,'cubic-bezier(.29,.16,.43,.97)');
  run(strands,[{opacity:1},{opacity:0,transform:'translateY('+pullDist+'px)'}],370,430);
  for(const [side,dir] of [[lRibbon,1],[rRibbon,-1]]){
    const bent='rotate('+(rad*dir)+'rad) scaleX('+wide+')';
    run(side,[
      {transform:getComputedStyle(side).transform},
      {transform:bent,offset:.28},
      {transform:bent,offset:.55,opacity:1},
      {transform:'rotate('+(rad*dir*.36)+'rad) scaleX(.63)',offset:.76},
      {transform:'rotate('+(-rad*dir*.32)+'rad) scaleX(0)',opacity:.3}
    ],1230,0,'cubic-bezier(.26,.18,.58,1)');
  }
  run($('.left',cover),[{transform:'translateX(0)'},{transform:'translateX(-101%)'}],960,1020);
  run($('.right',cover),[{transform:'translateX(0)'},{transform:'translateX(101%)'}],960,1020);
  const curtain=run($('.silk'),[{transform:'translateY(0)'},{transform:'translateY(-104%)'}],1560,1620,'cubic-bezier(.48,.025,.19,1)');
  run($('.scenery'),[{transform:'scale(1.065)'},{transform:'scale(1)'}],1760,1480);
  run($('.greeting'),[{opacity:0,transform:'translateY(1rem)'},{opacity:1,transform:'none'}],890,2580).effect.updateTiming({fill:'both'});
  curtain.finished.then(showContent,()=>{});
  fallbackTimer=setTimeout(()=>{if(opening)showContent()},3550);
}
function replay(){
  if($('#menu').open)$('#menu').close();
  if(opening)return;
  audio.pause();
  audio.currentTime=0;
  window.scrollTo({top:0,behavior:'instant'});
  for(const anim of document.getAnimations()){
    if(anim.animationName || anim.transitionProperty)continue;
    if(anim.effect?.target && (cover.contains(anim.effect.target)||$('#welcome').contains(anim.effect.target)))anim.cancel();
  }
  cover.style.background='';cover.hidden=false;main.inert=true;
  html.classList.add('sealed');$('.tools').hidden=true;finished=false;
  if(observer)observer.disconnect();
  $$('[data-animate],.fx').forEach(el=>el.classList.remove('in-view'));
  if(progressBar)progressBar.classList.remove('on');
  const sceneryImg=$('.scenery img'),greet=$('.greeting');
  if(sceneryImg)sceneryImg.style.transform='';
  if(greet){greet.style.transform='';greet.style.opacity=''}
  arrangePearls();setTension(0);
  pull.focus({preventScroll:true});
}
$$('.repeat').forEach(btn=>btn.onclick=replay);
window.addEventListener('keydown',e=>{
  if(!cover.hidden&&e.key==='Escape'){e.preventDefault();openInvitation(true)}
});

// Date, countdown and calendar export
const ceremony=Date.parse('2027-01-18T19:15:00+05:30');
function drawCalendar(){
  const weekdays=t(['Su','Mo','Tu','We','Th','Fr','Sa'],['रवि','सोम','मंगल','बुध','गुरु','शुक्र','शनि']);
  let grid=weekdays.map((day,i)=>'<b style="--d:'+i+'">'+day+'</b>').join('');
  const initial=new Date(Date.UTC(2027,0,1)).getUTCDay();
  grid+='<span></span>'.repeat(initial);
  for(let d=1;d<=31;d++){
    const idx=d+6;
    grid+=d===18?'<span class="chosen" style="--d:'+idx+'"><svg viewBox="0 0 56 53"><path d="M28 48C16 38 3 29 3 16C3 3 19-2 28 11C37-2 53 3 53 16C53 29 41 38 28 48Z"/></svg><em>18</em></span>':'<span style="--d:'+idx+'">'+d+'</span>';
  }
  $('#month').innerHTML=grid;
  const summary=names().join(t(' & ',' एवं '))+t(' · Wedding',' · शुभ विवाह');
  const address='C.L. Farms, Rewari Road, Narnaul, Dist. Mahendragarh, Haryana, India';
  const details=brideFirst
    ? t('Dinner at 7:15 PM IST. Reception of Barat at 8:15 PM IST. Phere – Shubh Lagan Anusar. Vidai – Taron Ki Chhaon Mein.',
        'प्रीति भोज शाम 7:15 बजे। बारात स्वागत रात्रि 8:15 बजे। फेरे शुभ लग्नानुसार। विदाई तारों की छाँव में।')
    : t('Dinner at 7:15 PM IST. Reception of Barat at 8:15 PM IST. Phere – Shubh Lagan Anusar.',
        'प्रीति भोज शाम 7:15 बजे। बारात स्वागत रात्रि 8:15 बजे। फेरे शुभ लग्नानुसार।');
  const query=new URLSearchParams({action:'TEMPLATE',text:summary,dates:'20270118/20270119',location:address,details,ctz:'Asia/Kolkata'});
  $('#googleCal').href='https://calendar.google.com/calendar/render?'+query;
  const cal=['BEGIN:VCALENDAR','VERSION:2.0','CALSCALE:GREGORIAN','PRODID:-//Akash Priya//Wedding Invitation//EN',
    'BEGIN:VEVENT','UID:20270118-akash-priya@'+location.hostname,'DTSTAMP:20261221T000000Z','DTSTART;VALUE=DATE:20270118','DTEND;VALUE=DATE:20270119',
    'SUMMARY:'+summary,'LOCATION:'+address.replaceAll(',','\\,'),'DESCRIPTION:'+details,'END:VEVENT','END:VCALENDAR',''];
  const fold=line=>{
    let out='',size=0;
    for (const ch of line){const b=new TextEncoder().encode(ch).length;if(size+b>74){out+='\r\n ';size=1}size+=b;out+=ch}
    return out;
  };
  const ics=$('#ical');
  if(ics.href.startsWith('blob:'))URL.revokeObjectURL(ics.href);
  ics.href=URL.createObjectURL(new Blob([cal.map(fold).join('\r\n')],{type:'text/calendar;charset=utf-8'}));
}
function updateTimer(){
  const remaining=Math.floor((ceremony-Date.now())/1000);
  if(remaining<=0){
    $('.clock').hidden=true;
    $('#until').textContent=remaining>=-43200?t('The celebrations have begun','शुभ विवाह की मंगल बेला आ गई'):t('With love and gratitude','सप्रेम आभार');
    return;
  }
  [Math.floor(remaining/86400),Math.floor(remaining/3600)%24,Math.floor(remaining/60)%60,remaining%60].forEach((value,i)=>{
    const node=$('#'+['days','hours','minutes','seconds'][i]);
    const newValue=String(value).padStart(2,'0');
    if(node.textContent!==newValue){
      node.textContent=newValue;
      if(!motion.matches&&cover.hidden){
        node.classList.remove('tick');
        void node.offsetWidth;
        node.classList.add('tick');
      }
    }
  });
}
setInterval(updateTimer,1000);
$('#calendarOpen').onclick=()=>$('#calendarDialog').showModal();
// Pleated silk fans, each rib pivots separately.
function makeFan(el,n){
  const tones=[['#124d4f','#58aaa0','#d2edce'],['#8e3459','#dc819d','#ffe1bc'],['#a34c23','#e59c43','#fff0a2'],['#57396e','#a77dac','#f3ddef']][n];
  const id='fold'+n;
  let art='<svg viewBox="0 0 300 190" aria-hidden="true"><defs><linearGradient id="'+id+'"><stop stop-color="'+tones[0]+'"/><stop offset=".46" stop-color="'+tones[2]+'"/><stop offset=".53" stop-color="'+tones[1]+'"/><stop offset="1" stop-color="'+tones[0]+'"/></linearGradient></defs>';
  const rib='<path d="M150 150L140.5 12Q143 8 150 6Q157 8 159.5 12Z" fill="url(#'+id+')" stroke="#a56b30" stroke-width=".5"/>'+
    '<path d="M141 12Q150 6 159 12M141 16Q150 11 159 16M142 32Q150 34 158 32M143 40Q150 42 157 40M144 59Q150 60 156 59" stroke="#ffe5a1" fill="none" stroke-width="1.25"/>'+
    '<path d="M150 150V76M150 48V16" stroke="#fff3c2" stroke-width=".85"/>'+
    '<path d="M150 43C136 61 150 61 150 61C150 61 164 61 150 43ZM150 68Q142 86 150 97Q158 86 150 68Z" fill="'+tones[0]+'" stroke="#ffe7a5" stroke-width="1"/>'+
    bead(150,24,4,true)+bead(150,24,2)+bead(150,54,2.3)+bead(150,104,1.9,true)+
    '<path d="M150 150L147 109L150 103L153 109Z" fill="url(#gold)"/>';
  for(let k=-11;k<=11;k++)art+='<g class="rib" style="--rotate:'+k*7.67+'deg">'+rib+'</g>';
  art+='<g>'+bead(150,150,24,true)+'<circle cx="150" cy="150" r="20" fill="'+tones[0]+'" stroke="#eed597" stroke-width="2"/>';
  for(let j=0;j<12;j++)art+='<ellipse cx="150" cy="139" rx="2.8" ry="6.2" transform="rotate('+(30*j)+' 150 150)" fill="url(#gold)"/>';
  art+=bead(150,150,6)+bead(150,177,3.5,true)+bead(150,184,4.3)+'</g></svg>';
  el.innerHTML=art;
}
$$('.fan').forEach(makeFan);
let observer;
const progressBar=document.createElement('div');
progressBar.id='progress';
progressBar.setAttribute('aria-hidden','true');
document.body.appendChild(progressBar);

function prepareReveal(){
  const groups=[
    ['.families > *',0,.09,''],
    ['.calendar-wrap > .title,.calendar-wrap > .line-link',0,.14,''],
    ['.countdown',0,.1,'fx-zoom'],
    ['.events .overline,.events .title,.events .line-link',0,.1,''],
    ['.moments .ornament,.moments .title',0,.1,''],
    ['.venue .arch',0,.05,'fx-zoom'],
    ['.venue-info > *',0,.09,''],
    ['.reply .rsvp-heading,.reply .rsvp-names,.reply .title',0,.1,''],
    ['.paper',.08,0,'fx-zoom'],
    ['footer > *',0,.1,'']
  ];
  for(const [selector,base,step,variant] of groups){
    $$(selector).forEach((el,i)=>{
      el.classList.add('fx');
      if(variant)el.classList.add(variant);
      const delay=base+i*step;
      if(delay)el.style.setProperty('--fx-delay',delay.toFixed(2)+'s');
    });
  }
}
prepareReveal();

function startWatch(){
  const targets=$$('[data-animate],.fx');
  if(!('IntersectionObserver' in window)||motion.matches){
    targets.forEach(el=>el.classList.add('in-view'));return;
  }
  observer=new IntersectionObserver(entries=>{
    for(const en of entries) if(en.isIntersecting){
      en.target.classList.add('in-view');
      observer.unobserve(en.target);
    }
  },{threshold:.14,rootMargin:'0px 0px -6% 0px'});
  targets.forEach(el=>observer.observe(el));
}

// Smooth scroll progress bar, hero parallax & active nav highlight
let scrollTicking=false;
const navLinks=$$('#menu nav a');
const sections=navLinks.map(a=>$(a.getAttribute('href'))).filter(Boolean);
function updateScrollFX(){
  scrollTicking=false;
  if(!cover.hidden){progressBar.classList.remove('on');return}
  const y=window.scrollY;
  const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
  const ratio=Math.min(1,Math.max(0,y/max));
  progressBar.style.setProperty('--p',ratio.toFixed(4));
  progressBar.classList.toggle('on',y>20);
  if(!motion.matches){
    const vh=window.innerHeight;
    if(y<vh*1.15){
      const img=$('.scenery img'),greet=$('.greeting');
      if(img)img.style.transform='translate3d(0,'+(y*.14).toFixed(1)+'px,0) scale('+(1+y*.00008).toFixed(4)+')';
      if(greet){
        greet.style.transform='translate3d(0,'+(y*.22).toFixed(1)+'px,0)';
        greet.style.opacity=String(Math.max(0,1-y/(vh*.72)).toFixed(3));
      }
    }
  }
  let currentId=sections[0]?.id;
  for(const sec of sections){
    if(sec.getBoundingClientRect().top<=window.innerHeight*.38)currentId=sec.id;
  }
  navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+currentId));
}
window.addEventListener('scroll',()=>{
  if(!scrollTicking){scrollTicking=true;requestAnimationFrame(updateScrollFX)}
},{passive:true});
// Ceremony photographs
let photoIndex=0;
const photoNames=()=>t(['Bridal juttis','Mehndi','The sacred fire'],['दुल्हन की जूतियाँ','मेहंदी','पवित्र अग्नि']);
const viewer=$('#viewer');
function showPhoto(i){
  photoIndex=(i+3)%3;
  const snap=$('.snapshot',viewer);
  snap.className='snapshot shot-'+photoIndex;
  if(!motion.matches){void snap.offsetWidth;snap.classList.add('swap')}
  $('#photo-label').textContent=photoNames()[photoIndex];
  if(!viewer.open)viewer.showModal();
}
$$('.moment').forEach((el,i)=>el.onclick=()=>showPhoto(i));
$('#prev').onclick=()=>showPhoto(photoIndex-1);
$('#next').onclick=()=>showPhoto(photoIndex+1);
viewer.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight')showPhoto(photoIndex+1);
  if(e.key==='ArrowLeft')showPhoto(photoIndex-1);
});
let x0=0;
$('.photo').ontouchstart=e=>{x0=e.touches[0].clientX};
$('.photo').ontouchend=e=>{let delta=e.changedTouches[0].clientX-x0;if(Math.abs(delta)>50)showPhoto(photoIndex+(delta<0?1:-1))};
// Guest reply stays on the device until the guest chooses WhatsApp.
const guestCount=$('#guests'),form=$('#reply'),checklist=$$('#joins input');
const attending=()=>form.elements.going.value==='yes';
function syncAttendance(){
  $('#attendance').hidden=!attending();
  guestCount.disabled=!attending();
  checklist.forEach(c=>c.disabled=!attending()||(!brideFirst&&c.closest('.bride-only')));
  $('#joins').disabled=!attending();
  checklist[0].setCustomValidity(attending()&&!checklist.some(c=>c.checked&&!c.disabled)?t('Select at least one celebration.','कम से कम एक कार्यक्रम चुनें।'):'');
  $('[data-step="-1"]').disabled=guestCount.valueAsNumber<=1;
  $('[data-step="1"]').disabled=guestCount.valueAsNumber>=99;
  $('#guest').setCustomValidity($('#guest').value&&!$('#guest').value.trim()?t('Please enter your name.','कृपया अपना नाम लिखें।'):'');
}
form.addEventListener('input',syncAttendance);
form.addEventListener('change',syncAttendance);
$$('[data-step]').forEach(btn=>btn.onclick=()=>{
  guestCount.value=Math.max(1,Math.min(99,Math.round(Number(guestCount.value)||1)+Number(btn.dataset.step)));
  syncAttendance();
});
for(const phone of recipientNumbers){
  const a=document.createElement('a');
  a.href='tel:+91'+phone;
  a.innerHTML='<svg class="icon"><use href="#phone"/></svg>'+formatted(phone);
  $('#phones').append(a);
  $('#recipient').append(new Option(formatted(phone),phone));
}
function setDestination(){
  $('#send').href='https://wa.me/91'+$('#recipient').value+'?text='+encodeURIComponent($('#msg').textContent);
}
$('#recipient').onchange=setDestination;
form.onsubmit=e=>{
  e.preventDefault();
  const guests=guestCount.valueAsNumber,guest=$('#guest').value.trim(),wish=$('#wish').value.trim();
  const greeting=t('Dear ','नमस्ते ')+names().join(t(' & ',' एवं '))+',';
  const yes= guests>1?t('We’re delighted to join you on 18 January 2027.','18 जनवरी 2027 को हम सपरिवार अवश्य आएँगे।'):t('I’m delighted to join you on 18 January 2027.','18 जनवरी 2027 को मेरी उपस्थिति निश्चित है।');
  const no=t('I’m sorry to miss your wedding on 18 January 2027. Sending you both my warmest wishes.','क्षमा करें, 18 जनवरी 2027 को आना संभव नहीं होगा। आप दोनों को हार्दिक शुभकामनाएँ।');
  let msg=[greeting,'',attending()?yes:no];
  if(attending()){
    const celebrations=checklist.filter(c=>c.checked&&!c.disabled).map(c=>c.nextElementSibling.textContent);
    msg.push(t('Guests including me · ','कुल मेहमान · ')+guests,celebrations.join(', '));
  }
  if(wish)msg.push('',wish);
  msg.push('',guest);
  $('#msg').textContent=msg.join('\n');
  setDestination();
  $('#msgFeedback').textContent='';
  $('#preview').showModal();
};
$('#edit').onclick=()=>{$('#preview').close();$('#guest').focus()};
async function copyText(value,node,fallback){
  try{await navigator.clipboard.writeText(value);node.textContent=t('Copied','कॉपी हो गया')}
  catch(err){
    const range=document.createRange();
    if(fallback instanceof HTMLInputElement){fallback.hidden=false;fallback.value=value;fallback.select()}
    else{range.selectNodeContents(fallback);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range)}
    node.textContent=t('Select Copy on your device.','अपने उपकरण पर कॉपी चुनें।');
  }
}
$('#copy').onclick=()=>copyText($('#msg').textContent,$('#msgFeedback'),$('#msg'));
$('#copyInvite').onclick=()=>copyText(inviteURL(brideFirst),$('#linkFeedback'),$('#manualLink'));
$('#navOpen').onclick=()=>{$('#linkFeedback').textContent='';$('#manualLink').hidden=true;$('#menu').showModal()};
$$('[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  e.preventDefault();
  if($('#menu').open)$('#menu').close();
  const target=$(a.getAttribute('href'));
  if(!target)return;
  target.setAttribute('tabindex','-1');
  target.focus({preventScroll:true});
  target.scrollIntoView({behavior:motion.matches?'instant':'smooth',block:'start'});
}));
$$('dialog').forEach(d=>d.addEventListener('click',e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
}));
languages();
