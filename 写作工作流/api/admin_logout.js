module.exports = async function handler(req, res) {
  res.setHeader(
    "Set-Cookie",
    "writerflow_admin=; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=0"
  );
  res.status(200).json({ ok: true });
};
