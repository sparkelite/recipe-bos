const mongoose = require('mongoose');

// One document per user per ISO week (e.g. "2026-W35"), holding a map of
// day -> meal slot -> recipe, for the drag-and-drop planner (premium feature).
const mealPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    weekOf: { type: String, required: true }, // e.g. "2026-08-24" (Monday of that week)
    entries: [
      {
        day: { type: String, enum: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], required: true },
        slot: { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snack'], required: true },
        recipe: { type: mongoose.Schema.Types.ObjectId, ref: 'Recipe', required: true },
      },
    ],
  },
  { timestamps: true }
);

mealPlanSchema.index({ user: 1, weekOf: 1 }, { unique: true });

module.exports = mongoose.model('MealPlan', mealPlanSchema);
