const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = require('../models/User');
const Recipe = require('../models/Recipe');
const auth = require('../middleware/auth');

// GET /api/users/:id - public profile
router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

// POST /api/users/:id/follow - follow a user (many-to-many social graph)
router.post('/:id/follow', auth, async (req, res) => {
  try {
    const targetId = req.params.id;
    if (targetId === req.user.id) {
      return res.status(400).json({ message: "You can't follow yourself" });
    }
    const target = await User.findById(targetId);
    if (!target) return res.status(404).json({ message: 'User not found' });

    // Kept in sync on both sides so "followers" and "following" never drift apart.
    await User.updateOne({ _id: req.user.id }, { $addToSet: { following: targetId } });
    await User.updateOne({ _id: targetId }, { $addToSet: { followers: req.user.id } });

    res.json({ message: `Now following ${target.username}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/users/:id/follow - unfollow
router.delete('/:id/follow', auth, async (req, res) => {
  try {
    const targetId = req.params.id;
    await User.updateOne({ _id: req.user.id }, { $pull: { following: targetId } });
    await User.updateOne({ _id: targetId }, { $pull: { followers: req.user.id } });
    res.json({ message: 'Unfollowed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users/:id/followers
router.get('/:id/followers', async (req, res) => {
  const user = await User.findById(req.params.id).populate('followers', 'username avatarUrl');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user.followers);
});

// GET /api/users/:id/following
router.get('/:id/following', async (req, res) => {
  const user = await User.findById(req.params.id).populate('following', 'username avatarUrl');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user.following);
});

// GET /api/users/feed/me - recipes posted by people the current user follows,
// newest first. This is the core "Feed" query from Phase 3.
router.get('/feed/me', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;

    const me = await User.findById(req.user.id).select('following');
    const followingIds = me.following.map(id => new mongoose.Types.ObjectId(id));

    if (followingIds.length === 0) {
      return res.json({ recipes: [], page, totalPages: 0, message: 'Follow some cooks to populate your feed!' });
    }

    const [recipes, total] = await Promise.all([
      Recipe.find({ author: { $in: followingIds } })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('author', 'username avatarUrl'),
      Recipe.countDocuments({ author: { $in: followingIds } }),
    ]);

    res.json({ recipes, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
