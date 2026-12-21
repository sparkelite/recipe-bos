const express = require('express');
const router = express.Router();
const MealPlan = require('../models/MealPlan');
const auth = require('../middleware/auth');

// Premium feature: a drag-and-drop weekly calendar mapping
// day + meal slot -> recipe.

// GET /api/mealplanner?weekOf=2026-08-24
router.get('/', auth, async (req, res) => {
  const { weekOf } = req.query;
  if (!weekOf) return res.status(400).json({ message: 'weekOf query param is required (e.g. 2026-08-24)' });

  let plan = await MealPlan.findOne({ user: req.user.id, weekOf }).populate('entries.recipe', 'title images totalTimeMinutes');
  if (!plan) plan = { user: req.user.id, weekOf, entries: [] };
  res.json(plan);
});

// PUT /api/mealplanner - upsert the whole week's entries in one call
// (matches how a drag-and-drop calendar typically saves state).
router.put('/', auth, async (req, res) => {
  try {
    const { weekOf, entries } = req.body;
    if (!weekOf) return res.status(400).json({ message: 'weekOf is required' });

    const plan = await MealPlan.findOneAndUpdate(
      { user: req.user.id, weekOf },
      { $set: { entries: entries || [] } },
      { upsert: true, new: true, runValidators: true }
    );
    res.json(plan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/mealplanner/entry - add/move a single recipe onto a day+slot
// (used for individual drag-drop events instead of resaving the whole week).
router.post('/entry', auth, async (req, res) => {
  try {
    const { weekOf, day, slot, recipeId } = req.body;
    let plan = await MealPlan.findOne({ user: req.user.id, weekOf });
    if (!plan) plan = await MealPlan.create({ user: req.user.id, weekOf, entries: [] });

    // Replace any existing entry in that day+slot, then add the new one.
    plan.entries = plan.entries.filter(e => !(e.day === day && e.slot === slot));
    plan.entries.push({ day, slot, recipe: recipeId });
    await plan.save();

    res.json(plan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
