function homeAskReply(topic){
  state.route=topic==='other'?'notice':topic;
  const answers={notice:'We can start with the notice and the date you received it. Do you have the letter or a photograph of it to hand?',court:'Let’s start with the court papers, including any response date or hearing date printed on them. Do you have them to hand?',rent:'Let’s start with the rent-increase letter: what it proposes and when it says the new rent begins. Do you have it to hand?',repairs:'Start with the problem, when you reported it and any replies. Do you have a message, letter or photograph you can begin with?',deposit:'Let’s start with the proposed deductions and the explanation you were given. Do you have that message or letter to hand?',other:'You don’t need to know the legal language. We can start with a letter you received, or a few questions about what has happened.'};
  root.querySelector('[data-home-answer]').textContent=answers[topic]||answers.other;
  root.querySelector('#tc-home-answer').hidden=false;
  root.querySelectorAll('[data-ask-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.askTopic===topic)));
}
function homeAskSubmit(){
  const input=root.querySelector('#tc-home-question');if(!input.reportValidity())return;
  const text=input.value.trim().toLowerCase();if(!text)return;
  const topic=/court|hearing|claim form/.test(text)?'court':/rent.*(increase|up|ris)|increase.*rent/.test(text)?'rent':/deposit|deduction/.test(text)?'deposit':/repair|mould|damp|leak/.test(text)?'repairs':/notice|evict|section\s*8|landlord.*out/.test(text)?'notice':'other';
  homeAskReply(topic);
}
root.addEventListener('click',event=>{
  const b=event.target.closest('button');if(!b||!root.contains(b))return;
  if(b.hasAttribute('data-ask-focus')){root.querySelector('#tc-home-question').focus();return;}
  if(b.hasAttribute('data-ask-send')){homeAskSubmit();return;}
  if(b.dataset.askTopic){const prompts={notice:'I’ve received an eviction notice and don’t know what to do.',court:'I have court papers and I’m worried about what happens next.',rent:'My landlord is putting my rent up.'};root.querySelector('#tc-home-question').value=prompts[b.dataset.askTopic];homeAskReply(b.dataset.askTopic);}
  if(b.hasAttribute('data-ask-upload')||b.hasAttribute('data-ask-continue')){state.assessment=1;state.files=false;goto('assessment');}
  if(b.hasAttribute('data-ask-questions')){const question=root.querySelector('#tc-home-question').value.trim();const topic=state.route==='rent'?'rent':state.route==='notice'||state.route==='court'?'notice':'other';goto('chat');if(question)chatReply(topic,question);}
});
root.addEventListener('submit',event=>{
  if(event.target.id!=='tc-home-ask')return;event.preventDefault();
  homeAskSubmit();
});
