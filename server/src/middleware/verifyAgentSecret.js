export function verifyAgentSecret(req, res, next) {
  const expected = process.env.AGENT_SHARED_SECRET;
  if (!expected) {
    return next();
  }

  const provided = req.headers["x-agent-secret"];
  if (!provided || provided !== expected) {
    return res.status(401).json({ error: "Unauthorized: invalid X-Agent-Secret" });
  }

  return next();
}