from pathlib import Path
from PIL import Image
from io import BytesIO
import base64,re
base=Path(r'C:/Users/t_moh/.codex/visualizations/2026/08/27/01a0440e-2c61-7dd2-9de8-5cbd118183c5')
s=(base/'tenant-portal-complete-vision.html').read_text(encoding='utf-8')
home=Path('tmp/tenant-campaign-home.html').read_text(encoding='utf-8')
console=Path('tmp/tenant-home-console.html').read_text(encoding='utf-8').replace('I’ve received an eviction notice</button>','Eviction notice</button>').replace('I have court papers</button>','Court papers</button>').replace('My rent is going up</button>','Rent increase</button>').replace('You don’t need to know the legal terms. Tell me what’s worrying you, or choose one of the starting points below.','Tell me what’s worrying you. We can take it one step at a time.')
phone=Path('tmp/tenant-phone-intro.html').read_text(encoding='utf-8').replace('<div data-phone-console-slot></div>',console)
a=home.index('<section class="campaign-hero"');b=home.index('<div class="campaign-rail">');home=home[:a]+Path('tmp/tenant-welcome-hero.html').read_text(encoding='utf-8')+phone+home[b:]
css=Path('tmp/tenant-campaign.css').read_text(encoding='utf-8')+'\n'+Path('tmp/tenant-console.css').read_text(encoding='utf-8')+'\n'+Path('tmp/tenant-phone-intro.css').read_text(encoding='utf-8')+'\n'+Path('tmp/tenant-welcome.css').read_text(encoding='utf-8')+'\n'+Path('tmp/tenant-expanded-chat.css').read_text(encoding='utf-8')
start=s.index('<template id="tc-home">');end=s.index('<template id="tc-prices">')
s=s[:start]+home+'\n'+s[end:]
s=s.replace('</style>',css+'\n</style>',1)
s=re.sub(r'<button class="brand".*?</button>','<button class="brand" data-page="home" type="button">tenant<span>.</span><small>Your side, prepared.</small></button>',s,count=1)
s=s.replace("accent:'#b64b2d'","accent:'#2f4be8'")
s=s.replace('>Eviction help</button>','>Section 8 help</button>')
s=s.replace("tag:'Eviction notices & possession claims',title:'Understand the notice.<br>Prepare your response.'","tag:'Section 8 notice help for tenants in England',title:'Received a Section 8 notice?<br>Start with what it says.'")
s=s.replace("tag:'Rent-increase preparation',title:'A proposed increase.<br>An evidence-based response.'","tag:'Section 13 rent-increase help for tenants',title:'Challenge a rent increase.<br>Start with your notice.'")

s=s.replace('Complete photographic tenant portal','Tenant cinematic case journey')
s=s.replace("b.textContent=shown?'Replay full image ↶':'Play zoom-out ↗'","b.textContent=shown?'Back to the photograph ↶':'Reveal the workspace ↗'")
needle="if(b.dataset.page){goto(b.dataset.page);return;}"
story="""if(b.dataset.story!==undefined){const stage=root.querySelector('.story-stage'),n=Number(b.dataset.story);stage.dataset.storyStage=String(n);stage.querySelectorAll('[data-story]').forEach(x=>x.setAttribute('aria-pressed',String(Number(x.dataset.story)===n)));const copy=[['A schedule is one account.','The latest correspondence says £8,700 is owed. You remember making a payment.','Not shown','A detail to check'],['Your records add context.','A £725 receipt is added to the example. The payment still needs your confirmation.','£725 to confirm','Your evidence, connected'],['The figures follow the facts.','Once the sample payment is confirmed, the illustrative balance becomes £7,975. Keep the source and previous version.','£725 confirmed','Confirmed in this example']][n];stage.querySelector('[data-story-title]').textContent=copy[0];stage.querySelector('[data-story-description]').textContent=copy[1];stage.querySelector('[data-story-payment]').textContent=copy[2];stage.querySelector('[data-story-tag]').textContent=copy[3];return;}\n"""
assert needle in s;s=s.replace(needle,story+needle,1)
src=Path(r'C:/Users/t_moh/.codex/generated_images/01a0440e-2c61-7dd2-9de8-5cbd118183c5/exec-815ae797-fca6-4231-a198-dce976f0f94f.png')
im=Image.open(src).convert('RGB');im.thumbnail((1400,1000));b=BytesIO();im.save(b,format='JPEG',quality=80,optimize=True)
uri='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
s,n=re.subn(r"--street:url\('[^']+'\)","--street:url('"+uri+"')",s,count=1);assert n==1
arrival=Image.open(Path(r'C:/Users/t_moh/.codex/generated_images/01a0440e-2c61-7dd2-9de8-5cbd118183c5/exec-330a31a9-b63b-4feb-9a43-0a40ded9a44e.png')).convert('RGB');arrival.thumbnail((1500,1000));arrival_bytes=BytesIO();arrival.save(arrival_bytes,format='JPEG',quality=80,optimize=True)
arrival_uri='data:image/jpeg;base64,'+base64.b64encode(arrival_bytes.getvalue()).decode()
s=s.replace('--street:url(',"--arrival:url('"+arrival_uri+"');--street:url(",1)
# Restore only compatible case state; this is a fresh visual direction.
s=s.replace('if(stored){for(const key',"if(stored&&window.openai?.widgetState?.modelContent?.concept==='Tenant cinematic case journey'){for(const key")
s=s.replace("render();\nif(globalThis.Tweak)","""window.addEventListener('openai:set_globals',event=>{const snap=event.detail?.globals?.widgetState;if(snap?.modelContent?.concept!=='Tenant cinematic case journey')return;const q=snap.privateContent;if(!q)return;if(['page','route','assessment','files','updated','confirmed','doc'].every(k=>q[k]===undefined||q[k]===state[k]))return;for(const key of ['route','assessment','files','updated','confirmed','doc'])if(q[key]!==undefined)state[key]=q[key];if(['home','eviction','rent','repairs','deposit','pricing','assessment','case','documents','timeline','questions','pack','chat','help'].includes(q.page))state.page=q.page;render();});
render();
if(globalThis.Tweak)""")
s=s.replace('setPhotos();if(globalThis.lucide)',"setPhotos();if(state.page==='home')renderHomeConversation();initTenantPhone();if(globalThis.lucide)")
s=s.replace('root.addEventListener(\'submit\',event=>{if(event.target.id',Path('tmp/tenant-home-console.js').read_text(encoding='utf-8')+'\n'+Path('tmp/tenant-phone-intro.js').read_text(encoding='utf-8')+'\nroot.addEventListener(\'submit\',event=>{if(event.target.id',1)
target=base/'tenant-portal-cinematic-case-journey.html';target.write_text(s,encoding='utf-8')
Path('tmp/tenant-campaign-direct.html').write_text('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}</style></head><body>'+s+'</body></html>',encoding='utf-8')
print(target, target.stat().st_size)
