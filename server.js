// Server chạy LOCAL (dev). Khi deploy Vercel sẽ dùng api/chat.js thay cho file này.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { streamChat, hasKey, modeLabel } from "./lib/chat.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

if (!hasKey()) {
  console.warn(
    "\n🟡 Chưa có GEMINI_API_KEY → chạy CHẾ ĐỘ DEMO (trả lời mô phỏng, không tốn tiền)." +
      "\n   Lấy key MIỄN PHÍ tại https://aistudio.google.com/apikey rồi:" +
      "\n   GEMINI_API_KEY=... npm start\n",
  );
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function handleChat(req, res) {
  let messages;
  try {
    ({ messages } = JSON.parse(await readBody(req)));
  } catch {
    res.writeHead(400, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ error: "Body JSON không hợp lệ" }));
  }

  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
  });
  const send = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`);
  await streamChat(messages, send);
  res.end();
}

const server = createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/api/chat") {
    return handleChat(req, res);
  }
  if (req.method === "GET" && (req.url === "/" || req.url === "/index.html")) {
    try {
      const html = await readFile(join(__dirname, "index.html"));
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(html);
    } catch {
      res.writeHead(500);
      return res.end("Không đọc được index.html");
    }
  }
  res.writeHead(404);
  res.end("Not found");
});

server.listen(PORT, () => {
  console.log(`\n✅ Chế độ: ${modeLabel()}\n   Mở trình duyệt: http://localhost:${PORT}\n`);
});
