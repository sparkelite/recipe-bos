const express = require('express');
const router = express.Router();
const Cookbook = require('../models/Cookbook');
const auth = require('../middleware/auth');

// GET /api/cookbooks/mine
router.get('/mine', auth, async (req, res) => {
  const cookbooks = await Cookbook.find({ owner: req.user.id }).populate('recipes', 'title images averageRating');
  res.json(cookbooks);
});

// GET /api/cookbooks/:id
router.get('/:id', async (req, res) => {
  const cookbook = await Cookbook.findById(req.params.id).populate('recipes');
  if (!cookbook) return res.status(404).json({ message: 'Cookbook not found' });
  res.json(cookbook);
});

// POST /api/cookbooks - create a new collection, e.g. "Sunday Brunch Ideas"
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, isPublic } = req.body;
    const cookbook = await Cookbook.create({ name, description, isPublic, owner: req.user.id });
    res.status(201).json(cookbook);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/cookbooks/:id/recipes - save a recipe into a cookbook
router.post('/:id/recipes', auth, async (req, res) => {
  try {
    const { recipeId } = req.body;
    const cookbook = await Cookbook.findById(req.params.id);
    if (!cookbook) return res.status(404).json({ message: 'Cookbook not found' });
    if (cookbook.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not your cookbook' });
    }
    await Cookbook.updateOne({ _id: cookbook._id }, { $addToSet: { recipes: recipeId } });
    res.json({ message: 'Recipe saved to cookbook' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/cookbooks/:id/recipes/:recipeId - remove a recipe from a cookbook
router.delete('/:id/recipes/:recipeId', auth, async (req, res) => {
  try {
    const cookbook = await Cookbook.findById(req.params.id);
    if (!cookbook) return res.status(404).json({ message: 'Cookbook not found' });
    if (cookbook.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not your cookbook' });
    }
    await Cookbook.updateOne({ _id: cookbook._id }, { $pull: { recipes: req.params.recipeId } });
    res.json({ message: 'Recipe removed from cookbook' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/cookbooks/:id
router.delete('/:id', auth, async (req, res) => {
  const cookbook = await Cookbook.findById(req.params.id);
  if (!cookbook) return res.status(404).json({ message: 'Cookbook not found' });
  if (cookbook.owner.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Not your cookbook' });
  }
  await cookbook.deleteOne();
  res.json({ message: 'Cookbook deleted' });
});

module.exports = router;
