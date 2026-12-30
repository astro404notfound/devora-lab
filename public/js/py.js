const T=[["fa-brands fa-python", "What is Python", "A readable language for many jobs.", "print(\"Hello!\")"], ["fa-solid fa-box", "Variables", "Names that hold values.", "name = \"Thabo\"\nage = 20\nprint(name, age)"], ["fa-solid fa-shapes", "Data Types", "int, float, str and bool.", "print(type(5), type(2.5), type(\"hi\"), type(True))"], ["fa-solid fa-calculator", "Operators", "Do maths and compare values.", "print(7 // 2, 7 % 2, 3 ** 2)"], ["fa-solid fa-font", "Strings", "Text and its methods.", "s = \"devora\"\nprint(s.upper(), len(s))\nprint(f\"Hi {s}\")"], ["fa-solid fa-code-branch", "Conditions", "if, elif and else choose.", "mark = 60\nif mark >= 50:\n    print(\"Pass\")\nelse:\n    print(\"Try again\")"], ["fa-solid fa-repeat", "For Loops", "Repeat for each item.", "for i in range(1, 4):\n    print(i)"], ["fa-solid fa-rotate", "While Loops", "Repeat while something is true.", "n = 3\nwhile n > 0:\n    print(n)\n    n -= 1"], ["fa-solid fa-gears", "Functions", "Reusable blocks with def.", "def add(a, b):\n    return a + b\n\nprint(add(2, 3))"], ["fa-solid fa-list-ol", "Lists", "Ordered, changeable values.", "a = [\"tea\", \"bread\"]\na.append(\"milk\")\nprint(a)"], ["fa-solid fa-lock", "Tuples", "Ordered values that don't change.", "point = (3, 4)\nx, y = point\nprint(x + y)"], ["fa-solid fa-book", "Dictionaries", "Look up values by key.", "user = {\"name\": \"Lerato\", \"xp\": 20}\nprint(user[\"name\"], user[\"xp\"])"], ["fa-solid fa-circle-nodes", "Sets", "Keeps only unique values.", "print(set([1, 2, 2, 3]))"], ["fa-solid fa-filter", "Comprehension", "Build a list in one line.", "print([n * 10 for n in range(6) if n % 2 == 0])"], ["fa-solid fa-bug", "Errors", "Handle problems with try.", "try:\n    print(1 / 0)\nexcept ZeroDivisionError:\n    print(\"Cannot divide by zero\")"], ["fa-solid fa-puzzle-piece", "Modules", "Import ready-made tools.", "import math\nprint(math.sqrt(49), math.pi)"], ["fa-solid fa-file", "Files", "Write and read text.", "with open(\"note.txt\", \"w\") as f:\n    f.write(\"Hello\")\nprint(open(\"note.txt\").read())"], ["fa-solid fa-cube", "Classes", "Make your own types.", "class Dog:\n    def __init__(self, name):\n        self.name = name\n\nprint(Dog(\"Rex\").name)"], ["fa-solid fa-table", "CSV Data", "Read simple tables.", "import csv, io\ndata = \"name,mark\\nThabo,60\"\nfor row in csv.DictReader(io.StringIO(data)):\n    print(row[\"name\"], row[\"mark\"])"], ["fa-solid fa-rocket", "Project", "Total your expenses.", "costs = {\"bread\": 12, \"data\": 30}\nfor item, price in costs.items():\n    print(item, price)\nprint(\"Total:\", sum(costs.values()))"]];
const $=id=>document.getElementById(id);
let cur=0;
const get=()=>{try{return JSON.parse(localStorage.getItem("devora_progress"))||{}}catch(e){return{}}};
function grid(){const d=(get().done||{}).py||[];$("grid").innerHTML=T.map((t,i)=>`<button data-i="${i}" class="${d.includes(i+1)?"ok":""}" style="animation-delay:${i*40}ms"><i class="${t[0]}" style="animation-delay:${i*150}ms" aria-hidden="true"></i>${t[1]}</button>`).join("");$("bar").value=d.length;$("count").textContent=d.length+" of 20 topics done"}
const PY="https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
const src=`importScripts("${PY}pyodide.js");let p;
onmessage=async e=>{try{p=p||await loadPyodide({indexURL:"${PY}"});postMessage({ready:1});
let t="";const w=s=>t+=s+"\\n";p.setStdout({batched:w});p.setStderr({batched:w});
await p.runPythonAsync(e.data,{globals:p.globals.get("dict")()});postMessage({out:t||"(no output)"})}
catch(x){postMessage({out:String(x.message||x).slice(-600)})}}`;
let worker=null,timer;
const stop=()=>{clearTimeout(timer);if(worker)worker.terminate();worker=null;$("run").disabled=false};
function run(){
  $("run").disabled=true;$("out").textContent=worker?"Running…":"Loading Python…";
  if(!worker){worker=new Worker(URL.createObjectURL(new Blob([src],{type:"text/javascript"})));
    worker.onerror=()=>{stop();$("out").textContent="Couldn’t load Python. Check your internet."}}
  worker.onmessage=({data})=>{
    if(data.ready){$("out").textContent="Running…";timer=setTimeout(()=>{stop();$("out").textContent="Stopped: it ran too long. Check your loop."},10000)}
    else{clearTimeout(timer);$("out").textContent=data.out;$("run").disabled=false}};
  worker.postMessage($("code").value);
}
function openTopic(i){cur=i;const t=T[i];$("name").innerHTML=`<i class="${t[0]}"></i> Python: ${t[1]}`;$("about").textContent=t[2];$("code").value=t[3];if($("run").disabled)stop();$("out").textContent="Tap Run to see the output.";
$("tweak").textContent="✨ Tweak more on "+t[1];$("ask").href="tutor.html?q="+encodeURIComponent("I have a question about Python "+t[1]);
$("done").textContent="✓ Mark as done";$("more").hidden=true;$("list").hidden=true;$("lesson").hidden=false;scrollTo(0,0)}
$("grid").onclick=e=>{const b=e.target.closest("button");if(b)openTopic(+b.dataset.i)};
$("back").onclick=()=>{$("lesson").hidden=true;$("list").hidden=false;grid()};
$("run").onclick=run;
$("done").onclick=()=>{const p=get();p.done=p.done||{};p.done.py=[...new Set([...(p.done.py||[]),cur+1])];p.days=[...new Set([...(p.days||[]),new Date().toDateString()])];try{localStorage.setItem("devora_progress",JSON.stringify(p));$("done").textContent="✓ Done"}catch(e){}};
const storage={getItem:k=>sessionStorage.getItem(k)||localStorage.getItem(k),setItem:(k,v)=>(localStorage.getItem("remember")==="no"?sessionStorage:localStorage).setItem(k,v),removeItem:k=>{localStorage.removeItem(k);sessionStorage.removeItem(k)}};
let db=null;
try{db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storage}})}catch(e){}
// Saved answers are reused, so a topic only costs one credit
const saved=i=>{try{return localStorage.getItem("devora_more_py_"+i)}catch(e){return null}};
$("tweak").onclick=async()=>{
  const i=cur,say=t=>{if(i===cur){$("more").hidden=false;$("more").textContent=t}};
  if(saved(i))return say(saved(i));
  $("tweak").disabled=true;say("Writing…");
  try{
    const session=db&&(await db.auth.getSession()).data.session;
    if(!session){say("Sign in to use the AI. The lessons work without it.")}
    else{
      const res=await fetch("/api/tutor",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+session.access_token},
        body:JSON.stringify({messages:[{mine:true,text:"Teach me more about Python "+T[i][1]+" with one example and a small practice task."}]})});
      if(res.status===429)say("Daily limit reached. It resets at 6am.");
      else if(!res.ok)throw new Error();
      else{const{reply}=await res.json();say(reply);try{localStorage.setItem("devora_more_py_"+i,reply)}catch(e){}}
    }
  }catch(e){say("The AI isn’t available yet.")}
  $("tweak").disabled=false;
};
grid();
if(!db)location.replace("login.html");else db.auth.getSession().then(({data})=>{if(!data.session)location.replace("login.html")});
