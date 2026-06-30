// Vercel Serverless Function: POST /api/chat
// Stream SSE từ Gemini (hoặc chế độ demo) về client.
import { streamChat } from "../lib/chat.js";

export const config = { maxDuration: 30 };

async function getMessages(req) {
  // Vercel thường tự parse JSON vào req.body; có fallback đọc raw cho chắc.
  if (req.body && typeof req.body === "object") return req.body.messages;
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body).messages;
    } catch {
      return undefined;
    }
  }
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8")).messages;
  } catch {
    return undefined;
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const messages = await getMessages(req);
  if (!messages) {
    res.status(400).json({ error: "Thiếu 'messages' hợp lệ" });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");

  const send = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`);
  await streamChat(messages, send);
  res.end();
}
