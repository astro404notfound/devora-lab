const T=[
["fa-solid fa-globe","What is HTML","HTML describes the structure of a web page using tags.","<p>Hello, web!</p>"],
["fa-solid fa-cubes","Structure","A page has a doctype, html, head and body.","<!doctype html>\n<html>\n<head><title>Me</title></head>\n<body>Hi</body>\n</html>"],
["fa-solid fa-heading","Headings","h1 to h6 are headings. h1 is the main one.","<h1>Big</h1>\n<h2>Smaller</h2>"],
["fa-solid fa-paragraph","Paragraphs","p holds a paragraph. br breaks a line.","<p>First line<br>Second line</p>"],
["fa-solid fa-bold","Formatting","strong marks importance, em adds emphasis.","<p><strong>Important</strong> and <em>emphasis</em></p>"],
["fa-solid fa-link","Links","a creates a link. href is the destination.","<a href=\"https://example.com\">Visit</a>"],
["fa-solid fa-image","Images","img shows a picture. alt describes it.","<img src=\"cat.jpg\" alt=\"A sleeping cat\">"],
["fa-solid fa-list-ul","Lists","ul is bulleted, ol is numbered, li is an item.","<ul>\n <li>Tea</li>\n <li>Bread</li>\n</ul>"],
["fa-solid fa-table","Tables","table holds rows (tr) of cells (th, td).","<table border=\"1\">\n<tr><th>Name</th></tr>\n<tr><td>Thabo</td></tr>\n</table>"],
["fa-brands fa-wpforms","Forms","form collects what a visitor enters.","<form>\n <label>Name <input></label>\n <button>Send</button>\n</form>"],
["fa-solid fa-keyboard","Inputs","The type attribute changes what an input accepts.","<input type=\"date\">\n<input type=\"color\">\n<input type=\"checkbox\">"],
["fa-solid fa-toggle-on","Buttons","button is something a visitor can press.","<button>Press me</button>"],
["fa-solid fa-tags","Attributes","Attributes give a tag extra information.","<p title=\"A tip\">Hold or hover me</p>"],
["fa-solid fa-object-group","Div & Span","div groups blocks. span groups inline text.","<div>A <span style=\"color:red\">red</span> word</div>"],
["fa-solid fa-sitemap","Semantic","header, main and footer say what each part means.","<header>Top</header>\n<main>Content</main>\n<footer>End</footer>"],
["fa-solid fa-film","Media","audio and video play files. controls adds buttons.","<audio controls src=\"song.mp3\"></audio>"],
["fa-solid fa-window-restore","Iframes","iframe shows a page inside a page.","<iframe srcdoc=\"<p>Inside</p>\"></iframe>"],
["fa-solid fa-brain","Head & Meta","head holds page info. The viewport meta helps phones.","<meta name=\"viewport\" content=\"width=device-width\">\n<p>Phone friendly</p>"],
["fa-solid fa-universal-access","Accessibility","Labels and alt text help everyone use a page.","<label for=\"e\">Email</label>\n<input id=\"e\" type=\"email\">"],
["fa-solid fa-rocket","Project","Build a profile page with a heading, text and a list.","<h1>My name</h1>\n<p>About me</p>\n<ul><li>My hobby</li></ul>"]];
const $=id=>document.getElementById(id);
let cur=0;
const get=()=>{try{return JSON.parse(localStorage.getItem("devora_progress"))||{}}catch(e){return{}}};
function grid(){const d=(get().done||{}).html||[];$("grid").innerHTML=T.map((t,i)=>`<button data-i="${i}" class="${d.includes(i+1)?"ok":""}" style="animation-delay:${i*40}ms"><i class="${t[0]}" style="animation-delay:${i*150}ms" aria-hidden="true"></i>${t[1]}</button>`).join("");$("bar").value=d.length;$("count").textContent=d.length+" of 20 topics done"}
const run=()=>$("out").srcdoc=$("code").value;
function openTopic(i){cur=i;const t=T[i];$("name").innerHTML=`<i class="${t[0]}"></i> HTML: ${t[1]}`;$("about").textContent=t[2];$("code").value=t[3];run();
$("tweak").textContent="✨ Tweak more on "+t[1];$("ask").href="tutor.html?q="+encodeURIComponent("I have a question about HTML "+t[1]);
$("done").textContent="✓ Mark as done";$("more").hidden=true;$("list").hidden=true;$("lesson").hidden=false;scrollTo(0,0)}
$("grid").onclick=e=>{const b=e.target.closest("button");if(b)openTopic(+b.dataset.i)};
$("back").onclick=()=>{$("lesson").hidden=true;$("list").hidden=false;grid()};
$("run").onclick=run;
$("done").onclick=()=>{const p=get();p.done=p.done||{};p.done.html=[...new Set([...(p.done.html||[]),cur+1])];p.days=[...new Set([...(p.days||[]),new Date().toDateString()])];try{localStorage.setItem("devora_progress",JSON.stringify(p));$("done").textContent="✓ Done"}catch(e){}};
const storage={getItem:k=>sessionStorage.getItem(k)||localStorage.getItem(k),setItem:(k,v)=>(localStorage.getItem("remember")==="no"?sessionStorage:localStorage).setItem(k,v),removeItem:k=>{localStorage.removeItem(k);sessionStorage.removeItem(k)}};
let db=null;
try{db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storage}})}catch(e){}
// Saved answers are reused, so a topic only costs one credit
const saved=i=>{try{return localStorage.getItem("devora_more_html_"+i)}catch(e){return null}};
$("tweak").onclick=async()=>{
  const i=cur,say=t=>{if(i===cur){$("more").hidden=false;$("more").textContent=t}};
  if(saved(i))return say(saved(i));
  $("tweak").disabled=true;say("Writing…");
  try{
    const session=db&&(await db.auth.getSession()).data.session;
    if(!session){say("Sign in to use the AI. The lessons work without it.")}
    else{
      const res=await fetch("/api/tutor",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+session.access_token},
        body:JSON.stringify({messages:[{mine:true,text:"Teach me more about HTML "+T[i][1]+" with one example and a small practice task."}]})});
      if(res.status===429)say("Daily limit reached. It resets at 6am.");
      else if(!res.ok)throw new Error();
      else{const{reply}=await res.json();say(reply);try{localStorage.setItem("devora_more_html_"+i,reply)}catch(e){}}
    }
  }catch(e){say("The AI isn’t available yet.")}
  $("tweak").disabled=false;
};
grid();
if(!db)location.replace("login.html");else db.auth.getSession().then(({data})=>{if(!data.session)location.replace("login.html")});
