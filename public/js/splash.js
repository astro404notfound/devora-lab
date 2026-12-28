(() => {
  if (sessionStorage.getItem("devora_splash")) return;
  sessionStorage.setItem("devora_splash", "1");
  const s = document.createElement("div");
  s.id = "splash";
  s.innerHTML = `<style>
  #splash{position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#030109;color:#fff;font-family:system-ui,sans-serif;transition:opacity .5s}
  #splash img{width:min(60vw,240px);animation:sp-pop .8s ease both}
  #splash h1{margin:6px 0 10px;font-size:2.6rem;animation:sp-up .6s .4s ease both}
  #splash h1 span{background:linear-gradient(90deg,#5b21ff,#8b5cf6,#c6f94f);-webkit-background-clip:text;background-clip:text;color:transparent}
  #splash p{margin:0;letter-spacing:.25em;animation:sp-up .6s .7s ease both}
  #splash p b{color:#c6f94f;font-weight:400}
  #splash small{position:absolute;bottom:calc(34px + env(safe-area-inset-bottom));color:#a9a9bd;letter-spacing:.15em;animation:sp-up .6s 1s ease both}
  @keyframes sp-pop{from{opacity:0;transform:scale(.6)}}
  @keyframes sp-up{from{opacity:0;transform:translateY(16px)}}
  </style>
  <img src="/icons/icon-512.png" alt="">
  <h1>Devora <span>Lab</span></h1>
  <p>Learn. Build. <b>Ship.</b></p>
  <small>from Astro Tech &amp; Design</small>`;
  document.documentElement.append(s);
  setTimeout(() => { s.style.opacity = 0; setTimeout(() => s.remove(), 500); }, 2200);
})();
