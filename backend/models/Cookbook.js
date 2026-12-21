const mongoose = require('mongoose');

// A "Digital Cookbook" is a user-owned collection of saved recipes,
// e.g. "Sunday Brunch Ideas".
const cookbookSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, maxlength: 300, default: '' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    recipes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Recipe' }],
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Cookbook', cookbookSchema);
