import { Router } from "express";
import Post from "../models/Post.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import { upload } from "../utils/upload.js";

const router = Router();

// create post (multipart)
router.post("/", requireAuth, upload.array("media", 4), async (req, res, next) => {
  try {
    const text = (req.body.text || "").toString().slice(0, 500);
    const files = req.files || [];
    const media = files.map((f) => ({
      url: `/uploads/${f.filename}`,
      type: f.mimetype.startsWith("video") ? "video" : "image"
    }));

    const post = await Post.create({ author: req.user._id, text, media });
    const full = await Post.findById(post._id)
      .populate("author", "name username avatarUrl")
      .populate("comments.user", "name username avatarUrl");
    res.json({ post: full });
  } catch (e) { next(e); }
});

// feed: my posts + following posts
router.get("/feed", requireAuth, async (req, res, next) => {
  try {
    const me = await User.findById(req.user._id).select("following");
    const ids = [req.user._id, ...(me?.following || [])];
    const posts = await Post.find({ author: { $in: ids } })
      .sort({ createdAt: -1 })
      .limit(60)
      .populate("author", "name username avatarUrl")
      .populate("comments.user", "name username avatarUrl");
    res.json({ posts });
  } catch (e) { next(e); }
});

// explore latest
router.get("/explore", requireAuth, async (req, res, next) => {
  try {
    const posts = await Post.find({})
      .sort({ createdAt: -1 })
      .limit(60)
      .populate("author", "name username avatarUrl")
      .populate("comments.user", "name username avatarUrl");
    res.json({ posts });
  } catch (e) { next(e); }
});

// get post by id
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("author", "name username avatarUrl")
      .populate("comments.user", "name username avatarUrl");
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json({ post });
  } catch (e) { next(e); }
});

// delete post
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (String(post.author) !== String(req.user._id)) return res.status(403).json({ message: "Forbidden" });
    await post.deleteOne();
    await Notification.deleteMany({ post: post._id });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// like/unlike
router.post("/:id/like", requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const meId = String(req.user._id);
    const hasLiked = post.likes.some((u) => String(u) === meId);

    if (hasLiked) {
      post.likes = post.likes.filter((u) => String(u) !== meId);
      await Notification.deleteMany({ to: post.author, from: req.user._id, type: "like", post: post._id });
    } else {
      post.likes.push(req.user._id);
      if (String(post.author) !== meId) {
        await Notification.create({ to: post.author, from: req.user._id, type: "like", post: post._id });
      }
    }

    await post.save();
    res.json({ ok: true, liked: !hasLiked, likesCount: post.likes.length });
  } catch (e) { next(e); }
});

// comment
router.post("/:id/comment", requireAuth, async (req, res, next) => {
  try {
    const text = (req.body.text || "").toString().trim().slice(0, 250);
    if (!text) return res.status(400).json({ message: "Comment required" });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.comments.unshift({ user: req.user._id, text });
    await post.save();

    if (String(post.author) !== String(req.user._id)) {
      await Notification.create({ to: post.author, from: req.user._id, type: "comment", post: post._id });
    }

    const full = await Post.findById(post._id)
      .populate("author", "name username avatarUrl")
      .populate("comments.user", "name username avatarUrl");
    res.json({ post: full });
  } catch (e) { next(e); }
});

export default router;
