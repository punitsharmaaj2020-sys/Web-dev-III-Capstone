const crypto = require("crypto");

const fallbackSecret = crypto.randomBytes(32).toString("hex");

function getSecret() {
  return process.env.SESSION_SECRET || fallbackSecret;
}

function signToken(username) {
  const payload = {
    username,
    role: "admin",
    exp: Date.now() + 12 * 60 * 60 * 1000
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("hex");

  return `${encoded}.${signature}`;
}

function verifyToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) {
    return null;
  }

  const [encoded, providedSig] = token.split(".");
  if (!encoded || !providedSig) {
    return null;
  }

  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("hex");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!payload.exp || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function requireAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const session = verifyToken(token);

  if (!session) {
    return res.status(401).json({ message: "Admin authentication required." });
  }

  req.admin = session;
  next();
}

module.exports = {
  signToken,
  verifyToken,
  requireAdmin
};
