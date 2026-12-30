
(()=>{
const pairs=[['Jay Peters','Helena Sky'],['JAY PETERS','HELENA SKY'],['Джея Питерса','Хелены Скай'],['ДЖЕЙ ПИТЕРС · НАСТАВНИК','ХЕЛЕНА СКАЙ · НАСТАВНИЦА'],['Джей Питерс','Хелена Скай']];
window.mentorId='jay';
try{window.mentorId=localStorage.getItem('mentor')||'jay'}catch(e){}
window.mentorText=t=>pairs.reduce((s,[j,h])=>window.mentorId==='helena'?s.split(j).join(h):s.split(h).join(j),t);
const fix=n=>{if(n.nodeType===3){const t=mentorText(n.data);if(t!==n.data)n.data=t}else if(!/^(SCRIPT|STYLE)$/.test(n.nodeName))n.childNodes.forEach(fix)};
const apply=()=>{fix(document.body);document.title=mentorText(document.title);
document.querySelectorAll('[aria-label],[alt]').forEach(e=>['aria-label','alt'].forEach(a=>e.hasAttribute(a)&&e.setAttribute(a,mentorText(e.getAttribute(a)))));
document.getElementById('mentorAvatar').dataset.m=mentorId;
document.querySelectorAll('.m-pick button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mentorId))};
document.querySelectorAll('.m-pick button').forEach(b=>b.onclick=()=>{window.mentorId=b.dataset.m;try{localStorage.setItem('mentor',mentorId)}catch(e){}
if(window.speechSynthesis&&speechSynthesis.speaking)document.getElementById('playBtn').click();apply()});
new MutationObserver(l=>l.forEach(m=>m.type==='characterData'?fix(m.target):m.addedNodes.forEach(fix))).observe(document.body,{childList:true,subtree:true,characterData:true});
let t;const panel=document.getElementById('mentorPanel');
new MutationObserver(()=>{
  if(window.SUPPRESS_MENTOR_TRANSITION){
    panel.classList.remove('is-writing','is-reacting','is-speaking','reaction-good','reaction-try');
    const avatar=document.getElementById('mentorAvatar');
    if(avatar) avatar.dataset.pose='idle';
    const msg=document.getElementById('mentorMessage');
    if(msg) msg.classList.remove('m-reveal');
    return;
  }
  panel.classList.add('is-writing');clearTimeout(t);const msg=document.getElementById('mentorMessage');msg.classList.remove('m-reveal');void msg.offsetWidth;msg.classList.add('m-reveal');t=setTimeout(()=>panel.classList.remove('is-writing'),2600)
}).observe(document.getElementById('mentorStepTag'),{childList:true,characterData:true,subtree:true});
apply();
})();
