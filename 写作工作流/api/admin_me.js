const crypto = require("crypto");

function b64urlToString(s) {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const b64 = (s + pad).replaceAll("-", "+").replaceAll("_", "/");
  return Buffer.from(b64, "base64").toString("utf-8");
}

function verify(token, secret) {
  const parts = String(token || "").split(".");
  if (parts.length !== 2) return null;
  const body = parts[0];
  const sig = parts[1];
  const expected = crypto.createHmac("sha256", secret).update(body).digest("base64").replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
  if (sig !== expected) return null;
  let payload;
  try {
    payload = JSON.parse(b64urlToString(body));
  } catch {
    return null;
  }
  if (!payload || payload.admin !== true) return null;
  if (typeof payload.exp === "number" && Date.now() > payload.exp) return null;
  return payload;
}

function parseCookies(header) {
  const out = {};
  const raw = String(header || "");
  raw.split(";").forEach((kv) => {
    const i = kv.indexOf("=");
    if (i < 0) return;
    const k = kv.slice(0, i).trim();
    const v = kv.slice(i + 1).trim();
    if (!k) return;
    out[k] = v;
  });
  return out;
}

module.exports = async function handler(req, res) {
  const cookieSecret = String(process.env.COOKIE_SECRET || "").trim();
  if (!cookieSecret) {
    res.status(200).json({ admin: false });
    return;
  }
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies.writerflow_admin;
  const payload = verify(token, cookieSecret);
  res.status(200).json({ admin: !!payload });
};
