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
const recipientNumbers = brideFirst ? ['9255480786','7015960709','9991748940'] : ['9416443341','9416065946','9466323469','9812477177'];
const recipientContacts = brideFirst ? [
  { name: 'Arun Rohilla', hi: 'अरुण रोहिल्ला', phone: '9255480786' },
  { name: 'Aman Rohilla', hi: 'अमन रोहिल्ला', phone: '7015960709' },
  { name: 'Tarun Rohilla', hi: 'तरुण रोहिल्ला', phone: '9991748940' }
] : [
  { name: 'Babu Lal Verma', hi: 'बाबू लाल वर्मा', phone: '9416443341' },
  { name: 'Tribhuwan Verma', hi: 'त्रिभुवन वर्मा', phone: '9416065946' },
  { name: 'Sanjay Verma', hi: 'संजय वर्मा', phone: '9466323469' },
  { name: 'Ajay Verma', hi: 'अजय वर्मा', phone: '9812477177' }
];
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
  const intro=$('#familiesIntro');
  if(intro){
    intro.innerHTML='<strong>Smt. Shakuntla Devi w/o Late Sh. Ramniwas Rohilla</strong><br>Requests the honour of your gracious presence on the occasion of the wedding ceremony of her loving Grand Daughter';
    intro.dataset.hi='<strong>श्रीमती शकुंतला देवी धर्मपत्नी स्व. श्री रामनिवास रोहिल्ला</strong><br>अपनी प्रिय पौत्री के शुभ विवाह समारोह के पावन अवसर पर आपकी गरिमामयी उपस्थिति की सादर कामना करती हैं।';
  }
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
  $('#switchSide').href=inviteURL(!brideFirst);
  $('#switchSide').textContent=brideFirst?t('Groom’s invitation','वर पक्ष का निमंत्रण'):t('Bride’s invitation','वधू पक्ष का निमंत्रण');
  $('#pull').ariaLabel=t('Tap or pull to open your invitation','निमंत्रण खोलने के लिए दबाएँ या खींचें');
  $('#navOpen').ariaLabel=t('Invitation menu','मेन्यू खोलें');
  $('#month').ariaLabel=t('January 2027, Monday the 18th marked with a heart','सोमवार, 18 जनवरी 2027');
  $('#menu').ariaLabel=t('Invitation menu','निमंत्रण मेन्यू');
  $$('.close').forEach(el=>el.ariaLabel=t('Close','बंद करें'));
  $$('.moment').forEach((el,i)=>el.ariaLabel=t('View ','देखें ')+photoNames()[i]);
  $('#linkFeedback').textContent=''; $('#manualLink').hidden=true;
  renderRSVP(); drawCalendar(); updateTimer(); musicState();
}
function renderRSVP(){
  const list=$('#rsvpList');
  if(!list)return;
  const pairEn=brideFirst?'Priya & Akash':'Akash & Priya';
  const pairHi=brideFirst?'प्रिया एवं आकाश':'आकाश एवं प्रिया';
  list.innerHTML=recipientContacts.map(c=>{
    const displayName=t(c.name,c.hi);
    const readyMsg=t(
      'Namaste '+c.name+', we received the wedding invitation for '+pairEn+' (18 January 2027, C.L. Farms, Narnaul). Warm regards!',
      'नमस्ते '+c.hi+', हमें '+pairHi+' के शुभ विवाह (18 जनवरी 2027, सी. एल. फार्म्स, नारनौल) का निमंत्रण प्राप्त हुआ। सादर!'
    );
    const waHref='https://wa.me/91'+c.phone+'?text='+encodeURIComponent(readyMsg);
    return '<div class="rsvp-person">'+
      '<div class="rsvp-person-info">'+
        '<span class="rsvp-person-name">'+displayName+'</span>'+
        '<span class="rsvp-person-num">'+formatted(c.phone)+'</span>'+
      '</div>'+
      '<div class="rsvp-person-actions">'+
        '<a class="rsvp-btn call" href="tel:+91'+c.phone+'"><svg class="icon"><use href="#phone"/></svg><span>'+t('Call','कॉल')+'</span></a>'+
        '<a class="rsvp-btn wa" href="'+waHref+'" target="_blank" rel="noopener noreferrer"><svg class="icon"><use href="#chat"/></svg><span>'+t('WhatsApp','व्हाट्सऐप')+'</span></a>'+
      '</div>'+
    '</div>';
  }).join('');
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
function fadeInMusic(targetVol=.42,duration=1900){
  if(!allowMusic)return;
  audio.volume=0.02;
  audio.play().then(()=>{
    const start=performance.now();
    function step(now){
      if(audio.paused||!allowMusic)return;
      const p=Math.min(1,(now-start)/duration);
      audio.volume=Math.min(targetVol,0.02+(targetVol-0.02)*(1-Math.pow(1-p,2)));
      if(p<1)requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }).catch(()=>{audio.volume=targetVol;musicState()});
}
function playTempleBell(){
  if(!allowMusic||motion.matches)return;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    const ctx=new AC();
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const now=ctx.currentTime;
    const master=ctx.createGain();
    master.gain.setValueAtTime(0.001,now);
    master.gain.linearRampToValueAtTime(0.18,now+0.022);
    master.gain.exponentialRampToValueAtTime(0.0008,now+3.6);
    master.connect(ctx.destination);
    const partials=[
      [528,1.0,3.5],
      [1056,0.42,2.6],
      [1584,0.24,1.9],
      [2118,0.14,1.3],
      [2812,0.08,0.9]
    ];
    for(const [freq,amp,decay] of partials){
      const osc=ctx.createOscillator();
      const g=ctx.createGain();
      osc.type='sine';
      osc.frequency.setValueAtTime(freq,now);
      osc.frequency.exponentialRampToValueAtTime(freq*0.997,now+decay);
      g.gain.setValueAtTime(amp,now);
      g.gain.exponentialRampToValueAtTime(0.0005,now+decay);
      osc.connect(g).connect(master);
      osc.start(now);
      osc.stop(now+decay+0.1);
    }
    setTimeout(()=>ctx.close().catch(()=>{}),3900);
  }catch(_){}
}
audio.addEventListener('play',musicState);
audio.addEventListener('pause',musicState);
note.onclick=()=>{allowMusic=audio.paused;if(allowMusic){audio.volume=.42;playMusic()}else audio.pause()};
function rain(){
  if(motion.matches)return $('#petals').replaceChildren();
  const container=$('#petals');
  container.replaceChildren();
  const total=innerWidth<640?13:24;
  for(let i=0;i<total;i++){
    let petal=document.createElement('s');
    const rand=(a,b)=>a+(b-a)*Math.random();
    const depth=i%3;
    const size=depth===0?rand(6,10):depth===1?rand(9,14):rand(13,20);
    const strength=depth===0?rand(.28,.5):depth===1?rand(.4,.68):rand(.55,.82);
    const time=depth===0?rand(18,29):depth===1?rand(12,21):rand(9,15);
    petal.className=depth===0?'far':depth===2?'near':'';
    petal.style.cssText='left:'+rand(0,100)+'%;--size:'+size.toFixed(1)+'px;--strength:'+strength.toFixed(2)+';--wind:'+rand(-14,13).toFixed(1)+'vw;--time:'+time.toFixed(1)+'s;--delay:-'+rand(0,22).toFixed(1)+'s;--speed:'+rand(2,6).toFixed(1)+'s';
    container.appendChild(petal);
  }
}
motion.addEventListener('change',rain);rain();
let dustRAF=0;
function burstGoldDust(cx,cy){
  const canvas=$('#goldDust');
  if(!canvas||motion.matches)return;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const w=window.innerWidth,h=window.innerHeight;
  canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const colors=['#fff7d6','#f7d486','#e2b15c','#ffdcb0','#fffaf0'];
  const particles=Array.from({length:68},(_,i)=>{
    const angle=(Math.PI*2*i/68)+(Math.random()-0.5)*0.45;
    const speed=1.4+Math.random()*5.8;
    return {
      x:cx+(Math.random()-0.5)*28,
      y:cy+(Math.random()-0.5)*22,
      vx:Math.cos(angle)*speed,
      vy:Math.sin(angle)*speed-1.35,
      r:1.2+Math.random()*3.4,
      alpha:0.9+Math.random()*0.1,
      life:0,
      maxLife:1100+Math.random()*1350,
      twinkle:Math.random()*Math.PI*2,
      color:colors[i%colors.length]
    };
  });
  const start=performance.now();
  cancelAnimationFrame(dustRAF);
  function draw(now){
    const elapsed=now-start;
    ctx.clearRect(0,0,w,h);
    let alive=false;
    for(const p of particles){
      if(elapsed>p.maxLife)continue;
      alive=true;
      const q=elapsed/p.maxLife;
      p.x+=p.vx*0.97;
      p.y+=p.vy*0.97+0.025*elapsed/120;
      p.vx*=0.985;
      p.vy*=0.985;
      const fade=(1-q*q)*(0.72+0.28*Math.sin(p.twinkle+elapsed*0.012));
      ctx.globalAlpha=Math.max(0,p.alpha*fade);
      ctx.fillStyle=p.color;
      ctx.shadowColor='#f5ca79';
      ctx.shadowBlur=10;
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.r*(1-q*0.45),0,Math.PI*2);
      ctx.fill();
    }
    ctx.globalAlpha=1;
    if(alive)dustRAF=requestAnimationFrame(draw);
    else ctx.clearRect(0,0,w,h);
  }
  dustRAF=requestAnimationFrame(draw);
}
let autoOpenTimer=null,autoScrollTimer=null,autoScrollRAF=0,autoScrolling=false,autoScrollStoppedByUser=false;
let cachedMaxScroll=1;
function measureMaxScroll(){
  cachedMaxScroll=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
}
window.addEventListener('resize',measureMaxScroll,{passive:true});
function scheduleAutoOpen(delay=5000){
  clearTimeout(autoOpenTimer);
  autoOpenTimer=setTimeout(()=>{
    if(cover.hidden||opening)return;
    if(drag){scheduleAutoOpen(1000);return}
    openInvitation(false);
  },delay);
}
function stopAutoScroll(byUser=false){
  clearTimeout(autoScrollTimer);
  cancelAnimationFrame(autoScrollRAF);
  autoScrolling=false;
  if(byUser)autoScrollStoppedByUser=true;
}
function buildScrollStops(){
  measureMaxScroll();
  const vh=window.innerHeight;
  const stops=[0];
  for(const sec of $$('#welcome,#date,#events,#moments,#venue,#rsvp')){
    const top=Math.max(0,Math.min(cachedMaxScroll,Math.round(sec.getBoundingClientRect().top+window.scrollY)));
    if(top>stops[stops.length-1]+vh*0.25)stops.push(top);
    const h=sec.offsetHeight;
    if(h>vh*1.32){
      for(let off=vh*0.78;off<h-vh*0.45;off+=vh*0.78){
        const sub=Math.min(cachedMaxScroll,Math.round(top+off));
        if(sub>stops[stops.length-1]+vh*0.25)stops.push(sub);
      }
    }
  }
  if(cachedMaxScroll>stops[stops.length-1]+vh*0.18)stops.push(cachedMaxScroll);
  return stops;
}
function easeInOutCubic(t){
  return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
}
function glideToNextStop(){
  if(!autoScrolling||!cover.hidden||motion.matches||document.querySelector('dialog[open]')){
    stopAutoScroll(false);return;
  }
  const stops=buildScrollStops();
  const curY=window.scrollY;
  const target=stops.find(s=>s>curY+24);
  if(target===undefined){stopAutoScroll(false);return}
  const dist=target-curY;
  const duration=Math.min(2000,Math.max(1150,dist*1.6));
  const start=performance.now();
  function frame(now){
    if(!autoScrolling||!cover.hidden||motion.matches||document.querySelector('dialog[open]')){
      stopAutoScroll(false);return;
    }
    const p=Math.min(1,(now-start)/duration);
    window.scrollTo({top:Math.round(curY+dist*easeInOutCubic(p)),behavior:'instant'});
    if(p<1){
      autoScrollRAF=requestAnimationFrame(frame);
    }else{
      if(target>=cachedMaxScroll-2){stopAutoScroll(false);return}
      autoScrollTimer=setTimeout(glideToNextStop,5500);
    }
  }
  autoScrollRAF=requestAnimationFrame(frame);
}
function scheduleAutoScroll(delay=5000){
  if(motion.matches||autoScrollStoppedByUser)return;
  clearTimeout(autoScrollTimer);
  autoScrollTimer=setTimeout(()=>{
    if(!cover.hidden||motion.matches||autoScrollStoppedByUser||document.querySelector('dialog[open]'))return;
    measureMaxScroll();
    if(window.scrollY>=cachedMaxScroll-2)return;
    autoScrolling=true;
    glideToNextStop();
  },delay);
}
['wheel','touchstart','pointerdown'].forEach(ev=>{
  window.addEventListener(ev,()=>{if(cover.hidden)stopAutoScroll(true)},{passive:true});
});
window.addEventListener('keydown',e=>{
  if(cover.hidden&&['ArrowDown','ArrowUp','PageDown','PageUp','Space','Home','End'].includes(e.code))stopAutoScroll(true);
});
function showContent(){
  if(finished)return;
  clearTimeout(fallbackTimer);
  clearTimeout(autoOpenTimer);
  finished=true;
  cover.hidden=true;
  main.inert=false;
  $('.tools').hidden=false;
  html.classList.remove('sealed','revealing');
  window.scrollTo({top:0,behavior:'instant'});
  $('#welcome').focus({preventScroll:true});
  startWatch();
  measureMaxScroll();
  updateScrollFX();
  opening=false;
  autoScrollStoppedByUser=false;
  scheduleAutoScroll(5500);
}
function openInvitation(skip){
  if(opening){
    if(skip){
      $$('.greeting,.greeting .names,.scenery,#goldenGlow').forEach(el=>el.getAnimations().forEach(a=>a.finish()));
      showContent();
    }
    return;
  }
  if(cover.hidden)return;
  clearTimeout(autoOpenTimer);
  opening=true;finished=false;
  if(skip||motion.matches||!cover.animate){
    if(!skip && allowMusic){audio.volume=.42;playMusic()}
    showContent();return;
  }
  // 1. Soft temple bell rings immediately inside the user's tap/pull gesture
  playTempleBell();
  // 2. Golden dust scatters radially from the knot
  const knotRect=pull.getBoundingClientRect();
  burstGoldDust(knotRect.left+knotRect.width/2,knotRect.top+knotRect.height*0.42+stretch);

  html.classList.add('revealing');
  cover.style.background='transparent';
  const easing='cubic-bezier(.34,.02,.22,1)';
  const run=(el,frames,duration,delay=0,ease=easing)=>el.animate(frames,{duration,delay,easing:ease,fill:'forwards'});
  const pullDist=Math.max(stretch,bowWidth*.22);
  const rad=Math.atan2(pullDist,coverWidth/2),wide=1/Math.cos(rad);
  const Y='translateY('+pullDist+'px) ';

  run($('.cue'),[{opacity:0}],160);
  run($('.cover-text'),[{opacity:1},{opacity:0,transform:'translateY(-2%)'}],680,260);
  run($('.cover-controls'),[{opacity:0}],380,820);

  // 3. Realistic silk ribbon untying with gentle fabric wave
  run(wrap,[
    {transform:getComputedStyle(wrap).transform,opacity:1},
    {transform:Y+'scale(.85,1.03)',offset:.38},
    {transform:Y+'scale(.32,1.18)',offset:.76,opacity:1},
    {transform:'translateY('+pullDist*1.38+'px) scale(.06,.66)',opacity:0}
  ],960,0,'cubic-bezier(.26,.14,.42,.96)');
  run(strands,[{opacity:1},{opacity:0,transform:'translateY('+pullDist*1.08+'px)'}],450,460);
  for(const [side,dir] of [[lRibbon,1],[rRibbon,-1]]){
    const bent='rotate('+(rad*dir)+'rad) scaleX('+wide+')';
    run(side,[
      {transform:getComputedStyle(side).transform},
      {transform:bent,offset:.26},
      {transform:'rotate('+(rad*dir*1.06)+'rad) scaleX('+(wide*1.01)+')',offset:.46,opacity:1},
      {transform:'rotate('+(rad*dir*.34)+'rad) scaleX(.62)',offset:.74},
      {transform:'rotate('+(-rad*dir*.36)+'rad) scaleX(0)',opacity:.2}
    ],1450,0,'cubic-bezier(.24,.16,.56,1)');
  }

  // 4. Embroidered panels glide apart smoothly
  run($('.left',cover),[{transform:'translateX(0)'},{transform:'translateX(-102%)'}],1150,1080);
  run($('.right',cover),[{transform:'translateX(0)'},{transform:'translateX(102%)'}],1150,1080);

  // 5. Gentle golden light bloom as the invitation opens
  const glow=$('#goldenGlow');
  if(glow){
    run(glow,[
      {opacity:0,transform:'scale(.55)'},
      {opacity:.78,transform:'scale(1.12)',offset:.42},
      {opacity:0,transform:'scale(1.55)'}
    ],1950,1220,'cubic-bezier(.22,.6,.36,1)');
  }

  // 6. Palace scene appears with subtle camera zoom as shehnai fades in (~1.45s)
  setTimeout(()=>{if(opening||finished)fadeInMusic(.42,2100)},1450);
  const curtain=run($('.silk'),[{transform:'translateY(0)'},{transform:'translateY(-105%)'}],1700,1620,'cubic-bezier(.46,.02,.2,1)');
  run($('.scenery'),[{transform:'scale(1.12)'},{transform:'scale(1)'}],2400,1520,'cubic-bezier(.22,.67,.22,1)');

  // 7. Greeting fades in & couple names reveal with silky handwriting wipe (~4.5s total)
  const greetingEl=$('.greeting');
  run(greetingEl,[{opacity:0,transform:'translateY(.85rem)'},{opacity:1,transform:'none'}],760,2620).effect.updateTiming({fill:'both'});
  const nameEl=$('.greeting .names');
  let nameAnim=null;
  if(nameEl){
    nameEl.classList.add('writing');
    nameAnim=run(nameEl,[
      {clipPath:'inset(-45% 100% -65% -15%)',opacity:.25},
      {clipPath:'inset(-45% -15% -65% -15%)',opacity:1}
    ],1550,2760,'cubic-bezier(.32,.04,.24,1)');
    nameAnim.effect.updateTiming({fill:'both'});
    nameAnim.finished.then(()=>{
      nameAnim.cancel();
      nameEl.classList.remove('writing');
    },()=>{});
  }
  const subParts=$$('.greeting .invocation,.greeting .overline,.greeting .invitation-line,.greeting .when');
  subParts.forEach((el,i)=>{
    run(el,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],650,2950+i*140).effect.updateTiming({fill:'both'});
  });

  curtain.finished.then(()=>{
    setTimeout(()=>{
      if(nameEl)nameEl.classList.remove('writing');
      showContent();
    },1200);
  },()=>{});
  fallbackTimer=setTimeout(()=>{if(opening)showContent()},4850);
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
  cancelAnimationFrame(dustRAF);
  const dust=$('#goldDust');if(dust){const c=dust.getContext('2d');if(c)c.clearRect(0,0,dust.width,dust.height)}
  const nm=$('.greeting .names');if(nm)nm.classList.remove('writing');
  cover.style.background='';cover.hidden=false;main.inert=true;
  html.classList.add('sealed');$('.tools').hidden=true;finished=false;
  if(observer)observer.disconnect();
  $$('[data-animate],.fx').forEach(el=>el.classList.remove('in-view'));
  if(mauli)mauli.classList.remove('on');
  const sceneryImg=$('.scenery img'),greet=$('.greeting');
  if(sceneryImg)sceneryImg.style.transform='';
  if(greet){greet.style.transform='';greet.style.opacity=''}
  stopAutoScroll(false);
  autoScrollStoppedByUser=false;
  arrangePearls();setTension(0);
  pull.focus({preventScroll:true});
  scheduleAutoOpen(5000);
}
$$('.repeat').forEach(btn=>btn.onclick=replay);
scheduleAutoOpen(5000);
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
  const tones=[['#124d4f','#58aaa0','#d2edce'],['#8e3459','#dc819d','#ffe1bc'],['#a34c23','#e59c43','#fff0a2'],['#57396e','#a77dac','#f3ddef']][n%4];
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
const mauli=document.createElement('div');
mauli.id='mauli';
mauli.setAttribute('aria-hidden','true');
mauli.innerHTML='<div class="mauli-track"></div><div class="mauli-fill"></div>';
document.body.appendChild(mauli);

function prepareReveal(){
  const groups=[
    ['.families > *',0,.09,''],
    ['.calendar-wrap > .title,.calendar-wrap > .line-link',0,.14,''],
    ['.countdown',0,.1,'fx-zoom'],
    ['.events .overline,.events .title,.events .line-link',0,.1,''],
    ['.moments .ornament,.moments .title',0,.1,''],
    ['.venue .arch',0,.05,'fx-zoom'],
    ['.venue-info > *',0,.09,''],
    ['.reply .rsvp-heading,.reply .rsvp-list',0,.1,''],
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

// Sacred mauli thread progress, hero parallax & active nav highlight
let scrollTicking=false;
const navLinks=$$('#menu nav a');
const sections=navLinks.map(a=>$(a.getAttribute('href'))).filter(Boolean);
const mauliLotuses=sections.map((sec,i)=>{
  const node=document.createElement('span');
  node.className='mauli-lotus';
  const pos=sections.length>1?(i/(sections.length-1))*100:0;
  node.style.setProperty('--pos',pos.toFixed(2)+'%');
  node.innerHTML='<svg><use href="#lotus"/></svg>';
  mauli.appendChild(node);
  return node;
});
const heroImg=$('.scenery img'),heroGreet=$('.greeting');
function updateScrollFX(){
  scrollTicking=false;
  if(!cover.hidden){mauli.classList.remove('on');return}
  mauli.classList.add('on');
  const y=window.scrollY;
  const ratio=Math.min(1,Math.max(0,y/cachedMaxScroll));
  mauli.style.setProperty('--p',ratio.toFixed(4));
  if(!motion.matches){
    const vh=window.innerHeight;
    if(y<vh*1.15){
      if(heroImg)heroImg.style.transform='translate3d(0,'+(y*.12).toFixed(1)+'px,0)';
      if(heroGreet){
        heroGreet.style.transform='translate3d(0,'+(y*.18).toFixed(1)+'px,0)';
        heroGreet.style.opacity=String(Math.max(0,1-y/(vh*.72)).toFixed(3));
      }
    }
  }
  let currentIdx=0;
  const mid=window.innerHeight*.38;
  for(let i=0;i<sections.length;i++){
    if(sections[i].getBoundingClientRect().top<=mid)currentIdx=i;
  }
  const currentId=sections[currentIdx]?.id;
  for(let i=0;i<navLinks.length;i++){
    navLinks[i].classList.toggle('active',navLinks[i].getAttribute('href')==='#'+currentId);
  }
  for(let i=0;i<mauliLotuses.length;i++){
    const pos=sections.length>1?i/(sections.length-1):0;
    mauliLotuses[i].classList.toggle('lit',ratio>=pos-.02||i<=currentIdx);
    mauliLotuses[i].classList.toggle('current',i===currentIdx);
  }
}
window.addEventListener('scroll',()=>{
  if(!scrollTicking){scrollTicking=true;requestAnimationFrame(updateScrollFX)}
},{passive:true});
// Ceremony photographs
let photoIndex=0;
const photoNames=()=>t(['The couple','Mehndi','The sacred fire'],['वर-वधू','मेहंदी','पवित्र अग्नि']);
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
async function copyText(value,node,fallback){
  try{await navigator.clipboard.writeText(value);node.textContent=t('Copied','कॉपी हो गया')}
  catch(err){
    const range=document.createRange();
    if(fallback instanceof HTMLInputElement){fallback.hidden=false;fallback.value=value;fallback.select()}
    else{range.selectNodeContents(fallback);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range)}
    node.textContent=t('Select Copy on your device.','अपने उपकरण पर कॉपी चुनें।');
  }
}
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
