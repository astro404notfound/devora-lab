const S=[["fa-globe", "What is deployment", "Putting your project on a server so others can open it with a link.", []], ["fa-folder-tree", "Prepare your files", "Your start page should be named index.html and sit in the folder you publish.", ["mkdir -p my-site && cd my-site", "echo \"<h1>Hello world<\/h1>\" > index.html"]], ["fa-laptop-code", "Test locally", "Check it on your phone first, then open http://localhost:8000", ["pkg install python", "python -m http.server 8000"]], ["fa-user-secret", "Protect secrets", "Never upload private keys or .env files.", ["printf \".env\\n.dev.vars\\nnode_modules/\\n\" > .gitignore"]], ["fa-code-commit", "Save with Git", "Commit your project.", ["git init", "git add .", "git commit -m \"First release\""]], ["fa-upload", "Push to GitHub", "Create an empty repository on GitHub. Sign in with a token, not your password.", ["git branch -M main", "git remote add origin https://github.com/YOU/my-site.git", "git push -u origin main"]], ["fa-cloud", "Cloudflare Pages", "In the Cloudflare dashboard, open Workers & Pages, create a Pages project and connect your repository. If your files are inside a folder such as public, set it as the output directory.", []], ["fa-key", "Environment variables", "Add keys in the project settings. Mark private ones as secrets, then redeploy.", []], ["fa-rotate", "Update your site", "Each push to main deploys a new version.", ["git add .", "git commit -m \"Update\"", "git push"]], ["fa-circle-check", "Check it is live", "Open your link on another phone. Test every page, login and button.", ["curl -I https://my-site.pages.dev"]]];
const $=id=>document.getElementById(id);
const get=()=>{try{return JSON.parse(localStorage.getItem("devora_progress"))||{}}catch(e){return{}}};
const done=()=>(get().done||{}).deploy||[];
function progress(){$("bar").value=done().length;$("count").textContent=done().length+" of 10 steps done"}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
S.forEach(([icon,name,about,cmds],i)=>{
  const d=el("details"),s=el("summary");d.dataset.n=i+1;d.open=i===0;
  s.append(el("i","fa-solid "+icon)," "+name);d.append(s,el("p","",about));
  cmds.forEach(c=>{const row=el("div","cmd"),b=el("button","","Copy");b.onclick=()=>navigator.clipboard.writeText(c).then(()=>b.textContent="Copied");row.append(el("code","",c),b);d.append(row)});
  const m=el("button","",done().includes(i+1)?"✓ Done":"✓ Mark as done");
  m.onclick=()=>{const p=get();p.done=p.done||{};p.done.deploy=[...new Set([...(p.done.deploy||[]),i+1])];p.days=[...new Set([...(p.days||[]),new Date().toDateString()])];try{localStorage.setItem("devora_progress",JSON.stringify(p));m.textContent="✓ Done";progress()}catch(e){}};
  d.append(m);$("list").append(d);
});
progress();
const storage={getItem:k=>sessionStorage.getItem(k)||localStorage.getItem(k),setItem:(k,v)=>(localStorage.getItem("remember")==="no"?sessionStorage:localStorage).setItem(k,v),removeItem:k=>{localStorage.removeItem(k);sessionStorage.removeItem(k)}};
let db=null;
try{db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storage}})}catch(e){}
if(!db)location.replace("login.html");else db.auth.getSession().then(({data})=>{if(!data.session)location.replace("login.html")});
