// Formats AI answers: headings, bold, lists and highlighted code
(() => {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  function inline(node, text) {
    text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/).forEach(t => {
      if (/^`.+`$/.test(t)) node.append(el("code", "", t.slice(1, -1)));
      else if (/^\*\*.+\*\*$/.test(t)) node.append(el("strong", "", t.slice(2, -2)));
      else node.append(t);
    });
    return node;
  }
  function render(target, text) {
    const root = el("div", "md");
    text.split("```").forEach((part, i) => {
      if (i % 2) {
        const m = part.match(/^([\w+-]*)\n/), lang = m ? m[1] : "";
        const code = el("code", lang ? "language-" + lang : "", part.slice(m ? m[0].length : 0).trimEnd());
        const pre = el("pre");
        pre.append(code);
        root.append(pre);
        if (window.hljs) hljs.highlightElement(code);
        return;
      }
      let list = null;
      part.split("\n").forEach(line => {
        const head = line.match(/^#{1,4}\s+(.*)/), item = line.match(/^\s*(?:[-*]|(\d+)\.)\s+(.*)/);
        if (item) {
          const tag = item[1] ? "OL" : "UL";
          if (!list || list.tagName !== tag) { list = el(tag.toLowerCase()); if (item[1]) list.start = item[1]; root.append(list); }
          list.append(inline(el("li"), item[2]));
          return;
        }
        list = null;
        if (head) root.append(inline(el("h3"), head[1]));
        else if (line.trim()) root.append(inline(el("p"), line));
      });
    });
    target.textContent = "";
    target.style.whiteSpace = "normal";
    target.append(root);
  }
  const plain = e => e && !e.children.length && e.textContent.trim();
  function watch(target, run) {
    if (!target) return;
    new MutationObserver(run).observe(target, { childList: true, subtree: true });
    run();
  }
  function start() {
    ["more", "ai-help"].forEach(id => {
      const box = document.getElementById(id);
      watch(box, () => { if (plain(box)) render(box, box.textContent); });
    });
    const log = document.getElementById("log");
    watch(log, () => log.querySelectorAll(".bot-msg > div:not(.block):not(.md)").forEach(d => { if (plain(d)) render(d, d.textContent); }));
  }
  if (window.hljs) return start();
  const s = document.createElement("script");
  s.src = "https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js";
  s.onload = s.onerror = start;
  document.head.append(s);
})();
