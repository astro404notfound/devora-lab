const S=[["fa-download", "Install Git", "Git saves versions of your project. Install it in Termux.", ["pkg install git", "git --version"]], ["fa-id-badge", "Set up your name", "Git labels each save with your name and email.", ["git config --global user.name \"Your Name\"", "git config --global user.email \"you@example.com\""]], ["fa-folder-plus", "Start a repository", "A repository is a folder that Git tracks.", ["mkdir my-site && cd my-site", "git init"]], ["fa-magnifying-glass", "Check status", "See what is new or changed.", ["echo \"Hello\" > index.html", "git status"]], ["fa-floppy-disk", "Add and commit", "Choose changes, then save them as a version.", ["git add index.html", "git commit -m \"First page\""]], ["fa-clock-rotate-left", "History", "Look at earlier saves and unsaved changes.", ["git log --oneline", "git diff"]], ["fa-code-branch", "Branches", "Try an idea without touching your main work.", ["git switch -c new-idea", "git branch"]], ["fa-code-merge", "Merge", "Bring a finished branch back into main.", ["git switch main", "git merge new-idea"]], ["fa-cloud-arrow-up", "Push to GitHub", "Create an empty repository on GitHub first. Sign in with a token, not your password.", ["git branch -M main", "git remote add origin https://github.com/YOU/my-site.git", "git push -u origin main"]], ["fa-cloud-arrow-down", "Clone and pull", "Copy a project, then fetch new changes.", ["git clone https://github.com/YOU/my-site.git", "git pull"]]];
const $=id=>document.getElementById(id);
const get=()=>{try{return JSON.parse(localStorage.getItem("devora_progress"))||{}}catch(e){return{}}};
const done=()=>(get().done||{}).git||[];
function progress(){$("bar").value=done().length;$("count").textContent=done().length+" of 10 steps done"}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
S.forEach(([icon,name,about,cmds],i)=>{
  const d=el("details"),s=el("summary");d.dataset.n=i+1;d.open=i===0;
  s.append(el("i","fa-solid "+icon)," "+name);d.append(s,el("p","",about));
  cmds.forEach(c=>{const row=el("div","cmd"),b=el("button","","Copy");b.onclick=()=>navigator.clipboard.writeText(c).then(()=>b.textContent="Copied");row.append(el("code","",c),b);d.append(row)});
  const m=el("button","",done().includes(i+1)?"✓ Done":"✓ Mark as done");
  m.onclick=()=>{const p=get();p.done=p.done||{};p.done.git=[...new Set([...(p.done.git||[]),i+1])];p.days=[...new Set([...(p.days||[]),new Date().toDateString()])];try{localStorage.setItem("devora_progress",JSON.stringify(p));m.textContent="✓ Done";progress()}catch(e){}};
  d.append(m);$("list").append(d);
});
progress();
const storage={getItem:k=>sessionStorage.getItem(k)||localStorage.getItem(k),setItem:(k,v)=>(localStorage.getItem("remember")==="no"?sessionStorage:localStorage).setItem(k,v),removeItem:k=>{localStorage.removeItem(k);sessionStorage.removeItem(k)}};
let db=null;
try{db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storage}})}catch(e){}
if(!db)location.replace("login.html");else db.auth.getSession().then(({data})=>{if(!data.session)location.replace("login.html")});
