const $=id=>document.getElementById(id);
const storage={getItem:k=>sessionStorage.getItem(k)||localStorage.getItem(k),setItem:(k,v)=>(localStorage.getItem("remember")==="no"?sessionStorage:localStorage).setItem(k,v),removeItem:k=>{localStorage.removeItem(k);sessionStorage.removeItem(k)}};
let db=null;
try{db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storage}})}catch(e){}
let Q=[],i=0,score=0,busy=false;
function show(id){["pick","quiz","end"].forEach(x=>$(x).hidden=x!==id);scrollTo(0,0)}
const used={};
async function credits(){
  const day=new Date(Date.now()-4*3600e3).toISOString().slice(0,10); // 6am in Lesotho
  const {data}=await db.from("quiz_usage").select("topic,n").eq("day",day);
  (data||[]).forEach(r=>used[r.topic]=r.n);
  document.querySelectorAll("#topics button").forEach(b=>b.querySelector("small").textContent=(5-(used[b.dataset.t]||0))+" of 5 left");
}
async function start(t){
  if(busy)return;busy=true;$("left").textContent="Making your "+t+" quiz…";
  try{
    const {data}=await db.auth.getSession();
    const res=await fetch("/api/quiz",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+data.session.access_token},body:JSON.stringify({topic:t})});
    const out=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(res.status===429?"No "+t+" quizzes left. Resets at 6am.":out.error||"Error "+res.status);
    Q=out.questions.map(x=>[x.q,x.options,x.answer,x.why||""]);i=score=0;
    $("left").textContent="";$("topic").textContent=t+" quiz";lang=LANG[t];show("quiz");ask();credits();
  }catch(e){$("left").textContent=e.message}
  busy=false;
}
[["HTML","fa-brands fa-html5","#f97316"],["CSS","fa-brands fa-css3-alt","#3b82f6"],["JavaScript","fa-brands fa-js","#facc15"],["Python","fa-brands fa-python","#8b5cf6"],["Bash","fa-solid fa-terminal","#c6f94f"],["Git","fa-brands fa-git-alt","#f05032"],["Deployment","fa-solid fa-rocket","#22d3ee"]].forEach(([t,icon,color],n)=>{const b=document.createElement("button");b.innerHTML=`<i class="${icon}"></i>${t}`;b.style.setProperty("--c",color);b.style.animationDelay=n*60+"ms";b.dataset.t=t;b.append(document.createElement("small"));b.onclick=()=>start(t);$("topics").append(b)});
// Shows ```blocks``` and `inline code` with colours
const LANG={HTML:"xml",CSS:"css",JavaScript:"javascript",Python:"python",Bash:"bash",Git:"bash",Deployment:"bash"};
let lang="bash";
function code(text){
  const c=document.createElement("code");c.textContent=text;c.className="language-"+lang;
  if(window.hljs)hljs.highlightElement(c);
  return c;
}
function rich(el,text){
  el.textContent="";
  String(text).split(/```(?:\w*\n)?/).forEach((part,n)=>{
    if(n%2){const pre=document.createElement("pre");pre.append(code(part.trim()));el.append(pre);return}
    part.split("`").forEach((t,k)=>el.append(k%2||/^<[^>]+>$/.test(t.trim())?code(t):t));
  });
}
function ask(){
  const [q,opts,right,why]=Q[i];$("num").textContent=`Question ${i+1} of 5`;$("step").value=i;rich($("q"),q);
  $("why").hidden=$("next").hidden=true;$("opts").textContent="";
  opts.forEach((o,n)=>{const b=document.createElement("button"),span=document.createElement("span"),letter=document.createElement("b");letter.textContent="ABCD"[n];rich(span,o);b.append(letter,span);b.onclick=()=>{
    [...$("opts").children].forEach((c,k)=>{c.disabled=true;if(k===right)c.className="good"});
    if(n===right)score++;else b.className="bad";
    rich($("why"),(n===right?"✅ Correct! ":"❌ Not quite. ")+why);$("why").hidden=$("next").hidden=false};$("opts").append(b)});
}
$("next").onclick=()=>{if(++i<5)return ask();const p=(()=>{try{return JSON.parse(localStorage.getItem("devora_progress"))||{}}catch(e){return{}}})();p.xp=(p.xp||0)+score*5;p.days=[...new Set([...(p.days||[]),new Date().toDateString()])];try{localStorage.setItem("devora_progress",JSON.stringify(p))}catch(e){}$("score").textContent=score+"/5";$("score").style.setProperty("--p",score*20+"%");$("msg").textContent=`+${score*5} XP. ${score>=4?"Great work! 🔥":"Keep practising 💪"}`;show("end")};
$("again").onclick=()=>show("pick");
if(!db)location.replace("login.html");else db.auth.getSession().then(({data})=>{if(!data.session)location.replace("login.html");else credits()});
