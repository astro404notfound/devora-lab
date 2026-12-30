// Keep links in code previews from opening Devora Lab
(() => {
  const d = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "srcdoc");
  const base = '<base href="about:srcdoc">';
  Object.defineProperty(HTMLIFrameElement.prototype, "srcdoc", {
    configurable: true,
    get: d.get,
    set(value) {
      const html = String(value), doctype = html.match(/^\s*<!doctype[^>]*>/i)?.[0] || "";
      d.set.call(this, doctype + base + html.slice(doctype.length));
    }
  });
})();
