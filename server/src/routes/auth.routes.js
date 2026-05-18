import { Router } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../models/User.js";
import { signToken } from "../utils/jwt.js";
import { sendResetEmail } from "../utils/email.js";
import { signupSchema, loginSchema, forgotSchema, resetSchema } from "../validators/auth.validators.js";

const router = Router();

function setAuthCookie(res, token) {
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false, // set true behind HTTPS
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

router.post("/signup", async (req, res, next) => {
  try {
    const data = signupSchema.parse(req.body);
    const exists = await User.findOne({ $or: [{ email: data.email.toLowerCase() }, { username: data.username.toLowerCase() }] });
    if (exists) return res.status(409).json({ message: "Email/Username already used" });

    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await User.create({
      name: data.name,
      username: data.username.toLowerCase(),
      email: data.email.toLowerCase(),
      passwordHash
    });

    const token = signToken({ id: user._id });
    setAuthCookie(res, token);

    res.json({ user: { id: user._id, name: user.name, username: user.username, email: user.email } });
  } catch (e) { next(e); }
});

router.post("/login", async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({
      $or: [{ email: data.emailOrUsername.toLowerCase() }, { username: data.emailOrUsername.toLowerCase() }]
    });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(data.password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = signToken({ id: user._id });
    setAuthCookie(res, token);

    res.json({ user: { id: user._id, name: user.name, username: user.username, email: user.email, avatarUrl: user.avatarUrl, bio: user.bio } });
  } catch (e) { next(e); }
});

router.post("/logout", async (req, res) => {
  res.clearCookie("token");
  res.json({ ok: true });
});

router.get("/me", async (req, res) => {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ message: "Not authenticated" });
  try {
    const secret = process.env.JWT_SECRET || "dev_secret";
    const { default: jwt } = await import("jsonwebtoken");
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select("-passwordHash -resetTokenHash -resetTokenExp");
    if (!user) return res.status(401).json({ message: "User not found" });
    res.json({ user });
  } catch {
    return res.status(401).json({ message: "Invalid/expired token" });
  }
});

router.post("/forgot-password", async (req, res, next) => {
  try {
    const { email } = forgotSchema.parse(req.body);
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.json({ ok: true }); // don't reveal

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    user.resetTokenHash = tokenHash;
    user.resetTokenExp = new Date(Date.now() + 1000 * 60 * 30); // 30 mins
    await user.save();

    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const link = `${clientUrl}/reset-password?token=${rawToken}&email=${encodeURIComponent(user.email)}`;

    const html = `
      <div style="font-family:Arial">
        <h2>Reset your TwittOx password</h2>
        <p>Click this link to reset (valid 30 minutes):</p>
        <p><a href="${link}">${link}</a></p>
      </div>
    `;

    const info = await sendResetEmail({ to: user.email, subject: "TwittOx Password Reset", html });
    console.log("🔗 Reset link:", link);
    res.json({ ok: true, emailSent: !info?.skipped });
  } catch (e) { next(e); }
});

router.post("/reset-password", async (req, res, next) => {
  try {
    const { token, newPassword } = resetSchema.parse(req.body);
    const email = (req.body.email || "").toLowerCase();
    const user = await User.findOne({ email });
    if (!user || !user.resetTokenHash || !user.resetTokenExp) {
      return res.status(400).json({ message: "Invalid reset request" });
    }

    if (user.resetTokenExp < new Date()) return res.status(400).json({ message: "Token expired" });

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    if (tokenHash !== user.resetTokenHash) return res.status(400).json({ message: "Invalid token" });

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetTokenHash = "";
    user.resetTokenExp = null;
    await user.save();

    res.json({ ok: true });
  } catch (e) { next(e); }
});

export default router;
