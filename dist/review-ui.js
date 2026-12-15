(function(){
const core=window.HMReviewCore;
let state=core.createReviewState();
const queue=entries.filter(e=>e.audience==='buyer');
let snapshot=null;
let index=0;
let summary=false;

function render(){
window.ReviewView.render($('#review'),{queue,index,decisions:state.decisions,summary,consent:state.consent,generated:!!snapshot},actions);
}



const actions={
select(i){index=i;summary=false;render();},
decide(value){
const prev=state;
state=core.submitDecision(state,queue[index].id,value);
if(state!==prev){snapshot=null;clearPublished();}
const next=queue.findIndex((e,j)=>j>index&&!state.decisions[e.id]);
if(next!==-1){index=next;}else{const wrap=queue.findIndex((e)=>!state.decisions[e.id]);if(wrap!==-1){index=wrap;}else{summary=true;}}
render();
},
confirm(checked){
const wasGenerated=!!snapshot;
state=core.setConsent(state,checked);
if(!checked){snapshot=null;clearPublished();if(wasGenerated){summary=true;render();}}
},
generate(){
if(!state.consent)return;
if(Object.keys(state.decisions).length!==5)return;
snapshot=core.generateSnapshot(state);
showPublished();
},
reset(){state=core.resetReview(state);snapshot=null;index=0;summary=false;clearPublished();render();},
withdraw(){state=core.setConsent(state,false);snapshot=null;clearPublished();summary=true;window.location.hash='#review';render();},
overview(){if(Object.keys(state.decisions).length===5){summary=true;render();}}
};

function showPublished(){
document.body.classList.add('copy-ready');
const pub=$('#published');pub.innerHTML='';
const items=snapshot||[];
items.forEach(item=>{
if(!item)return;
const s=document.createElement('section');
s.appendChild(el('h2',item.title));
s.appendChild(el('strong',labels[item.kind]||item.kind));
s.appendChild(el('p',item.summary));
const dt=item.decision==='flag'?'Flagged by owner':item.decision==='match'?'Matches source':'Kept as unknown';
const dc=item.decision==='flag'?'flagged':'decision';
s.appendChild(el('p',dt,dc));
s.appendChild(sourceText(item));
pub.appendChild(s);
});
$('#included').textContent=items.length+' records';
document.querySelectorAll('[data-copy]').forEach(n=>n.hidden=false);
$('#locked').hidden=true;
location.hash='#buyer';
}
function clearPublished(){
document.body.classList.remove('copy-ready');
const pub=$('#published');if(pub)pub.innerHTML='';
$('#included').textContent='0';
document.querySelectorAll('[data-copy]').forEach(n=>n.hidden=true);
const lk=$('#locked');if(lk)lk.hidden=false;
}

function updateVisibility() {
  const N = Object.keys(state.decisions).length;
  const visibility = $('#visibility');
  visibility.textContent = `${N} of 5 reviewed`;

  const segments = $('#segments');
  const spans = [];
  for (let i = 0; i < 5; i++) {
    const span = document.createElement('span');
    if (i < N) {
      span.classList.add('included');
    }
    spans.push(span);
  }
  segments.replaceChildren(...spans);

  const preview = $('#preview');
  if (snapshot) {
    preview.href = '#buyer';
    preview.textContent = 'View buyer copy';
  } else {
    preview.href = '#review';
    preview.textContent = N === 0 ? 'Review buyer copy' : 'Continue review';
  }
}

function route() {
  document.querySelectorAll('dialog[open]').forEach(d => d.close());

  let selected;
  switch (location.hash) {
    case '#records-view':
    case '#sample':
      selected = '#workspace';
      break;
    case '#review':
      selected = '#review';
      break;
    case '#buyer':
      selected = '#buyer';
      break;
    default:
      selected = '#home';
      break;
  }

  document.querySelectorAll('main').forEach(el => {
    el.hidden = el.id !== selected.slice(1);
  });

  if (selected === '#review') {
    render();
  }

  if (selected === '#buyer' && !snapshot) {
    clearPublished();
  }

  updateVisibility();

  if (selected === '#buyer' && snapshot) {
    const h1 = $('#buyer h1');
    if (h1) h1.focus({preventScroll: true});
  } else if (selected === '#buyer' && !snapshot) {
    const a = $('#locked a');
    if (a) a.focus({preventScroll: true});
  }

  if (location.hash === '#sample') {
    const sample = $('#sample');
    sample.focus();
    sample.scrollIntoView();
  } else {
    window.scrollTo(0, 0);
  }
}

$('#print').addEventListener('click',()=>window.print());
$('#withdraw-copy').addEventListener('click',()=>actions.withdraw());

window.HMReview={open(id){
const i=queue.findIndex(e=>e.id===id);
if(i!==-1){index=i;summary=false;location.hash='review';render();}
}};

window.addEventListener('hashchange',route);
window.addEventListener('pageshow',e=>{if(e.persisted){state=core.resetReview(state);snapshot=null;index=0;summary=false;clearPublished();render();}route();});
document.addEventListener('DOMContentLoaded',()=>{route();render();updateVisibility();});
})();
