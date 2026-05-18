import { Router } from "express";
import User from "../models/User.js";
import Post from "../models/Post.js";
import Notification from "../models/Notification.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// search users
router.get("/search", requireAuth, async (req, res, next) => {
  try {
    const q = (req.query.q || "").toString().trim().toLowerCase();
    if (!q) return res.json({ users: [] });
    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: "i" } },
        { name: { $regex: q, $options: "i" } }
      ]
    }).select("name username avatarUrl bio followers following");
    res.json({ users });
  } catch (e) { next(e); }
});

// get profile by username
router.get("/:username", requireAuth, async (req, res, next) => {
  try {
    const username = req.params.username.toLowerCase();
    const user = await User.findOne({ username }).select("-passwordHash -resetTokenHash -resetTokenExp");
    if (!user) return res.status(404).json({ message: "User not found" });

    const posts = await Post.find({ author: user._id })
      .sort({ createdAt: -1 })
      .populate("author", "name username avatarUrl")
      .populate("comments.user", "name username avatarUrl");

    res.json({ user, posts });
  } catch (e) { next(e); }
});

// update profile
router.put("/me/update", requireAuth, async (req, res, next) => {
  try {
    const { name, bio, avatarUrl, coverUrl } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (typeof name === "string" && name.trim().length >= 2) user.name = name.trim();
    if (typeof bio === "string") user.bio = bio.slice(0, 200);
    if (typeof avatarUrl === "string") user.avatarUrl = avatarUrl;
    if (typeof coverUrl === "string") user.coverUrl = coverUrl;

    await user.save();
    res.json({ user: await User.findById(user._id).select("-passwordHash -resetTokenHash -resetTokenExp") });
  } catch (e) { next(e); }
});

// follow/unfollow
router.post("/:id/follow", requireAuth, async (req, res, next) => {
  try {
    const targetId = req.params.id;
    if (targetId === String(req.user._id)) return res.status(400).json({ message: "Cannot follow yourself" });

    const me = await User.findById(req.user._id);
    const target = await User.findById(targetId);
    if (!target) return res.status(404).json({ message: "User not found" });

    const isFollowing = me.following.some((x) => String(x) === targetId);

    if (isFollowing) {
      me.following = me.following.filter((x) => String(x) !== targetId);
      target.followers = target.followers.filter((x) => String(x) !== String(me._id));
      await Notification.deleteMany({ to: target._id, from: me._id, type: "follow" });
    } else {
      me.following.push(target._id);
      target.followers.push(me._id);
      await Notification.create({ to: target._id, from: me._id, type: "follow" });
    }

    await me.save();
    await target.save();

    res.json({ ok: true, following: !isFollowing });
  } catch (e) { next(e); }
});

export default router;
