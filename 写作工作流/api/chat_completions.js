module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: { message: "Method not allowed" } });
    return;
  }

  let body = req.body;
  if (!body || typeof body !== "object") {
    try {
      body = JSON.parse(req.body || "{}");
    } catch {
      res.status(400).json({ error: { message: "Invalid JSON" } });
      return;
    }
  }

  const baseUrl = String(body.base_url || process.env.WRITERFLOW_BASE_URL || "").trim();
  const apiKey = String(body.api_key || process.env.WRITERFLOW_API_KEY || "").trim();
  const model = String(body.model || process.env.WRITERFLOW_MODEL || "").trim();
  const temperature = typeof body.temperature === "number" ? body.temperature : 0.7;
  const messages = body.messages;

  if (!baseUrl) {
    res.status(400).json({ error: { message: "base_url 不能为空" } });
    return;
  }
  if (!apiKey) {
    res.status(400).json({ error: { message: "api_key 不能为空" } });
    return;
  }
  if (!model) {
    res.status(400).json({ error: { message: "model 不能为空" } });
    return;
  }
  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: { message: "messages 不能为空" } });
    return;
  }

  const url = baseUrl.replace(/\/+$/, "") + "/v1/chat/completions";
  try {
    const upstream = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ model, messages, temperature }),
    });

    const text = await upstream.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: { message: text } };
    }

    res.status(upstream.status).json(data);
  } catch (e) {
    res.status(502).json({ error: { message: String(e && e.message ? e.message : e) } });
  }
};
