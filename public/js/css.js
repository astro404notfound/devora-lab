const T=[
[
"fa-solid fa-palette",
"What is CSS",
"CSS controls how CSS looks.",
"<style>\nh1{color:purple}\n<\/style>\n<h1>Hello<\/h1>"
],
[
"fa-solid fa-crosshairs",
"Selectors",
"Target elements by tag, .class or #id.",
"<style>\n.a{color:red}\n#b{color:blue}\n<\/style>\n<p class=\"a\">Class<\/p><p id=\"b\">ID<\/p>"
],
[
"fa-solid fa-droplet",
"Colors",
"Use names, hex codes or rgb().",
"<style>\np{color:#e11d48}\n<\/style>\n<p>Coloured text<\/p>"
],
[
"fa-solid fa-fill-drip",
"Backgrounds",
"Fill behind an element with colour or gradient.",
"<style>\ndiv{background:linear-gradient(#8b5cf6,#c6f94f);padding:30px}\n<\/style>\n<div>Gradient<\/div>"
],
[
"fa-solid fa-font",
"Fonts",
"font-family and font-size style text.",
"<style>\np{font-family:serif;font-size:28px}\n<\/style>\n<p>Big serif text<\/p>"
],
[
"fa-solid fa-align-center",
"Text",
"Align, space and decorate text.",
"<style>\np{text-align:center;letter-spacing:4px}\n<\/style>\n<p>Centred<\/p>"
],
[
"fa-solid fa-box",
"Box Model",
"Content, padding, border and margin make a box.",
"<style>\ndiv{padding:20px;border:4px solid;margin:20px}\n<\/style>\n<div>Box<\/div>"
],
[
"fa-solid fa-border-all",
"Borders",
"Set width, style, colour and rounded corners.",
"<style>\ndiv{border:3px dashed teal;border-radius:16px;padding:16px}\n<\/style>\n<div>Rounded<\/div>"
],
[
"fa-solid fa-arrows-left-right",
"Spacing",
"margin is outside, padding is inside.",
"<style>\np{background:#ddd;margin:30px;padding:20px}\n<\/style>\n<p>Space<\/p>"
],
[
"fa-solid fa-ruler",
"Units",
"px is fixed; %, rem and vw are relative.",
"<style>\ndiv{width:50%;font-size:2rem;background:gold}\n<\/style>\n<div>Half<\/div>"
],
[
"fa-solid fa-eye",
"Display",
"block, inline and none change how things show.",
"<style>\nspan{display:block;background:#bae6fd;margin:4px}\n<\/style>\n<span>One<\/span><span>Two<\/span>"
],
[
"fa-solid fa-thumbtack",
"Position",
"relative and absolute move elements.",
"<style>\ndiv{position:relative;left:40px;top:20px}\n<\/style>\n<div>Moved<\/div>"
],
[
"fa-solid fa-grip-lines",
"Flexbox",
"Arrange items in a row or column.",
"<style>\ndiv{display:flex;justify-content:space-between}\n<\/style>\n<div><b>A<\/b><b>B<\/b><b>C<\/b><\/div>"
],
[
"fa-solid fa-table-cells",
"Grid",
"Lay items out in rows and columns.",
"<style>\ndiv{display:grid;grid-template-columns:1fr 1fr;gap:8px}\nb{background:#ddd;padding:10px}\n<\/style>\n<div><b>1<\/b><b>2<\/b><b>3<\/b><b>4<\/b><\/div>"
],
[
"fa-solid fa-mobile-screen",
"Responsive",
"Media queries adapt to screen size.",
"<style>\np{color:green}\n@media(max-width:600px){p{color:red}}\n<\/style>\n<p>Red on small screens<\/p>"
],
[
"fa-solid fa-hand-pointer",
"Hover & Focus",
"Pseudo-classes style a state.",
"<style>\nbutton:hover,button:focus{background:orange}\n<\/style>\n<button>Touch me<\/button>"
],
[
"fa-solid fa-wand-magic",
"Transitions",
"Change styles smoothly.",
"<style>\ndiv{width:80px;height:80px;background:blue;transition:.5s}\ndiv:hover{width:200px}\n<\/style>\n<div><\/div>"
],
[
"fa-solid fa-film",
"Animations",
"@keyframes moves things over time.",
"<style>\ndiv{width:60px;height:60px;background:red;animation:go 2s infinite alternate}\n@keyframes go{to{margin-left:200px}}\n<\/style>\n<div><\/div>"
],
[
"fa-solid fa-code",
"Variables",
"Reuse values with custom properties.",
"<style>\n:root{--main:#8b5cf6}\nh1{color:var(--main)}\n<\/style>\n<h1>Themed<\/h1>"
],
[
"fa-solid fa-rocket",
"Project",
"Style a profile card.",
"<style>\n.card{padding:20px;border-radius:16px;box-shadow:0 4px 16px #0004;text-align:center}\n<\/style>\n<div class=\"card\"><h2>My name<\/h2><p>About me<\/p><\/div>"
]
];
const $=id=>document.getElementById(id);
let cur=0;
const get=()=>{try{return JSON.parse(localStorage.getItem("devora_progress"))||{}}catch(e){return{}}};
function grid(){const d=(get().done||{}).css||[];$("grid").innerHTML=T.map((t,i)=>`<button data-i="${i}" class="${d.includes(i+1)?"ok":""}" style="animation-delay:${i*40}ms"><i class="${t[0]}" style="animation-delay:${i*150}ms" aria-hidden="true"></i>${t[1]}</button>`).join("");$("bar").value=d.length;$("count").textContent=d.length+" of 20 topics done"}
const run=()=>$("out").srcdoc=$("code").value;
function openTopic(i){cur=i;const t=T[i];$("name").innerHTML=`<i class="${t[0]}"></i> CSS: ${t[1]}`;$("about").textContent=t[2];$("code").value=t[3];run();
$("tweak").textContent="✨ Tweak more on "+t[1];$("ask").href="tutor.html?q="+encodeURIComponent("I have a question about CSS "+t[1]);
$("done").textContent="✓ Mark as done";$("more").hidden=true;$("list").hidden=true;$("lesson").hidden=false;scrollTo(0,0)}
$("grid").onclick=e=>{const b=e.target.closest("button");if(b)openTopic(+b.dataset.i)};
$("back").onclick=()=>{$("lesson").hidden=true;$("list").hidden=false;grid()};
$("run").onclick=run;
$("done").onclick=()=>{const p=get();p.done=p.done||{};p.done.css=[...new Set([...(p.done.css||[]),cur+1])];p.days=[...new Set([...(p.days||[]),new Date().toDateString()])];try{localStorage.setItem("devora_progress",JSON.stringify(p));$("done").textContent="✓ Done"}catch(e){}};
const storage={getItem:k=>sessionStorage.getItem(k)||localStorage.getItem(k),setItem:(k,v)=>(localStorage.getItem("remember")==="no"?sessionStorage:localStorage).setItem(k,v),removeItem:k=>{localStorage.removeItem(k);sessionStorage.removeItem(k)}};
let db=null;
try{db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storage}})}catch(e){}
// Saved answers are reused, so a topic only costs one credit
const saved=i=>{try{return localStorage.getItem("devora_more_css_"+i)}catch(e){return null}};
$("tweak").onclick=async()=>{
  const i=cur,say=t=>{if(i===cur){$("more").hidden=false;$("more").textContent=t}};
  if(saved(i))return say(saved(i));
  $("tweak").disabled=true;say("Writing…");
  try{
    const session=db&&(await db.auth.getSession()).data.session;
    if(!session){say("Sign in to use the AI. The lessons work without it.")}
    else{
      const res=await fetch("/api/tutor",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+session.access_token},
        body:JSON.stringify({messages:[{mine:true,text:"Teach me more about CSS "+T[i][1]+" with one example and a small practice task."}]})});
      if(res.status===429)say("Daily limit reached. It resets at 6am.");
      else if(!res.ok)throw new Error();
      else{const{reply}=await res.json();say(reply);try{localStorage.setItem("devora_more_css_"+i,reply)}catch(e){}}
    }
  }catch(e){say("The AI isn’t available yet.")}
  $("tweak").disabled=false;
};
grid();
if(!db)location.replace("login.html");else db.auth.getSession().then(({data})=>{if(!data.session)location.replace("login.html")});
