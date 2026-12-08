const jwt = require("jsonwebtoken");
const SECRET = process.env.JWT_SECRET || "local-demo-secret-change-before-deployment";
function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Authentication required." });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    return res.status(401).json({ error: "Session is invalid or expired. Please sign in again." });
  }
}
function allowRoles(...roles) {
  return (req, res, next) => roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ error: "You do not have permission to perform this action." });
}
module.exports = { authenticate, allowRoles, SECRET };
