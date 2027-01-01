(()=>{
const $=id=>document.getElementById(id);
const KEY="tsc-lessons";
let memory=[];
const load=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));return Array.isArray(v)?v.filter(valid):memory}catch{return memory}};
const store=list=>{memory=list;try{localStorage.setItem(KEY,JSON.stringify(list))}catch{}};
const str=s=>typeof s==="string"&&s.trim().length>0;
function valid(l){
  return !!l&&str(l.title)&&Array.isArray(l.explanation)&&l.explanation.length>0&&l.explanation.every(str)
   &&Array.isArray(l.terms)&&l.terms.every(t=>t&&str(t.en)&&str(t.ta))&&str(l.example)
   &&Array.isArray(l.quiz)&&l.quiz.length>0&&l.quiz.every(q=>q&&str(q.q)&&Array.isArray(q.options)&&q.options.length>1&&q.options.every(str)&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length);
}
const SAMPLE={title:"Photosynthesis (sample)",builtin:true,
explanation:["தாவரங்கள் சூரிய ஒளியைப் பயன்படுத்தி உணவு தயாரிக்கின்றன. இதற்கு Photosynthesis என்று பெயர்.","தாவரங்கள் Carbon dioxide மற்றும் நீரை எடுத்துக்கொள்கின்றன. Glucose உருவாகிறது, Oxygen வெளியேறுகிறது."],
terms:[{en:"Chlorophyll",ta:"பச்சையம்"},{en:"Glucose",ta:"தாவரத்தின் உணவுச் சர்க்கரை"}],
example:"ஜன்னல் அருகே ஒளியில் வைத்த செடி, இருட்டில் வைத்த செடியை விட நன்றாக வளரும்.",
quiz:[{q:"உணவு தயாரிக்க ஆற்றல் எங்கிருந்து கிடைக்கிறது?",options:["மணல்","சூரிய ஒளி","கல்","இரும்பு"],answer:1}]};

function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
const status=t=>$("status").textContent=t;

function stop(){if(window.speechSynthesis)speechSynthesis.cancel()}
function read(l,note){
  if(!window.speechSynthesis){note.textContent="This browser cannot read aloud.";return}
  stop();
  const voice=speechSynthesis.getVoices().find(v=>/^ta([-_]|$)/i.test(v.lang));
  note.textContent=voice?"":"No Tamil voice was found on this device. Add one in your device's text-to-speech settings if you hear nothing.";
  for(const part of [...l.explanation,l.example]){
    const u=new SpeechSynthesisUtterance(part);u.lang="ta-IN";if(voice)u.voice=voice;speechSynthesis.speak(u);
  }
}
if(window.speechSynthesis)speechSynthesis.getVoices();

function show(l){
  stop();
  const box=$("lesson");box.replaceChildren();box.hidden=false;
  box.append(el("h2",l.title),el("p",l.builtin?"Built-in sample, not generated from your text.":"AI-generated. Check important facts against your textbook.","muted"));
  const row=el("div",undefined,"row"),note=el("p",undefined,"muted");
  const a=el("button","Read aloud"),b=el("button","Stop");a.onclick=()=>read(l,note);b.onclick=stop;row.append(a,b);box.append(row,note);
  const text=el("div");text.lang="ta";l.explanation.forEach(p=>text.append(el("p",p)));box.append(text);
  if(l.terms.length){const ul=el("ul",undefined,"chips");l.terms.forEach(t=>ul.append(el("li",t.en+": "+t.ta)));box.append(el("h3","Key terms"),ul)}
  const ex=el("p",l.example);ex.lang="ta";box.append(el("h3","Worked example"),ex,el("h3","Practice questions"));
  l.quiz.forEach((q,i)=>{
    const f=el("fieldset"),fb=el("p");f.lang="ta";fb.setAttribute("aria-live","polite");fb.lang="en";
    f.append(el("legend",(i+1)+". "+q.q));
    q.options.forEach((o,j)=>{
      const lab=el("label",undefined,"opt"),r=el("input");r.type="radio";r.name="q"+i;
      r.onchange=()=>fb.textContent=j===q.answer?"✓ Correct.":"✗ Try again.";
      lab.append(r,el("span",o));f.append(lab);
    });
    f.append(fb);box.append(f);
  });
  box.scrollIntoView({behavior:"smooth",block:"start"});
}

function renderSaved(){
  const list=load(),box=$("saved");box.replaceChildren();
  if(!list.length){box.append(el("span","Nothing saved yet.","muted"));return}
  list.forEach(l=>{const b=el("button",l.title);b.onclick=()=>show(l);box.append(b)});
}
function save(l){store([l,...load().filter(x=>x.title!==l.title)].slice(0,10));renderSaved()}

$("go").onclick=async()=>{
  const passage=$("passage").value.trim();
  if(passage.length<40||passage.length>4000){status("Please paste between 40 and 4000 characters.");return}
  const go=$("go");go.disabled=true;status("Preparing your lesson. This can take up to a minute…");
  try{
    const res=await fetch("api/lesson",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({passage,level:$("level").value})});
    const data=await res.json();
    if(!res.ok){status(data.error||"Could not create the lesson.");return}
    if(!valid(data)){status("The reply was incomplete. Please try again.");return}
    show(data);save(data);status("Lesson ready.");
  }catch{
    status("Could not reach the server. Saved lessons still work.");
  }finally{go.disabled=false}
};
$("sample").onclick=()=>{show(SAMPLE);save(SAMPLE);status("Showing the built-in sample.")};
$("passage").oninput=e=>$("count").textContent=e.target.value.length+" / 4000";
$("large").onclick=e=>{const on=document.documentElement.classList.toggle("large");e.target.setAttribute("aria-pressed",on)};
renderSaved();
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
})();
