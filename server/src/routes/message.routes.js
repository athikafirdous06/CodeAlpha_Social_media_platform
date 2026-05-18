import { Router } from "express";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// list my conversations
router.get("/conversations", requireAuth, async (req, res, next) => {
  try {
    const convos = await Conversation.find({ members: req.user._id }).sort({ updatedAt: -1 });
    // add other member info + last message
    const enriched = [];
    for (const c of convos) {
      const otherId = c.members.find((m) => String(m) !== String(req.user._id));
      const other = otherId ? await User.findById(otherId).select("name username avatarUrl") : null;
      const last = await Message.findOne({ conversation: c._id }).sort({ createdAt: -1 });
      enriched.push({ conversation: c, other, last });
    }
    res.json({ conversations: enriched });
  } catch (e) { next(e); }
});

// create or get conversation with userId
router.post("/conversations", requireAuth, async (req, res, next) => {
  try {
    const otherId = req.body.otherId;
    if (!otherId) return res.status(400).json({ message: "otherId required" });

    let convo = await Conversation.findOne({ members: { $all: [req.user._id, otherId] } });
    if (!convo) convo = await Conversation.create({ members: [req.user._id, otherId] });

    res.json({ conversation: convo });
  } catch (e) { next(e); }
});

// get messages
router.get("/:conversationId", requireAuth, async (req, res, next) => {
  try {
    const convo = await Conversation.findById(req.params.conversationId);
    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    if (!convo.members.some((m) => String(m) === String(req.user._id))) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const messages = await Message.find({ conversation: convo._id }).sort({ createdAt: 1 });
    res.json({ messages });
  } catch (e) { next(e); }
});

// send message
router.post("/:conversationId", requireAuth, async (req, res, next) => {
  try {
    const text = (req.body.text || "").toString().trim().slice(0, 500);
    if (!text) return res.status(400).json({ message: "Text required" });

    const convo = await Conversation.findById(req.params.conversationId);
    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    if (!convo.members.some((m) => String(m) === String(req.user._id))) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const msg = await Message.create({ conversation: convo._id, sender: req.user._id, text });
    convo.updatedAt = new Date();
    await convo.save();

    res.json({ message: msg });
  } catch (e) { next(e); }
});

export default router;
