import { Router } from "express";
import Notification from "../models/Notification.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const notifs = await Notification.find({ to: req.user._id })
      .sort({ createdAt: -1 })
      .limit(80)
      .populate("from", "name username avatarUrl")
      .populate("post", "text media");
    res.json({ notifications: notifs });
  } catch (e) { next(e); }
});

router.post("/mark-read", requireAuth, async (req, res, next) => {
  try {
    await Notification.updateMany({ to: req.user._id, read: false }, { $set: { read: true } });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

export default router;
