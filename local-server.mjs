// Local testing only. Run from the devora-lab folder: node local-server.mjs
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const env = {};
try {
  for (const line of fs.readFileSync(".dev.vars", "utf8").split("\n")) {
    const m = line.match(/^\s*(\w+)\s*=\s*"?(.*?)"?\s*$/);
    if (m) env[m[1]] = m[2];
  }
} catch (e) { console.log("No .dev.vars file yet: the AI won't answer."); }

const root = path.resolve("public");
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript" };

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/api/tutor" && req.method === "POST") {
      const chunks = [];
      let size = 0;
      for await (const c of req) { size += c.length; if (size > 100000) throw new Error("Too big"); chunks.push(c); }
      const code = fs.readFileSync("functions/api/tutor.js", "utf8");
      const { onRequestPost } = await import("data:text/javascript," + encodeURIComponent(code));
      const reply = await onRequestPost({ env, request: new Request(url, { method: "POST", headers: req.headers.authorization ? { Authorization: req.headers.authorization } : {}, body: Buffer.concat(chunks) }) });
      res.writeHead(reply.status, { "Content-Type": "application/json" });
      return res.end(await reply.text());
    }
    let file = path.join(root, decodeURIComponent(url.pathname));
    if (url.pathname === "/") { res.writeHead(302, { Location: "/html/login.html" }); return res.end(); }
    if (!file.startsWith(root + path.sep)) throw new Error("Blocked");
    const body = fs.readFileSync(file);
    res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch (e) {
    console.log(req.url, e.message);
    res.writeHead(404);
    res.end("Not found");
  }
}).listen(8000, "127.0.0.1", () => console.log("Devora Lab: http://localhost:8000"));
