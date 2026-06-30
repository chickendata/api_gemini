// Logic AI dùng chung cho cả server local (server.js) lẫn Vercel function (api/chat.js).
// Đọc biến môi trường lúc gọi để tương thích cả local và Vercel.

const geminiKey = () => process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const geminiModel = () => process.env.GEMINI_MODEL || "gemini-2.5-flash";
const searchEnabled = () => process.env.ENABLE_SEARCH === "1";

const SYSTEM_PROMPT = `Bạn là một trợ lý AI hữu ích, trả lời bằng tiếng Việt (trừ khi người dùng dùng ngôn ngữ khác).
Bạn có thể trò chuyện, và phân tích/tóm tắt/trích xuất thông tin từ tài liệu mà người dùng đính kèm.
Trả lời trực tiếp, súc tích. Nếu dùng kết quả tìm kiếm web thì nêu nguồn.`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function hasKey() {
  return !!geminiKey();
}

export function modeLabel() {
  return geminiKey() ? `Gemini (${geminiModel()})` : "DEMO (mô phỏng)";
}

// Chuyển lịch sử (định dạng chung của frontend) sang định dạng "contents" của Gemini.
function toGeminiContents(messages) {
  return messages.map((m) => {
    const role = m.role === "assistant" ? "model" : "user";
    let parts;
    if (typeof m.content === "string") {
      parts = [{ text: m.content }];
    } else {
      parts = m.content.map((b) => {
        if (b.type === "text") return { text: b.text };
        if (b.type === "document" && b.source?.type === "base64")
          return { inline_data: { mime_type: b.source.media_type, data: b.source.data } };
        return { text: "" };
      });
    }
    return { role, parts };
  });
}

// Chế độ demo: mô phỏng câu trả lời stream khi chưa có API key.
async function demo(messages, send) {
  const last = messages[messages.length - 1]?.content;
  let hasFile = false;
  let userText = "";
  if (typeof last === "string") {
    userText = last;
  } else if (Array.isArray(last)) {
    for (const b of last) {
      if (b.type === "document" || (b.type === "text" && b.text?.startsWith("Tài liệu đính kèm")))
        hasFile = true;
      else if (b.type === "text") userText = b.text;
    }
  }

  const reply =
    `🟡 [CHẾ ĐỘ DEMO — chưa cấu hình GEMINI_API_KEY]\n\n` +
    `Đây là phản hồi mô phỏng để bạn thấy giao diện hoạt động (stream từng chữ). ` +
    `Khi đặt API key miễn phí của Gemini, chỗ này sẽ là câu trả lời AI thật.\n\n` +
    (userText ? `Bạn vừa hỏi: "${userText}"\n` : "") +
    (hasFile ? `Tôi thấy bạn có đính kèm tài liệu — bản thật sẽ đọc và phân tích nội dung file.\n` : "") +
    `\nLấy key miễn phí: https://aistudio.google.com/apikey`;

  for (const word of reply.split(/(\s+)/)) {
    send({ type: "text", text: word });
    await sleep(18);
  }
  send({ type: "done" });
}

// Gọi Gemini (AI thật, miễn phí) và stream kết quả qua callback send().
async function gemini(messages, send) {
  const body = {
    system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: toGeminiContents(messages),
  };
  if (searchEnabled()) body.tools = [{ google_search: {} }];

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/` +
    `${geminiModel()}:streamGenerateContent?alt=sse&key=${geminiKey()}`;

  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!resp.ok || !resp.body) {
    const detail = await resp.text().catch(() => "");
    send({ type: "error", error: `Gemini lỗi (${resp.status}): ${detail.slice(0, 300)}` });
    return;
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let searched = false;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const json = line.slice(5).trim();
      if (!json || json === "[DONE]") continue;
      let chunk;
      try {
        chunk = JSON.parse(json);
      } catch {
        continue;
      }
      const cand = chunk.candidates?.[0];
      if (!searched && cand?.groundingMetadata) {
        searched = true;
        send({ type: "search_start" });
      }
      for (const part of cand?.content?.parts || []) {
        if (part.text) send({ type: "text", text: part.text });
      }
    }
  }
  send({ type: "done" });
}

// Điểm vào duy nhất. `send` là hàm (event) => void; người gọi tự đóng response.
export async function streamChat(messages, send) {
  const msgs = Array.isArray(messages) ? messages : [];
  try {
    if (!geminiKey()) await demo(msgs, send);
    else await gemini(msgs, send);
  } catch (err) {
    send({ type: "error", error: err instanceof Error ? err.message : String(err) });
  }
}
