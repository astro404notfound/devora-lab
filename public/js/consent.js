(() => {
  const go = document.getElementById("go"), again = document.getElementById("againBox");
  if (!go || !again) return;
  const links = 'the <a href="privacy.html">Privacy Policy</a>';

  const box = document.createElement("label");
  box.style.cssText = "display:flex;gap:10px;margin-top:14px;font-size:.9rem";
  box.innerHTML = `<input type="checkbox" id="agree"><span>I am 18 or older and I agree to the Terms of use and ${links}.</span>`;
  go.before(box);

  const note = document.createElement("p");
  note.style.cssText = "font-size:.8rem;color:#a9a9bd;text-align:center";
  note.innerHTML = `By continuing with Google or GitHub, you confirm you are 18 or older and accept ${links}.`;
  document.getElementById("extra").prepend(note);

  const sync = () => {
    box.style.display = again.hidden ? "none" : "flex";
    document.getElementById("agree").required = !again.hidden;
  };
  new MutationObserver(sync).observe(again, { attributes: true, attributeFilter: ["hidden"] });
  sync();
})();
