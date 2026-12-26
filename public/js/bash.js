const S=[["Moving around", [["pwd", "show current folder"], ["ls", "list files"], ["ls -a", "include hidden"], ["ls -l", "detailed list"], ["cd dir", "enter folder"], ["cd ..", "go up"], ["cd ~", "go home"], ["tree", "folder diagram (pkg install tree)"], ["clear", "clear screen"], ["history", "past commands"]]], ["Files and folders", [["mkdir d", "make folder"], ["mkdir -p a/b", "make nested"], ["touch f", "create file"], ["cp a b", "copy"], ["cp -r a b", "copy folder"], ["mv a b", "move or rename"], ["rm f", "delete, no undo"], ["rm -r d", "delete folder, careful"], ["rmdir d", "delete empty folder"], ["ln -s a b", "shortcut link"]]], ["Reading files", [["cat f", "show file"], ["less f", "scroll (q quits)"], ["head f", "first lines"], ["tail f", "last lines"], ["tail -f f", "follow live"], ["wc -l f", "count lines"], ["nano f", "edit file"], ["file f", "detect type"], ["stat f", "file details"], ["diff a b", "compare files"]]], ["Search and text", [["grep x f", "find text"], ["grep -r x .", "search folders"], ["find . -name x", "find files"], ["sort f", "sort lines"], ["uniq f", "drop adjacent repeats"], ["cut -d, -f1 f", "pick a column"], ["tr a-z A-Z", "change letters"], ["sed 's/a/b/' f", "replace text"], ["awk '{print $1}' f", "print a field"], ["xargs", "pass input as arguments"]]], ["Pipes and output", [["echo hi", "print text"], ["a | b", "pipe output"], ["a > f", "overwrite file"], ["a >> f", "append"], ["a < f", "input from file"], ["a 2> f", "save errors"], ["a && b", "run b if a works"], ["a || b", "run b if a fails"], ["tee f", "show and save"], ["printf", "formatted print"]]], ["Packages", [["pkg update", "refresh package list"], ["pkg upgrade", "update packages"], ["pkg install x", "install"], ["pkg uninstall x", "remove"], ["pkg search x", "search"], ["pkg list-installed", "list installed"], ["pkg show x", "package info"], ["apt autoremove", "remove unused"], ["pip install x", "Python package"], ["npm install x", "Node package"]]], ["Permissions and system", [["chmod +x f", "make runnable"], ["./f", "run a script"], ["whoami", "your user"], ["uname -a", "system info"], ["date", "date and time"], ["cal", "calendar (pkg install ncurses-utils)"], ["uptime", "time running"], ["df -h", "disk space"], ["du -sh d", "folder size"], ["env", "environment variables"]]], ["Processes", [["ps", "list processes"], ["top", "live monitor"], ["kill PID", "stop a process"], ["pkill name", "stop by name"], ["jobs", "background jobs"], ["fg", "bring to front"], ["bg", "resume in back"], ["a &", "run in background"], ["Ctrl+C", "stop command"], ["exit", "close session"]]], ["Network and archives", [["ping -c 4 host", "test connection"], ["curl URL", "fetch a page"], ["wget URL", "download (pkg install wget)"], ["ssh u@host", "remote login (pkg install openssh)"], ["scp f u@host", "copy to remote"], ["ifconfig", "network info (pkg install net-tools)"], ["tar -czf a.tar.gz d", "compress"], ["tar -xzf a.tar.gz", "extract"], ["zip -r a.zip d", "make zip (pkg install zip)"], ["unzip a.zip", "open zip"]]], ["Help, Git and Termux", [["man x", "manual (pkg install man)"], ["x --help", "quick help"], ["which x", "locate a command"], ["alias ll='ls -l'", "shortcut name"], ["export X=1", "set variable"], ["git init", "start a repository"], ["git status", "see changes"], ["git add .", "stage changes"], ["git commit -m \"msg\"", "save a version"], ["termux-setup-storage", "access phone files"]]]];
const $=id=>document.getElementById(id);
const esc=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;");
const get=()=>{try{return JSON.parse(localStorage.getItem("devora_progress"))||{}}catch(e){return{}}};
function progress(){const n=((get().done||{}).bash||[]).length;$("bar").value=n;$("count").textContent=n+" of 10 sets done"}
$("list").innerHTML=S.map(([name,cmds],i)=>`<details data-n="${i+1}"><summary>${name}</summary><div class="cards">${cmds.map(([c,d])=>`<div class="c"><code>${esc(c)}</code><span>${esc(d)}</span></div>`).join("")}</div><button data-i="${i+1}">✓ Mark as done</button></details>`).join("");
$("list").onclick=e=>{const b=e.target.closest("button");if(!b)return;const p=get();p.done=p.done||{};p.done.bash=[...new Set([...(p.done.bash||[]),+b.dataset.i])];p.days=[...new Set([...(p.days||[]),new Date().toDateString()])];try{localStorage.setItem("devora_progress",JSON.stringify(p));b.textContent="✓ Done";progress()}catch(x){}};
$("q").oninput=e=>{const q=e.target.value.toLowerCase();document.querySelectorAll("#list details").forEach(d=>{let any=false;d.querySelectorAll(".c").forEach(c=>{const m=c.textContent.toLowerCase().includes(q);c.style.display=m?"":"none";any=any||m});d.hidden=!any;d.open=!!q&&any})};
// A practice shell: files exist only in memory
function shell(script){
  const files=new Map(), dirs=new Set(["/home"]), vars={}; let cwd="/home", out=[];
  const path=p=>{const parts=[];for(const x of (p.startsWith("/")?p:cwd+"/"+p).split("/")){if(x==="..")parts.pop();else if(x&&x!==".")parts.push(x)}return "/"+parts.join("/")};
  const parent=p=>p.slice(0,p.lastIndexOf("/"))||"/";
  const read=f=>{const p=path(f);if(!files.has(p))throw f+": No such file";return files.get(p)};
  const write=(f,t)=>{const p=path(f);if(!dirs.has(parent(p))||dirs.has(p))throw f+": Cannot write there";files.set(p,t)};
  const lines=t=>t.split("\n").filter((l,i,a)=>i<a.length-1||l);
  const join=a=>a.map(l=>l+"\n").join("");
  function cmd([c,...a],input){
    let n=10;if(a[0]==="-n"){n=Math.max(0,parseInt(a[1])||0);a=a.slice(2)}
    const text=f=>f?read(f):input;
    switch(c){
      case "echo": return a.join(" ")+"\n";
      case "pwd": return cwd+"\n";
      case "ls": {const d=a[0]?path(a[0]):cwd;if(!dirs.has(d))throw "ls: No such folder";return join([...dirs,...files.keys()].filter(p=>p!==d&&parent(p)===d).map(p=>p.split("/").pop()).sort())}
      case "cd": {const d=path(a[0]||"/home");if(!dirs.has(d))throw "cd: No such folder";cwd=d;return ""}
      case "mkdir": a.forEach(f=>{const p=path(f);if(!dirs.has(parent(p))||dirs.has(p)||files.has(p))throw "mkdir: cannot create "+f;dirs.add(p)});return "";
      case "touch": a.forEach(f=>{if(!files.has(path(f)))write(f,"")});return "";
      case "cat": return a.length?a.map(read).join(""):input;
      case "cp": write(a[1],read(a[0]));return "";
      case "mv": if(path(a[0])===path(a[1]))return "";write(a[1],read(a[0]));files.delete(path(a[0]));return "";
      case "rm": a.forEach(f=>{read(f);files.delete(path(f))});return "";
      case "head": return join(lines(text(a[0])).slice(0,n));
      case "tail": return join(n?lines(text(a[0])).slice(-n):[]);
      case "grep": return join(lines(text(a[1])).filter(l=>l.includes(a[0])));
      case "wc": return lines(text(a[0]==="-l"?a[1]:a[0])).length+"\n";
      case "sort": return join(lines(text(a[0])).sort());
      default: throw c+": not available in practice mode";
    }
  }
  for(const line of script.split("\n")){
    try{
      let t=line.trim();if(!t||t.startsWith("#"))continue;
      const v=t.match(/^([A-Za-z_]\w*)=(.*)$/);if(v){vars[v[1]]=v[2].replace(/^["']|["']$/g,"");continue}
      t=t.replace(/\$([A-Za-z_]\w*)/g,(m,k)=>vars[k]||"");
      const words=(t.match(/"[^"]*"|'[^']*'|>>|>|\||[^\s|>]+/g)||[]);
      let file=null,add=false,input="",part=[];
      for(let i=0;i<words.length;i++){
        const w=words[i];
        if(w==="|"){input=cmd(part,input);part=[]}
        else if(w===">"||w===">>"){add=w===">>";file=words[++i]}
        else part.push(w.replace(/^["']|["']$/g,""));
      }
      const result=cmd(part,input);
      if(file)write(file,(add&&files.get(path(file))||"")+result);else out.push(result);
    }catch(e){out.push(String(e)+"\n")}
  }
  return out.join("")||"(no output)";
}
$("run").onclick=()=>$("out").textContent=shell($("code").value);
progress();
const storage={getItem:k=>sessionStorage.getItem(k)||localStorage.getItem(k),setItem:(k,v)=>(localStorage.getItem("remember")==="no"?sessionStorage:localStorage).setItem(k,v),removeItem:k=>{localStorage.removeItem(k);sessionStorage.removeItem(k)}};
let db=null;
try{db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storage}})}catch(e){}
if(!db)location.replace("login.html");else db.auth.getSession().then(({data})=>{if(!data.session)location.replace("login.html")});
