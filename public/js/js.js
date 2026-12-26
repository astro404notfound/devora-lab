const T=[["fa-brands fa-js", "What is JS", "JavaScript makes pages interactive.", "console.log(\"Hello!\");"], ["fa-solid fa-box", "Variables", "let can change, const cannot be reassigned.", "const name = \"Thabo\";\nlet age = 20;\nconsole.log(name, age);"], ["fa-solid fa-shapes", "Data Types", "Text, numbers, booleans and more.", "console.log(typeof \"hi\", typeof 5, typeof true);"], ["fa-solid fa-calculator", "Operators", "Do maths and compare values.", "console.log(7 % 2, 3 ** 2, 5 === \"5\");"], ["fa-solid fa-font", "Strings", "Text has handy methods.", "const s = \"devora\";\nconsole.log(s.toUpperCase(), s.length);"], ["fa-solid fa-code-branch", "Conditions", "if and else choose what runs.", "const mark = 60;\nif (mark >= 50) console.log(\"Pass\");\nelse console.log(\"Try again\");"], ["fa-solid fa-repeat", "Loops", "Repeat code with for or while.", "for (let i = 1; i <= 3; i++) console.log(i);"], ["fa-solid fa-gears", "Functions", "Reusable blocks that take input.", "function add(a, b) { return a + b; }\nconsole.log(add(2, 3));"], ["fa-solid fa-arrow-right", "Arrow Funcs", "A shorter way to write functions.", "const double = n => n * 2;\nconsole.log(double(4));"], ["fa-solid fa-list-ol", "Arrays", "Ordered lists of values.", "const a = [\"tea\", \"bread\"];\na.push(\"milk\");\nconsole.log(a.join(\", \"));"], ["fa-solid fa-filter", "Array Methods", "map and filter build new arrays.", "console.log([1,2,3,4].filter(n => n % 2 === 0).map(n => n * 10).join());"], ["fa-solid fa-cube", "Objects", "Group related values by name.", "const user = { name: \"Lerato\", xp: 20 };\nconsole.log(user.name, user.xp);"], ["fa-solid fa-sitemap", "DOM", "Change the page from code.", "document.body.append(\"Added by JS\");"], ["fa-solid fa-hand-pointer", "Events", "React to taps and typing.", "const b = document.createElement(\"button\");\nb.textContent = \"Tap\";\nb.onclick = () => b.textContent = \"Tapped!\";\ndocument.body.append(b);"], ["fa-solid fa-keyboard", "Forms", "Read what a visitor types.", "const i = document.createElement(\"input\");\ni.placeholder = \"Type\";\ni.oninput = () => console.log(i.value);\ndocument.body.append(i);"], ["fa-solid fa-bug", "Debugging", "Use try and catch to handle errors.", "try { missing(); }\ncatch (e) { console.log(e.message); }"], ["fa-solid fa-clock", "Timers", "Run code later with setTimeout.", "setTimeout(() => console.log(\"1 second later\"), 1000);"], ["fa-solid fa-hourglass-half", "Async", "Promises and await handle waiting.", "const wait = ms => new Promise(r => setTimeout(r, ms));\n(async () => { await wait(500); console.log(\"Done\"); })();"], ["fa-solid fa-file-code", "JSON", "A text format for sharing data.", "const t = JSON.stringify({ a: 1 });\nconsole.log(t, JSON.parse(t).a);"], ["fa-solid fa-rocket", "Project", "Build a tap counter.", "let n = 0;\nconst b = document.createElement(\"button\");\nb.textContent = \"Count: 0\";\nb.onclick = () => b.textContent = \"Count: \" + ++n;\ndocument.body.append(b);"]];
const $=id=>document.getElementById(id);
let cur=0;
const get=()=>{try{return JSON.parse(localStorage.getItem("devora_progress"))||{}}catch(e){return{}}};
function grid(){const d=(get().done||{}).js||[];$("grid").innerHTML=T.map((t,i)=>`<button data-i="${i}" class="${d.includes(i+1)?"ok":""}" style="animation-delay:${i*40}ms"><i class="${t[0]}" style="animation-delay:${i*150}ms" aria-hidden="true"></i>${t[1]}</button>`).join("");$("bar").value=d.length;$("count").textContent=d.length+" of 20 topics done"}
const boot='<body><pre id="o"></pre><script>const o=document.getElementById("o");console.log=(...a)=>o.append(a.join(" ")+"\\n");onerror=m=>console.log("Error: "+m);<\/script><script>';
const run=()=>$("out").srcdoc=boot+$("code").value.replace(/<\/script/gi,"<\\/script")+"<\/script>";
function openTopic(i){cur=i;const t=T[i];$("name").innerHTML=`<i class="${t[0]}"></i> JS: ${t[1]}`;$("about").textContent=t[2];$("code").value=t[3];run();
$("tweak").textContent="✨ Tweak more on "+t[1];$("ask").href="tutor.html?q="+encodeURIComponent("I have a question about JavaScript "+t[1]);
$("done").textContent="✓ Mark as done";$("more").hidden=true;$("list").hidden=true;$("lesson").hidden=false;scrollTo(0,0)}
$("grid").onclick=e=>{const b=e.target.closest("button");if(b)openTopic(+b.dataset.i)};
$("back").onclick=()=>{$("lesson").hidden=true;$("list").hidden=false;grid()};
$("run").onclick=run;
$("done").onclick=()=>{const p=get();p.done=p.done||{};p.done.js=[...new Set([...(p.done.js||[]),cur+1])];p.days=[...new Set([...(p.days||[]),new Date().toDateString()])];try{localStorage.setItem("devora_progress",JSON.stringify(p));$("done").textContent="✓ Done"}catch(e){}};
const storage={getItem:k=>sessionStorage.getItem(k)||localStorage.getItem(k),setItem:(k,v)=>(localStorage.getItem("remember")==="no"?sessionStorage:localStorage).setItem(k,v),removeItem:k=>{localStorage.removeItem(k);sessionStorage.removeItem(k)}};
let db=null;
try{db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storage}})}catch(e){}
// Saved answers are reused, so a topic only costs one credit
const saved=i=>{try{return localStorage.getItem("devora_more_js_"+i)}catch(e){return null}};
$("tweak").onclick=async()=>{
  const i=cur,say=t=>{if(i===cur){$("more").hidden=false;$("more").textContent=t}};
  if(saved(i))return say(saved(i));
  $("tweak").disabled=true;say("Writing…");
  try{
    const session=db&&(await db.auth.getSession()).data.session;
    if(!session){say("Sign in to use the AI. The lessons work without it.")}
    else{
      const res=await fetch("/api/tutor",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+session.access_token},
        body:JSON.stringify({messages:[{mine:true,text:"Teach me more about JavaScript "+T[i][1]+" with one example and a small practice task."}]})});
      if(res.status===429)say("Daily limit reached. It resets at 6am.");
      else if(!res.ok)throw new Error();
      else{const{reply}=await res.json();say(reply);try{localStorage.setItem("devora_more_js_"+i,reply)}catch(e){}}
    }
  }catch(e){say("The AI isn’t available yet.")}
  $("tweak").disabled=false;
};
grid();
if(!db)location.replace("login.html");else db.auth.getSession().then(({data})=>{if(!data.session)location.replace("login.html")});
