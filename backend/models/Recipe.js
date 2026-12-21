const mongoose = require('mongoose');

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, lowercase: true },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, required: true, trim: true }, // e.g. "g", "cups", "tbsp"
  },
  { _id: false }
);

const nutritionalInfoSchema = new mongoose.Schema(
  {
    calories: Number,
    protein: Number, // grams
    carbs: Number, // grams
    fat: Number, // grams
    fiber: Number, // grams
  },
  { _id: false }
);

const commentSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true }
);

const ratingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    stars: { type: Number, required: true, min: 1, max: 5 },
  },
  { _id: false }
);

const recipeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, index: true },
    description: { type: String, maxlength: 1000, default: '' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    images: [{ url: String, publicId: String }], // Cloudinary URLs + ids (for later deletion)

    ingredients: { type: [ingredientSchema], required: true, validate: v => v.length > 0 },
    instructions: { type: [String], required: true, validate: v => v.length > 0 }, // ordered steps

    tags: { type: [String], index: true, set: tags => tags.map(t => t.toLowerCase().trim()) },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
    prepTimeMinutes: { type: Number, default: 0 },
    cookTimeMinutes: { type: Number, default: 0 },
    totalTimeMinutes: { type: Number, index: true, default: 0 }, // prep + cook, denormalized for fast filtering
    servings: { type: Number, default: 4 },

    nutritionalInfo: { type: nutritionalInfoSchema, default: undefined }, // optional premium field

    comments: [commentSchema],
    ratings: [ratingSchema],
    averageRating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Text index powers simple keyword search across title/description/tags/ingredients.
recipeSchema.index({ title: 'text', description: 'text', tags: 'text', 'ingredients.name': 'text' });

recipeSchema.pre('save', function (next) {
  this.totalTimeMinutes = (this.prepTimeMinutes || 0) + (this.cookTimeMinutes || 0);
  if (this.ratings.length) {
    const sum = this.ratings.reduce((acc, r) => acc + r.stars, 0);
    this.averageRating = Math.round((sum / this.ratings.length) * 10) / 10;
    this.ratingCount = this.ratings.length;
  } else {
    this.averageRating = 0;
    this.ratingCount = 0;
  }
  next();
});

module.exports = mongoose.model('Recipe', recipeSchema);
