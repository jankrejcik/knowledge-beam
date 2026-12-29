const maxBytes = 8192;
const fields = { topic: 40, prompt: 1000, answer: 1500, note: 500 };

function reply(body, status = 200, headers = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

async function saveFeedback(request, db) {
  if (request.method !== "POST") return reply({ ok: false }, 405, { Allow: "POST" });
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return reply({ ok: false }, 403);
  if (request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply({ ok: false }, 415);
  }
  if (Number(request.headers.get("Content-Length")) > maxBytes) return reply({ ok: false }, 413);
  if (!request.body) return reply({ ok: false }, 400);

  const reader = request.body.getReader();
  const bytes = new Uint8Array(maxBytes);
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.length > maxBytes) {
        await reader.cancel();
        return reply({ ok: false }, 413);
      }
      bytes.set(value, length);
      length += value.length;
    }
  } finally {
    reader.releaseLock();
  }

  let data;
  try {
    data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, length)));
  } catch {
    return reply({ ok: false }, 400);
  }
  if (!Number.isSafeInteger(data?.cardId) || data.cardId < 0) return reply({ ok: false }, 400);
  const values = [];
  for (const [field, limit] of Object.entries(fields)) {
    const raw = field === "note" ? (data[field] ?? "") : data[field];
    if (typeof raw !== "string") return reply({ ok: false }, 400);
    const value = raw.trim();
    if ((field !== "note" && !value) || [...value].length > limit) return reply({ ok: false }, 400);
    values.push(value);
  }

  await db.prepare(`INSERT INTO feedback (card_id, topic, prompt, answer, note)
    VALUES (?, ?, ?, ?, ?) ON CONFLICT (card_id, topic, prompt, answer, note) DO NOTHING`)
    .bind(data.cardId, ...values).run();
  return reply({ ok: true }, 202);
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== "/api/feedback") return env.ASSETS.fetch(request);
    try {
      return await saveFeedback(request, env.FEEDBACK_DB);
    } catch (error) {
      console.error("Could not save feedback", error?.name);
      return reply({ ok: false }, 503);
    }
  },
};
