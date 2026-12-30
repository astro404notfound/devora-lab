const $=id=>document.getElementById(id);
let projects=[];try{projects=JSON.parse(localStorage.getItem("devora_projects"))||[]}catch(e){}
let cur=null,tab="html",dirty=false;
let gone=[];try{gone=JSON.parse(localStorage.getItem("devora_projects_gone"))||[]}catch(e){}
let db=null,user=null;
const keep=()=>{try{localStorage.setItem("devora_projects",JSON.stringify(projects));localStorage.setItem("devora_projects_gone",JSON.stringify(gone))}catch(e){}};
async function store(){keep();if(!db||!user)return;const{error}=await db.from("projects").upsert({user_id:user.id,data:{items:projects,gone}});if(error)console.log(error.message)}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
function list(){$("list").textContent="";
if(!projects.length)$("list").append(el("p","","No projects yet. Make your first one!"));
projects.forEach(p=>{const row=el("div","item"),o=el("button","",p.name),d=el("button");o.append(el("small","","Saved "+new Date(p.at).toLocaleDateString()));o.onclick=()=>open_(p);
d.innerHTML='<i class="fa-solid fa-trash"></i>';d.setAttribute("aria-label","Delete "+p.name);
let sure=false;d.onclick=()=>{if(!sure){sure=true;d.textContent="Delete?";return}gone.push(p.id);projects=projects.filter(x=>x.id!==p.id);store();list()};
row.append(o,d);$("list").append(row)})}
function pick(t){tab=t;$("code").value=cur[t];document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===t))}
const run=()=>$("out").srcdoc=`<meta name="viewport" content="width=device-width"><style>${cur.css}</style>${cur.html}<script>${cur.js.replace(/<\/script/gi,"<\\/script")}<\/script>`;
function open_(p){cur={...p};dirty=false;$("name").value=cur.name;pick("html");run();$("home").hidden=true;$("edit").hidden=false;$("save").innerHTML='<i class="fa-solid fa-floppy-disk"></i> Save';scrollTo(0,0)}
$("new").onclick=()=>open_({id:Date.now(),name:"My project",html:"<h1>Hello!</h1>\n<button id=\"b\">Tap me</button>",css:"body { font-family: sans-serif; text-align: center; }\nh1 { color: purple; }",js:"document.getElementById(\"b\").onclick = () => {\n  document.querySelector(\"h1\").textContent = \"It works!\";\n};",at:Date.now()});
$("code").oninput=()=>{cur[tab]=$("code").value;dirty=true};
$("name").oninput=()=>dirty=true;
$("tabs").onclick=e=>{if(e.target.dataset.t)pick(e.target.dataset.t)};
$("run").onclick=run;
$("save").onclick=()=>{cur.name=$("name").value.trim()||"My project";cur.at=Date.now();projects=[{...cur},...projects.filter(x=>x.id!==cur.id)].slice(0,20);store();dirty=false;$("save").innerHTML='<i class="fa-solid fa-check"></i> Saved'};
let leave=false;
$("back").onclick=()=>{if(dirty&&!leave){leave=true;$("back").textContent="Discard changes?";return}leave=false;$("back").innerHTML='<i class="fa-solid fa-arrow-left"></i> Projects';$("edit").hidden=true;$("home").hidden=false;list()};
list();
const storage={getItem:k=>sessionStorage.getItem(k)||localStorage.getItem(k),setItem:(k,v)=>(localStorage.getItem("remember")==="no"?sessionStorage:localStorage).setItem(k,v),removeItem:k=>{localStorage.removeItem(k);sessionStorage.removeItem(k)}};
(async()=>{
  try{db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storage}})}catch(e){return location.replace("login.html")}
  user=(await db.auth.getSession()).data.session?.user;
  if(!user)return location.replace("login.html");
  // Never upload another account's projects
  const owner=localStorage.getItem("devora_projects_owner");
  if(owner&&owner!==user.id){projects=[];gone=[]}
  localStorage.setItem("devora_projects_owner",user.id);
  const{data,error}=await db.from("projects").select("data").maybeSingle();
  if(!error){
    gone=[...new Set([...gone,...(data?.data.gone||[])])];
    const byId={};
    [...(data?.data.items||[]),...projects].forEach(p=>{if(!byId[p.id]||p.at>byId[p.id].at)byId[p.id]=p});
    projects=Object.values(byId).filter(p=>!gone.includes(p.id)).sort((a,b)=>b.at-a.at).slice(0,20);
    await store();
  }else keep();
  list();
})();
