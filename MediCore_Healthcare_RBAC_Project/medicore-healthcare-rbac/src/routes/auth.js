const express = require("express");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const { users } = require("../data/store");
const { SECRET, authenticate } = require("../middleware/auth");
const router = express.Router();
const loginSchema = z.object({ email: z.string().email().max(120), password: z.string().min(8).max(100) });
router.post("/login", (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Enter a valid email and password." });
  const user = users.find(u => u.email.toLowerCase() === parsed.data.email.toLowerCase() && u.password === parsed.data.password);
  if (!user) return res.status(401).json({ error: "Email or password is incorrect." });
  const token = jwt.sign({ sub: user.id, name: user.name, role: user.role, patientId: user.patientId }, SECRET, { expiresIn: "2h" });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});
router.get("/me", authenticate, (req, res) => {
  res.json({ id: req.user.sub, name: req.user.name, role: req.user.role });
});
module.exports = router;
