let homeConversation=[];
let homeTopic='notice';
function renderHomeConversation(){
  const log=root.querySelector('#tc-home-transcript');if(!log)return;
  log.querySelectorAll('[data-conversation-entry]').forEach(el=>el.remove());
  homeConversation.forEach((message,index)=>{
    const article=document.createElement('article');article.className='console-message '+message.role;article.dataset.conversationEntry=String(index);
    const avatar=document.createElement('span');avatar.className='console-avatar';avatar.textContent=message.role==='user'?'Y':'T';avatar.setAttribute('aria-hidden','true');
    const body=document.createElement('div'),label=document.createElement('small'),paragraph=document.createElement('p');
    label.textContent=message.role==='user'?(message.voice?'YOU · VOICE SAMPLE':'YOU'):'ASK TENANT · EXAMPLE REPLY';paragraph.textContent=message.text;
    body.append(label,paragraph);article.append(avatar,body);log.append(article);
  });
  const answers=[...log.querySelectorAll('.assistant p')];if(homeConversation.length)answers[answers.length-1].setAttribute('data-home-answer','');
  const lastUser=[...homeConversation].reverse().find(message=>message.role==='user')?.text||'';
  const noLetter=/\b(no|not|don’t|don't|without)\b/i.test(lastUser)&&/letter|have|hand|document|photo/i.test(lastUser);
  root.querySelector('#tc-home-answer').hidden=!homeConversation.length||noLetter;
  root.querySelector('.ask-shortcuts').hidden=homeConversation.length>0;
  requestAnimationFrame(()=>{log.scrollTop=log.scrollHeight;});
}
function homeAskReply(topic,text,voice=false){
  expandTenantConversation();
  const replies={notice:'We can start with the notice and the date you received it. Do you have the letter or a photograph of it to hand?',court:'Let’s start with the court papers, including any response date or hearing date printed on them. Do you have them to hand?',rent:'Let’s start with the rent-increase letter: what it proposes and when it says the new rent begins. Do you have it to hand?',repairs:'Start with the problem, when you reported it and any replies. Do you have a message, letter or photograph you can begin with?',deposit:'Let’s start with the proposed deductions and the explanation you were given. Do you have that message or letter to hand?',other:'You don’t need to know the legal language. Is this about a notice, court papers, rent, repairs or your deposit?'};
  const followUp=homeConversation.length>0,previousTopic=homeTopic;
  if(topic!=='other'){homeTopic=topic;state.route=topic;}
  let reply=replies[topic]||replies.other;
  if(followUp&&/^(yes|i have|i do|i’ve got|i've got|got it)\b/i.test(text)){reply='You can use “Add a letter” below to start with the document. In this concept, the next screen uses a fictional sample rather than your own file.';}
  else if(followUp&&/\b(no|not|don’t|don't|without)\b/i.test(text)&&/letter|have|hand|document|photo/.test(text.toLowerCase())){reply='That’s okay—you can keep explaining it here. What is the main thing you’re worried about? This example conversation can show the next steps, but cannot assess a real notice or deadline.';}
  else if(followUp&&topic==='other'){reply=homeTopic==='rent'?'Keep the letter, the proposed amount and the proposed start date together. What does the heading on the letter say? The live service would need the document before assessing it.':homeTopic==='court'?'The actual court papers are the starting point. What is the document called? This concept cannot determine a real response deadline.':'What is the document headed, and what has happened since it arrived? Keep personal details out of this example conversation.';}
  else if(followUp&&topic===previousTopic){reply='Keep the original letter and any relevant messages together. You can continue explaining the situation here or use “Add a letter” to explore the sample assessment. No real case is assessed in this concept.';}
  homeConversation.push({role:'user',text,voice},{role:'assistant',text:reply});
  renderHomeConversation();
}
function homeAskSubmit(){
  const input=root.querySelector('#tc-home-question');if(!input.reportValidity())return;
  const text=input.value.trim();if(!text)return;
  expandTenantConversation();
  const lower=text.toLowerCase(),topic=/court|hearing|claim form/.test(lower)?'court':/rent.*(increase|up|ris)|increase.*rent/.test(lower)?'rent':/deposit|deduction/.test(lower)?'deposit':/repair|mould|damp|leak/.test(lower)?'repairs':/notice|evict|section\s*8|landlord.*out/.test(lower)?'notice':'other';
  homeAskReply(topic,text);input.value='';input.focus();
}
root.addEventListener('click',event=>{
  const b=event.target.closest('button');if(!b||!root.contains(b))return;
  if(b.hasAttribute('data-ask-focus')){root.querySelector('#tc-home-question').focus();return;}
  if(b.hasAttribute('data-ask-send')){homeAskSubmit();return;}
  if(b.hasAttribute('data-ask-collapse')){collapseTenantConversation();return;}
  if(b.dataset.askTopic){const prompts={notice:'I’ve received an eviction notice and don’t know what to do.',court:'I have court papers and I’m worried about what happens next.',rent:'My rent is going up.'};homeAskReply(b.dataset.askTopic,prompts[b.dataset.askTopic]);root.querySelector('#tc-home-question').focus();}
  if(b.hasAttribute('data-ask-upload')||b.hasAttribute('data-ask-continue')){state.assessment=1;state.files=false;goto('assessment');}
  if(b.hasAttribute('data-ask-new')){homeConversation=[];homeTopic='notice';renderHomeConversation();root.querySelector('#tc-home-question').value='';root.querySelector('#tc-home-question').focus();}
  if(b.hasAttribute('data-ask-voice')){expandTenantConversation();const panel=root.querySelector('#tc-home-voice');panel.hidden=!panel.hidden;b.setAttribute('aria-expanded',String(!panel.hidden));}
  if(b.hasAttribute('data-ask-voice-close')){root.querySelector('#tc-home-voice').hidden=true;root.querySelector('[data-ask-voice]').setAttribute('aria-expanded','false');root.querySelector('[data-ask-voice]').focus();}
  if(b.hasAttribute('data-ask-voice-sample')){homeAskReply('notice','I’m worried about an eviction notice.',true);root.querySelector('#tc-home-voice').hidden=true;root.querySelector('[data-ask-voice]').setAttribute('aria-expanded','false');}
});
root.addEventListener('submit',event=>{if(event.target.id!=='tc-home-ask')return;event.preventDefault();homeAskSubmit();});
root.addEventListener('keydown',event=>{if(event.target.id==='tc-home-question'&&event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();homeAskSubmit();}});
root.addEventListener('input',event=>{if(event.target.id==='tc-home-question'&&event.target.value.trim())expandTenantConversation();});
