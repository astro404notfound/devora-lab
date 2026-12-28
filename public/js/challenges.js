const $=id=>document.getElementById(id);
const ICON={html:["fa-brands fa-html5","#f97316"],css:["fa-brands fa-css3-alt","#3b82f6"],js:["fa-brands fa-js","#facc15"],python:["fa-brands fa-python","#8b5cf6"],command:["fa-solid fa-terminal","#c6f94f"]};
const esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;");
let C=[],base=0;
let cur=0;
const get=()=>{try{return JSON.parse(localStorage.getItem("devora_progress"))||{}}catch(e){return{}}};
const done=()=>(get().done||{}).challenge||[];
function list(){const d=done(),n=C.filter((c,i)=>d.includes(base+i)).length;$("bar").value=n;$("count").textContent=n+" of 5 solved today";
$("list").innerHTML=C.map((c,i)=>{const ok=d.includes(base+i);return `<button data-i="${i}" class="${ok?"ok":""}"><i class="${ICON[c.type][0]}" style="--c:${ICON[c.type][1]}"></i><span>${esc(c.title)}<small>${esc(c.task)}</small></span><i class="fa-solid ${ok?"fa-circle-check":"fa-chevron-right"}" style="--c:#c6f94f"></i></button>`}).join("")}
function show(t){$("home").hidden=t;$("task").hidden=!t;scrollTo(0,0)}
$("list").onclick=e=>{const b=e.target.closest("button");if(!b)return;cur=+b.dataset.i;const c=C[cur];$("name").textContent=c.title;$("goal").textContent=c.task;$("code").value=c.type==="python"?"# What does this print? Replace everything with the output\n"+c.starter:c.starter||"";$("msg").hidden=true;show(true)};
$("back").onclick=()=>{list();show(false)};
// JavaScript runs in a separate worker with a time limit
const runJs=code=>new Promise(res=>{
  const src='let o=[];console.log=(...a)=>o.push(a.join(" "));onmessage=e=>{try{new Function(e.data)();postMessage({out:o.join("\\n")})}catch(x){postMessage({err:x.message})}}';
  const url=URL.createObjectURL(new Blob([src],{type:"text/javascript"})),w=new Worker(url);
  const end=r=>{clearTimeout(t);w.terminate();URL.revokeObjectURL(url);res(r)};
  const t=setTimeout(()=>end({err:"It ran too long. Check your loop."}),3000);
  w.onmessage=e=>end(e.data);w.onerror=()=>end({err:"Couldn’t run the code."});w.postMessage(code)});
const runPage=(code,test)=>new Promise(res=>{const f=$("box");f.onload=()=>{try{res(!!test(f.contentDocument,f.contentWindow))}catch(e){res(false)}};f.srcdoc=code});
const clean=t=>t.trim().replace(/\r/g,"").replace(/[ \t]+/g," ").replace(/'/g,'"');
async function judge(c,code){
  if(c.type==="js"){const want=await runJs(c.solution),got=await runJs(code);return[!got.err&&!want.err&&got.out.trim()===want.out.trim(),got.err||"Your output: "+(got.out||"(nothing)")]}
  if(c.type==="python"||c.type==="command")return[clean(code)===clean(c.answer),""];
  if(c.type==="html")return[await runPage(code,d=>{const e=d.body.querySelector(c.selector);return e&&(c.text?e.textContent.trim()===c.text.trim():e.textContent.trim())}),""];
  return[await runPage(code,(d,w)=>{const e=d.querySelector(c.selector);if(!e)return false;
    const got=w.getComputedStyle(e).getPropertyValue(c.property),probe=e.cloneNode(true);
    probe.style.setProperty(c.property,c.value);e.after(probe);
    const want=w.getComputedStyle(probe).getPropertyValue(c.property);probe.remove();
    return probe.style.getPropertyValue(c.property)!==""&&got===want}),""];
}
$("check").onclick=async()=>{
  const say=t=>{$("msg").textContent=t;$("msg").hidden=false},id=base+cur;
  $("check").disabled=true;say("Checking…");
  const [ok,note]=await judge(C[cur],$("code").value);
  if(ok){const p=get();p.done=p.done||{};p.done.challenge=[...new Set([...done(),id])];p.days=[...new Set([...(p.days||[]),new Date().toDateString()])];try{localStorage.setItem("devora_progress",JSON.stringify(p))}catch(e){}}
  say(ok?"Passed! +20 XP":"Not yet. Read the task and try again. "+note);
  $("check").disabled=false};
function timer(){const now=new Date(),next=new Date(now);next.setUTCHours(4,0,0,0);if(next<=now)next.setUTCDate(next.getUTCDate()+1);const m=Math.floor((next-now)/60000);$("timer").textContent=`New in ${Math.floor(m/60)}h ${m%60}m`}
const storage={getItem:k=>sessionStorage.getItem(k)||localStorage.getItem(k),setItem:(k,v)=>(localStorage.getItem("remember")==="no"?sessionStorage:localStorage).setItem(k,v),removeItem:k=>{localStorage.removeItem(k);sessionStorage.removeItem(k)}};
async function load(){
  let db=null;try{db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storage}})}catch(e){}
  const session=db&&(await db.auth.getSession()).data.session;
  if(!session)return location.replace("login.html");
  $("count").textContent="Loading today’s challenges…";
  try{
    const res=await fetch("/api/challenges",{method:"POST",headers:{Authorization:"Bearer "+session.access_token}});
    const out=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(out.error||"Error "+res.status);
    C=out.items;base=Date.parse(out.day)/864e5*10;list();
  }catch(e){$("count").textContent=e.message}
}
timer();setInterval(timer,60000);load();

// Open the challenge that was tapped on Home
if (/^#[0-4]$/.test(location.hash)) {
  const watcher = new MutationObserver(() => {
    const b = document.querySelector(`#list button[data-i="${location.hash[1]}"]`);
    if (b) { watcher.disconnect(); b.click(); }
  });
  watcher.observe(document.getElementById("list"), { childList: true });
}

// Animated replies
(() => {
  const msg = document.getElementById("msg");
  const hint = () => {
    const c = C[cur], code = document.getElementById("code").value;
    if (c.type === "css") return /\{[^}]*\}/.test(code) ? `Check the spelling of ${c.property} and the value in the task.` : `A CSS rule needs curly braces: ${c.selector} { ${c.property}: value; }`;
    if (c.type === "html") return `Use <${c.selector}>your text</${c.selector}> and match the text exactly.`;
    if (c.type === "js") return "Print with console.log(...) and match the task exactly.";
    if (c.type === "python") return `Type only the output. It has ${c.answer.trim().split("\n").length} line(s), and capitals matter.`;
    return `The command starts with "${c.answer.trim().split(" ")[0]}".`;
  };
  new MutationObserver(() => {
    const text = msg.textContent;
    if (msg.querySelector(".res") || !/^(Passed|Not yet)/.test(text)) return;
    const ok = text.startsWith("Passed");
    const box = document.createElement("div"), icon = document.createElement("i"), title = document.createElement("b"), info = document.createElement("div");
    box.className = "res " + (ok ? "win" : "miss");
    icon.className = "fa-solid " + (ok ? "fa-trophy" : "fa-lightbulb");
    title.textContent = ok ? "Challenge passed! +20 XP" : "Almost there!";
    info.textContent = ok ? "Great work. Try the next one." : "Hint: " + hint() + (text.includes("Your output") ? "\n" + text.slice(text.indexOf("Your output")) : "");
    box.append(icon, title, info);
    msg.replaceChildren(box);
    msg.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }).observe(msg, { childList: true });
})();
