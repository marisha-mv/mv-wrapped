// Shared by the member story (story.html) and the friend quiz (quiz.html): the avatar and the share cards.
// Both pages set a global W with { year, archetype:{name,body,a1,a2,traits}, props, share:{lived,archetype,traits,brule}, friendUrl, shareUrl }.
function __esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

function avatarSVG(cls,id){
  const [c1,c2]=W.archetype.body,p=W.props||{};
  return `<svg class="avatar ${cls||''}" viewBox="0 0 220 220" role="img" aria-label="${__esc(W.archetype.name)} avatar"><defs><radialGradient id="g${id}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".25" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
  ${p.spark?'<g fill="#FFD36B"><path d="M30 40l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/><path d="M188 150l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>':''}
  ${p.lotus?'<g fill="#FF9BC8" stroke="#170C2B" stroke-width="2.5"><path d="M110 212c-18-2-34-10-40-22 14 0 30 6 40 22z"/><path d="M110 212c18-2 34-10 40-22-14 0-30 6-40 22z"/><path d="M110 212c-8-12-8-26 0-36 8 10 8 24 0 36z"/></g>':''}
  <path d="M110 46C162 46 186 90 183 134C180 178 146 198 110 198C70 198 38 178 36 134C33 90 60 46 110 46Z" fill="url(#g${id})"/>
  ${p.crown?'<path d="M90 50L96 28L110 43L124 28L130 50Z" fill="#FFD36B" stroke="#170C2B" stroke-width="3" stroke-linejoin="round"/>':''}
  ${p.flame?'<path d="M176 70c10 8 12 20 4 28-6 6-18 4-20-6-1-6 3-9 3-15 5 3 6 6 7 9 3-5 4-10 6-16z" fill="#FF7A45" stroke="#170C2B" stroke-width="2.5" stroke-linejoin="round"/>':''}
  <ellipse cx="90" cy="114" rx="7" ry="9" fill="#170C2B"/><ellipse cx="130" cy="114" rx="7" ry="9" fill="#170C2B"/>
  <circle cx="92.5" cy="110" r="2.5" fill="#fff"/><circle cx="132.5" cy="110" r="2.5" fill="#fff"/>
  <ellipse cx="76" cy="132" rx="9" ry="5" fill="#FF7FB5" opacity=".7"/><ellipse cx="144" cy="132" rx="9" ry="5" fill="#FF7FB5" opacity=".7"/>
  <path d="M98 134Q110 148 122 134" stroke="#170C2B" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
}

// The share image. 'story' = 1080x1920 for Stories, 'feed' = 1080x1350 for feed posts.
// Loud and proud: a bold archetype colour field, gold rays, their avatar (or their own photo), the laws badge,
// the rank line. Nothing private: no money, email or ids. A photo they add never leaves the phone.
const CARD_BG={builder:['#FF7A00','#FF2E93'],mind:['#1E5BFF','#7A12D4'],mystic:['#7A12D4','#FF2E93'],connection:['#FF2E93','#FF7A45'],body:['#00B386','#1E5BFF'],authority:['#FF7A00','#7A12D4']};
async function card(format='story'){
  await document.fonts.ready;
  const Wd=1080,H=format==='feed'?1350:1920,k=H/1920,fk=format==='feed'?.82:1,Y=v=>Math.round(v*k);
  const c=document.createElement('canvas');c.width=Wd;c.height=H;const x=c.getContext('2d');
  const fit=(txt,weight,family,max,min,width)=>{let f=max;do{x.font=`${weight} ${f}px ${family}`;f-=4}while(x.measureText(txt).width>width&&f>min)};
  const [b1,b2]=CARD_BG[W.palette]||['#7A12D4','#FF2E93'];
  const g=x.createLinearGradient(0,0,Wd,H);g.addColorStop(0,b1);g.addColorStop(1,b2);x.fillStyle=g;x.fillRect(0,0,Wd,H);
  x.filter='blur(120px)';x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.arc(220,Y(380),480,0,7);x.fill();x.fillStyle='rgba(255,201,60,.35)';x.beginPath();x.arc(900,Y(1600),520,0,7);x.fill();x.filter='none';
  // big ray burst behind the hero
  const av=Math.round(560*(format==='feed'?.62:1)),cy=Y(520);
  x.save();x.translate(540,cy);for(let a=0;a<28;a++){x.rotate(Math.PI/14);const rg=x.createLinearGradient(0,0,0,-av);rg.addColorStop(0,'rgba(255,201,60,.8)');rg.addColorStop(1,'rgba(255,201,60,0)');x.fillStyle=rg;x.beginPath();x.moveTo(0,0);x.lineTo(-30*fk,-av);x.lineTo(30*fk,-av);x.closePath();x.fill()}x.restore();
  if(W.selfie){ // their own face in a gold ring, avatar as a sticker
    const ph=new Image();ph.src=W.selfie;await ph.decode();const R=av*.42;
    x.save();x.beginPath();x.arc(540,cy,R,0,7);x.closePath();x.clip();const sc=Math.max(2*R/ph.width,2*R/ph.height);x.drawImage(ph,540-ph.width*sc/2,cy-ph.height*sc/2,ph.width*sc,ph.height*sc);x.restore();
    x.lineWidth=16*fk;x.strokeStyle='#FFC93C';x.beginPath();x.arc(540,cy,R,0,7);x.stroke();
    const st=new Image();st.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(avatarSVG('','cards').replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${av*.42}" height="${av*.42}" `));await st.decode();x.drawImage(st,540+R*.45,cy+R*.25,av*.42,av*.42);
  } else {
    const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(avatarSVG('','card').replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${av}" height="${av}" `));await img.decode();x.drawImage(img,540-av/2,cy-av/2,av,av);
  }
  x.textAlign='center';x.fillStyle='#fff';x.font=`700 ${32*fk}px "Space Mono", monospace`;x.fillText(`MY MINDVALLEY ${W.year}`,540,Y(880));
  x.fillStyle='#FFC93C';x.font=`italic 400 ${80*fk}px "Instrument Serif", Georgia, serif`;x.fillText("I'm",540,Y(975));
  x.fillStyle='#fff';fit(W.share.archetype,'800','Syne, sans-serif',124*fk,50,960);x.fillText(W.share.archetype,540,Y(1095));
  // What they worked on, in words a stranger understands ("memory · AI · public speaking"); traits if unknown.
  const chips=(W.share.skills&&W.share.skills.length?W.share.skills:W.share.traits).map(t=>t.charAt(0).toUpperCase()+t.slice(1));
  if(W.share.skills&&W.share.skills.length){x.fillStyle='rgba(255,255,255,.85)';x.font=`700 ${24*fk}px "Space Mono", monospace`;x.fillText(W.share.chipsLabel||'THIS YEAR I WORKED ON',540,Y(1150))}
  let cf=34*fk;do{x.font=`800 ${cf}px Inter, sans-serif`;cf-=2}while(chips.reduce((a,t)=>a+x.measureText(t).width+60*fk+20,0)>960&&cf>18);
  const tw=chips.map(t=>x.measureText(t).width+60*fk);let cx=540-(tw.reduce((a,b)=>a+b,0)+20*(tw.length-1))/2;const cy2=Y(W.share.skills&&W.share.skills.length?1170:1140);
  chips.forEach((t,i)=>{x.fillStyle='#fff';x.beginPath();x.roundRect(cx,cy2,tw[i],72*fk,36*fk);x.fill();x.fillStyle='#170C2B';x.fillText(t,cx+tw[i]/2,cy2+48*fk);cx+=tw[i]+20});
  const bh=176*fk,by=Y(1278);x.fillStyle='#FFC93C';x.beginPath();x.roundRect(140,by,800,bh,40);x.fill();
  x.fillStyle='#170C2B';x.font=`800 ${100*fk}px Syne, sans-serif`;x.textAlign='left';const bg=W.share.badge||{big:`${W.share.lived}/10`,lines:['Laws of the','Extraordinary Mind','lived this year']};const lt=bg.big,lw=x.measureText(lt).width;
  x.font=`800 ${30*fk}px Inter, sans-serif`;const tw2=Math.max(...bg.lines.map(t=>x.measureText(t).width)),gx=540-(lw+36+tw2)/2;
  x.font=`800 ${100*fk}px Syne, sans-serif`;x.fillText(lt,gx,by+bh*.7);
  x.font=`800 ${30*fk}px Inter, sans-serif`;const tx=gx+lw+36;bg.lines.forEach((t,i)=>x.fillText(t,tx,by+bh*[.4,.64,.87][i]));
  x.textAlign='center';
  if(W.share.status){const y=Y(1490),t=`★  ${W.share.status}`;fit(t,'800','Inter, sans-serif',40*fk,22,820);const w=x.measureText(t).width+70;
    x.fillStyle='#fff';x.beginPath();x.roundRect(540-w/2,y,w,86*fk,43*fk);x.fill();x.fillStyle='#170C2B';x.fillText(t,540,y+57*fk)}
  else if(W.share.brule&&format==='story'){x.fillStyle='rgba(255,255,255,.85)';x.font='700 26px "Space Mono", monospace';x.fillText('BRULE I BROKE',540,1515);
    x.fillStyle='#fff';fit(`"${W.share.brule}"`,'800','Inter, sans-serif',48,24,860);x.fillText(`"${W.share.brule}"`,540,1580);const w=x.measureText(`"${W.share.brule}"`).width;x.fillStyle='#FFC93C';x.fillRect(540-w/2,1563,w,7)}
  x.fillStyle='#fff';x.font=`700 ${38*fk}px Inter, sans-serif`;x.fillText('How many laws do you live?  @mindvalley',540,H-Y(180));
  x.fillStyle='#FFC93C';x.font=`800 ${40*fk}px Inter, sans-serif`;x.fillText(W.friendUrl.replace(/^https?:\/\/(www\.)?/,''),540,H-Y(118));
  return new Promise(r=>c.toBlob(r,'image/png'));
}

async function shareCard(format='story'){
  const blob=await card(format),file=new File([blob],`mindvalley-wrapped-${W.year}-${format}.png`,{type:'image/png'});
  const text=W.share.lived?`I'm ${W.share.archetype}. I live ${W.share.lived} of the 10 Laws of the Extraordinary Mind. How many do you live? ${W.shareUrl||W.friendUrl}`:`I'm ${W.share.archetype}. My ${W.year} with Mindvalley. How many of the 10 Laws do you live? ${W.shareUrl||W.friendUrl}`;
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],text});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}

// The motto card: pure type, made to be posted. "My 2026 motto: Unf*ckwithable."
async function mottoCard(){
  await document.fonts.ready;
  const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');
  const [b1,b2]=CARD_BG[W.palette]||['#7A12D4','#FF2E93'];const g=x.createLinearGradient(0,0,1080,1920);g.addColorStop(0,b1);g.addColorStop(1,b2);x.fillStyle=g;x.fillRect(0,0,1080,1920);
  x.save();x.translate(540,960);for(let a=0;a<36;a++){x.rotate(Math.PI/18);x.fillStyle='rgba(255,255,255,.06)';x.beginPath();x.moveTo(0,0);x.lineTo(-60,-1400);x.lineTo(60,-1400);x.closePath();x.fill()}x.restore();
  x.textAlign='center';
  const block=(label,text,y,maxF,col)=>{x.fillStyle='#FFC93C';x.font='700 34px "Space Mono", monospace';x.fillText(label,540,y);
    const words=text.split(' ');let f=maxF,lines=[];for(;f>=56;f-=6){x.font=`800 ${f}px Syne, sans-serif`;lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(x.measureText(t).width>940&&cur){lines.push(cur);cur=w}else cur=t}lines.push(cur);if(lines.length<=2&&lines.every(l=>x.measureText(l).width<=960))break}
    x.fillStyle=col;lines.forEach((l,i)=>x.fillText(l,540,y+f*1.05+i*f*1.02));return y+f*1.05+(lines.length-1)*f*1.02};
  const end1=block(`MY ${W.year} WORD`,W.motto,W.word2027?520:760,170,'#fff');
  if(W.word2027){x.fillStyle='rgba(255,255,255,.6)';x.font='800 60px Inter, sans-serif';x.fillText('↓',540,end1+120)}
  const end2=W.word2027?block(`MY ${W.year+1} WORD`,W.word2027,end1+230,200,'#FFC93C'):end1;
  if(!W.word2027&&W.mottoDef){x.fillStyle='#fff';x.font='italic 400 56px "Instrument Serif", Georgia, serif';const ws=W.mottoDef.split(' ');let line='',y=end1+110;for(const w of ws){const t=line?line+' '+w:w;if(x.measureText(t).width>900&&line){x.fillText(line,540,y);line=w;y+=66}else line=t}x.fillText(line,540,y)}
  if(W.motto2027){x.fillStyle='#fff';x.font='italic 400 52px "Instrument Serif", Georgia, serif';const ws=W.motto2027.split(' ');let line='',y=end2+90;for(const w of ws){const t=line?line+' '+w:w;if(x.measureText(t).width>900&&line){x.fillText(line,540,y);line=w;y+=62}else line=t}x.fillText(line,540,y)}
  x.font='italic 400 52px "Instrument Serif", Georgia, serif';x.fillStyle='rgba(255,255,255,.85)';x.fillText(W.share.archetype,540,1600);
  x.fillStyle='#fff';x.font='700 38px Inter, sans-serif';x.fillText(`What's your ${W.year} word?`,540,1740);
  x.fillStyle='#FFC93C';x.font='800 40px Inter, sans-serif';x.fillText(W.friendUrl.replace(/^https?:\/\/(www\.)?/,''),540,1800);
  return new Promise(r=>c.toBlob(r,'image/png'));
}
async function shareMotto(){
  const blob=await mottoCard(),file=new File([blob],`my-${W.year}-motto.png`,{type:'image/png'});
  const text=`My ${W.year} word: ${W.motto}. What's yours? ${W.shareUrl||W.friendUrl}`;
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],text});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}

// Share panel: a web page cannot open Instagram's Story editor directly (only native apps can), so we make the
// share sheet route obvious: card ready, link copied for the link sticker, then the phone's share sheet.
// The image is made BEFORE the tap on "Open Instagram", so navigator.share runs inside the tap (Safari requires it).
async function openShareSheet(kind='story'){
  document.getElementById('mvw-sheet')?.remove();
  const css=`#mvw-sheet{position:fixed;inset:0;z-index:9999;display:flex;align-items:flex-end;justify-content:center;background:rgba(10,4,24,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font-family:Inter,system-ui,sans-serif;animation:mvwF .2s ease}
  #mvw-sheet .p{width:100%;max-width:480px;background:#fff;color:#170C2B;border-radius:28px 28px 0 0;padding:22px 20px calc(22px + env(safe-area-inset-bottom));animation:mvwU .35s cubic-bezier(.2,.9,.3,1.1)}
  #mvw-sheet .mvw-top{position:static;display:flex;gap:16px;align-items:center;margin:0;padding:0;transform:none}#mvw-sheet .mvw-img{position:static;flex:none;width:92px;aspect-ratio:9/16;object-fit:cover;border-radius:14px;box-shadow:0 8px 24px rgba(23,12,43,.25);background:#eee}
  #mvw-sheet .feed .mvw-img{aspect-ratio:4/5}#mvw-sheet .mvw-h{position:static;font:800 22px/1.15 Syne,Inter,sans-serif;letter-spacing:-.01em;text-transform:none;color:#170C2B;margin:0 0 6px}#mvw-sheet .mvw-sub{position:static;font:500 14px/1.4 Inter,sans-serif;letter-spacing:0;text-transform:none;color:#170C2B;opacity:.7;margin:0}
  #mvw-sheet ol{list-style:none;padding:0;margin:18px 0;display:grid;gap:10px}#mvw-sheet li{display:flex;gap:12px;align-items:center;font-size:16px;font-weight:600}
  #mvw-sheet li b{flex:none;width:30px;height:30px;border-radius:50%;background:#7A12D4;color:#fff;display:grid;place-items:center;font-size:14px}
  #mvw-sheet .ok{display:inline-block;margin-left:6px;padding:2px 9px;border-radius:99px;background:#E7F8EE;color:#13804B;font-size:12px;font-weight:800}
  #mvw-sheet .go{width:100%;border:0;border-radius:99px;padding:17px;font:800 17px Inter,sans-serif;color:#fff;background:linear-gradient(90deg,#F58529,#DD2A7B,#8134AF,#515BD4);cursor:pointer}
  #mvw-sheet .go[disabled]{opacity:.5}#mvw-sheet .x{width:100%;border:0;background:none;padding:12px;font:600 15px Inter,sans-serif;color:#170C2B;opacity:.6;cursor:pointer}
  @keyframes mvwU{from{transform:translateY(100%)}}@keyframes mvwF{from{opacity:0}}`;
  const isMotto=kind==='motto', fmt=isMotto?'story':kind;
  const link=(W.shareUrl||W.friendUrl)+((W.shareUrl||W.friendUrl).includes('?')?'&':'?')+'utm_content='+(isMotto?'word':fmt);
  const caption=W.share.lived?`I'm ${W.share.archetype}. I live ${W.share.lived} of the 10 Laws of the Extraordinary Mind. How many do you live? @mindvalley ${link}`:`I'm ${W.share.archetype}. My ${W.year} with @mindvalley. How many of the 10 Laws do you live? ${link}`;
  const copyText=fmt==='story'?link:caption;
  const canFiles=!!(navigator.canShare&&navigator.share);
  const steps=fmt==='story'
    ?[`Tap <strong>Instagram</strong>`,`Choose <strong>Story</strong>`,`Tag <strong>@mindvalley</strong> and add a <strong>link sticker</strong> <span class="ok" id="mvw-ok">Link copied</span>`]
    :[`Tap <strong>Instagram</strong>`,`Choose <strong>Post</strong>`,`Paste your caption <span class="ok" id="mvw-ok">Caption copied</span>`];
  const el=document.createElement('div');el.id='mvw-sheet';el.setAttribute('role','dialog');el.setAttribute('aria-label','Share to Instagram');
  el.innerHTML=`<style>${css}</style><div class="p ${fmt}"><div class="mvw-top"><img class="mvw-img" alt="" id="mvw-img"><div><div class="mvw-h">${fmt==='story'?'Share to your Story':'Post to your feed'}</div><p class="mvw-sub">${canFiles?'Three taps and it’s up.':'Save your card, then post it from your phone.'}</p></div></div>
    <ol>${(canFiles?steps:[`Tap <strong>Save my card</strong>`,`Open Instagram on your phone`,fmt==='story'?`Add it to your Story with a <strong>link sticker</strong> <span class="ok" id="mvw-ok">Link copied</span>`:`Post it and paste your caption <span class="ok" id="mvw-ok">Caption copied</span>`]).map((t,i)=>`<li><b>${i+1}</b><span>${t}</span></li>`).join('')}</ol>
    <button class="go" id="mvw-go" disabled>Getting your card ready…</button><button class="x" id="mvw-x">Not now</button></div>`;
  el.addEventListener('click',e=>{e.stopPropagation();if(e.target===el)el.remove()});
  document.body.appendChild(el);
  el.querySelector('#mvw-x').onclick=()=>el.remove();
  const copy=()=>{try{navigator.clipboard&&navigator.clipboard.writeText(copyText).catch(()=>{})}catch(e){}};
  copy(); // copy right away too, so the step already reads true
  const blob=await (isMotto?mottoCard():card(fmt));
  const name=`mindvalley-wrapped-${W.year}-${isMotto?'word':fmt}.png`,file=new File([blob],name,{type:'image/png'});
  el.querySelector('#mvw-img').src=URL.createObjectURL(blob);
  const go=el.querySelector('#mvw-go');go.disabled=false;
  const shareable=canFiles&&navigator.canShare({files:[file]});
  go.textContent=shareable?'Open Instagram':'Save my card';
  go.onclick=()=>{
    copy();
    try{window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'wrapped_share_click',format:isMotto?'word':fmt})}catch(e){}
    if(shareable){navigator.share({files:[file]}).then(()=>el.remove()).catch(()=>{});return}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
  };
}
