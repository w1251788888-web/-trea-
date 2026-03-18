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

  if (!baseUrl) {
    res.status(400).json({ error: { message: "base_url 不能为空" } });
    return;
  }
  if (!apiKey) {
    res.status(400).json({ error: { message: "api_key 不能为空" } });
    return;
  }

  const tryFetch = async (path) => {
    const url = baseUrl.replace(/\/+$/, "") + path;
    const upstream = await fetch(url, {
      method: "GET",
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const text = await upstream.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: { message: text } };
    }
    return { status: upstream.status, data };
  };

  let r = await tryFetch("/v1beta/models");
  if (r.status >= 400) {
    r = await tryFetch("/v1/models");
  }

  if (r.status >= 400) {
    res.status(r.status).json(r.data);
    return;
  }

  const data = r.data;
  const arr = Array.isArray(data?.data) ? data.data : Array.isArray(data?.models) ? data.models : [];
  const models = arr
    .map((m) => {
      if (typeof m === "string") return { id: m };
      const id = m?.id || m?.name || m?.model || "";
      return { id: String(id) };
    })
    .filter((m) => m.id);

  models.sort((a, b) => a.id.localeCompare(b.id));

  res.status(200).json({ models });
};
