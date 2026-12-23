const http = require("http");
const fs = require("fs");
const path = require("path");
const { analyze, brandReply, nudge, chat } = require("./analyze");

const emails = require("./data/emails.json");
const routes = ["/api/analyze", "/api/brand-reply", "/api/nudge", "/api/chat"];
const cleanThread = (t) => (Array.isArray(t) ? t : []).slice(-12).map((m) => ({ who: m.who === "us" ? "us" : "them", text: String(m.text).slice(0, 4000) }));
const page = path.join(__dirname, "public", "index.html");
const send = (res, code, body, type = "application/json") => {
  res.writeHead(code, { "content-type": type });
  res.end(type === "application/json" ? JSON.stringify(body) : body);
};

http.createServer(async (req, res) => {
  try {
    if (req.method === "GET" && req.url === "/") return send(res, 200, fs.readFileSync(page), "text/html; charset=utf-8");
    if (req.method === "GET" && req.url === "/api/emails") return send(res, 200, emails.map(({ expected, ...e }) => e));
    if (req.method === "POST" && routes.includes(req.url)) {
      if (!(req.headers["content-type"] || "").startsWith("application/json")) return send(res, 415, { error: "Send JSON" });
      let raw = "";
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > (req.url === "/api/chat" ? 150000 : 60000)) return send(res, 413, { error: "That's too long for me" });
      }
      const input = JSON.parse(raw);
      if (req.url === "/api/chat") return send(res, 200, await chat(input));
      const { id, pasted } = input, thread = cleanThread(input.thread);
      if (pasted && String(pasted).length > 8000) return send(res, 413, { error: "That's too long for me" });
      const email = pasted
        ? { fromName: "Pasted", fromEmail: "unknown", subject: "Pasted email", body: String(pasted) }
        : emails.find((e) => e.id === id);
      if (!email) return send(res, 404, { error: "No such email" });
      if (req.url === "/api/brand-reply") return send(res, 200, await brandReply(email, thread));
      if (req.url === "/api/nudge") return send(res, 200, await nudge(email, thread));
      return send(res, 200, await analyze(email, thread));
    }
    send(res, 404, { error: "Not found" });
  } catch (err) {
    send(res, 500, { error: err.message });
  }
}).listen(process.env.PORT || 3000, "127.0.0.1", () => console.log(`Desky is awake: http://localhost:${process.env.PORT || 3000}`));
