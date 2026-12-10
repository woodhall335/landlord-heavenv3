let tenantPhoneReady=false;
let tenantConversationExpanded=false;
let expandTenantConversation=()=>{};
let collapseTenantConversation=()=>{};
let openTenantPhoneChat=()=>{};
let tenantPhoneCleanup=()=>{};
function initTenantPhone(){
 tenantPhoneCleanup();tenantPhoneCleanup=()=>{};
 const section=root.querySelector('.phone-journey');if(!section)return;
 const scroller=section.querySelector('.phone-scroll'),track=section.querySelector('.phone-track'),pin=section.querySelector('.phone-pin'),device=section.querySelector('.phone-device'),screen=section.querySelector('.phone-screen'),photo=section.querySelector('.phone-photo'),intro=section.querySelector('.phone-intro-ui'),live=section.querySelector('.phone-chat-ui');
 section.classList.toggle('is-expanded',tenantConversationExpanded);
 let frame=0,current=-1;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const lerp=(a,b,t)=>a+(b-a)*t;
 const side=[['YOUR SITUATION','You don’t need\nthe legal words.','Start with what’s worrying you. You can explain it in your own words.'],['YOUR LETTER','Bring what\nyou received.','Keep the letter, the dates and your account together. Nothing needs to be perfect before you begin.'],['YOUR NEXT STEP','One question.\nA clearer start.','Type a question, add a letter or explore the voice preview.'],['YOUR CONVERSATION','Start where\nyou are.','Start typing or choose voice to open a larger conversation window. Your messages stay with you. Example replies only.']];
 function draw(){
  frame=0;
  const p=tenantPhoneReady?1:clamp(scroller.scrollTop/Math.max(1,track.offsetHeight-scroller.clientHeight));
  if(p>.975&&!tenantPhoneReady){openChat(false);return;}
  const landed=p>.15;pin.classList.toggle('is-landed',landed);
  const bounds=pin.getBoundingClientRect(),box=screen.getBoundingClientRect();
  const zoom=clamp(p/.29),ease=zoom*zoom*(3-2*zoom),banner=clamp((p-.29)/.11),be=banner*banner*(3-2*banner);
  const targetX=box.left-bounds.left,targetY=box.top-bounds.top+81*be,targetHeight=lerp(box.height,110,be);
  photo.style.left=lerp(0,targetX,ease)+'px';photo.style.top=lerp(0,targetY,ease)+'px';photo.style.width=lerp(bounds.width,box.width,ease)+'px';photo.style.height=lerp(bounds.height,targetHeight,ease)+'px';photo.style.borderRadius=lerp(0,37*(1-be),ease)+'px';photo.style.setProperty('--photo-shade',String(1-ease));
  device.style.opacity=String(clamp((p-.09)/.16));photo.style.opacity=tenantPhoneReady?'0':'1';intro.style.opacity=String(clamp((p-.30)/.09));
  const slide=tenantPhoneReady?3:p<.49?0:p<.66?1:2;
  if(slide!==current){current=slide;section.querySelectorAll('[data-phone-slide]').forEach(el=>{const active=Number(el.dataset.phoneSlide)===slide;el.classList.toggle('is-active',active);el.setAttribute('aria-hidden',String(!active));});const copy=side[slide];section.querySelector('[data-phone-side-label]').textContent=copy[0];section.querySelector('[data-phone-side-title]').textContent=copy[1];section.querySelector('[data-phone-side-body]').textContent=copy[2];}
  const activeStep=p<.20?0:slide+1;section.querySelectorAll('[data-phone-step]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.phoneStep)===activeStep)));
  live.classList.toggle('is-active',tenantPhoneReady);live.inert=!tenantPhoneReady;live.setAttribute('aria-hidden',String(!tenantPhoneReady));intro.setAttribute('aria-hidden',String(tenantPhoneReady||p<.3));
  section.querySelector('[data-phone-scroll-hint]').textContent=tenantPhoneReady?'Chat ready · Example replies':'Scroll to explore ↓';
  section.querySelector('[data-phone-chat]').textContent=tenantPhoneReady?'Start a question ↗':'Open chat now ↗';
 }
 function requestDraw(){if(!frame)frame=requestAnimationFrame(draw);}
 expandTenantConversation=()=>{
  if(tenantConversationExpanded)return;
  const first=device.getBoundingClientRect();tenantConversationExpanded=true;section.classList.add('is-expanded');tenantPhoneReady=true;section.classList.add('is-chat-ready');scroller.scrollTop=0;draw();
  if(!reduced.matches&&appearance.motion){const last=device.getBoundingClientRect();device.animate([{transformOrigin:'top left',transform:`translate(${first.x-last.x}px,${first.y-last.y}px) scale(${first.width/last.width},${first.height/last.height})`,opacity:.75},{transformOrigin:'top left',transform:'none',opacity:1}],{duration:440,easing:'cubic-bezier(.2,.7,.3,1)'});}
 };
 collapseTenantConversation=()=>{tenantConversationExpanded=false;section.classList.remove('is-expanded');draw();};
 openTenantPhoneChat=(focus)=>{section.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});openChat(focus);};
 function openChat(focus){tenantPhoneReady=true;section.classList.add('is-chat-ready');scroller.scrollTop=0;draw();if(focus){expandTenantConversation();root.querySelector('#tc-home-question').focus({preventScroll:true});}}
 function click(event){const button=event.target.closest('button');if(!button)return;if(button.hasAttribute('data-phone-chat')){openChat(true);return;}if(button.dataset.phoneStep!==undefined){tenantConversationExpanded=false;section.classList.remove('is-expanded');tenantPhoneReady=false;section.classList.remove('is-chat-ready');const points=[0,.41,.58,.75];scroller.scrollTop=points[Number(button.dataset.phoneStep)]*Math.max(1,track.offsetHeight-scroller.clientHeight);draw();}}
 const motionChange=()=>{if(reduced.matches)openChat(false);};
 scroller.addEventListener('scroll',requestDraw,{passive:true});section.addEventListener('click',click);window.addEventListener('resize',requestDraw);reduced.addEventListener('change',motionChange);
 const observer=new ResizeObserver(requestDraw);observer.observe(scroller);
 tenantPhoneCleanup=()=>{scroller.removeEventListener('scroll',requestDraw);section.removeEventListener('click',click);window.removeEventListener('resize',requestDraw);reduced.removeEventListener('change',motionChange);observer.disconnect();if(frame)cancelAnimationFrame(frame);};
 if(tenantPhoneReady||homeConversation.length||reduced.matches||!appearance.motion)openChat(false);else draw();
}

root.addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;if(button.hasAttribute('data-welcome-chat'))openTenantPhoneChat(true);if(button.hasAttribute('data-welcome-intro')){const section=root.querySelector('.phone-journey');if(section){section.querySelector('[data-phone-step="0"]').click();section.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});}}});
