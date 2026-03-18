const crypto = require("crypto");

function b64url(buf) {
  return Buffer.from(buf).toString("base64").replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function sign(payload, secret) {
  const body = b64url(JSON.stringify(payload));
  const sig = b64url(crypto.createHmac("sha256", secret).update(body).digest());
  return body + "." + sig;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: { message: "Method not allowed" } });
    return;
  }

  const adminPassword = String(process.env.ADMIN_PASSWORD || "").trim();
  const cookieSecret = String(process.env.COOKIE_SECRET || "").trim();
  if (!adminPassword || !cookieSecret) {
    res.status(400).json({ error: { message: "未配置 ADMIN_PASSWORD 或 COOKIE_SECRET" } });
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

  const password = String(body.password || "");
  if (password !== adminPassword) {
    res.status(401).json({ error: { message: "密码错误" } });
    return;
  }

  const token = sign({ admin: true, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 }, cookieSecret);
  res.setHeader(
    "Set-Cookie",
    `writerflow_admin=${token}; Path=/; HttpOnly; SameSite=Lax; Secure`
  );
  res.status(200).json({ ok: true });
};
