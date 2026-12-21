const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Recipe = require('../models/Recipe');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

/**
 * GET /api/recipes
 *
 * Faceted search / discovery endpoint. Supports combining ALL of these:
 *
 *   q             - free text search (title/description/tags/ingredients)
 *   ingredients   - comma list, recipe MUST contain all of these   (AND)
 *   exclude       - comma list, recipe MUST NOT contain any of these (NOT)
 *   tags          - comma list, recipe must have at least one of these
 *   difficulty    - easy | medium | hard
 *   maxTime       - max totalTimeMinutes (e.g. "< 30 mins")
 *   minRating     - minimum averageRating
 *   author        - author's user id
 *   sort          - newest | rating | time  (default: newest)
 *   page, limit   - pagination
 *
 * Example: GET /api/recipes?ingredients=chicken,rice&exclude=onions&maxTime=30
 */
router.get('/', async (req, res) => {
  try {
    const {
      q,
      ingredients,
      exclude,
      tags,
      difficulty,
      maxTime,
      minRating,
      author,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const match = {};

    if (q) {
      match.$text = { $search: q };
    }

    // "contains Chicken AND Rice" -> $all against the ingredients.name array
    if (ingredients) {
      const list = ingredients.split(',').map(i => i.trim().toLowerCase()).filter(Boolean);
      if (list.length) match['ingredients.name'] = { $all: list };
    }

    // "does NOT contain Onions" -> $nin
    if (exclude) {
      const list = exclude.split(',').map(i => i.trim().toLowerCase()).filter(Boolean);
      if (list.length) {
        match['ingredients.name'] = {
          ...(match['ingredients.name'] || {}),
          $nin: list,
        };
      }
    }

    if (tags) {
      const list = tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
      if (list.length) match.tags = { $in: list };
    }

    if (difficulty) match.difficulty = difficulty;
    if (author) match.author = new mongoose.Types.ObjectId(author);

    // "takes < 30 mins"
    if (maxTime) match.totalTimeMinutes = { $lte: parseInt(maxTime) };

    if (minRating) match.averageRating = { $gte: parseFloat(minRating) };

    const sortMap = {
      newest: { createdAt: -1 },
      rating: { averageRating: -1, ratingCount: -1 },
      time: { totalTimeMinutes: 1 },
    };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Aggregation pipeline: filter -> sort -> paginate -> join author,
    // done in one round trip via $facet so we get both the page of results
    // and the total count together.
    const pipeline = [
      { $match: match },
      {
        $facet: {
          data: [
            { $sort: sortMap[sort] || sortMap.newest },
            { $skip: skip },
            { $limit: parseInt(limit) },
            {
              $lookup: {
                from: 'users',
                localField: 'author',
                foreignField: '_id',
                as: 'author',
              },
            },
            { $unwind: '$author' },
            {
              $project: {
                title: 1,
                description: 1,
                images: 1,
                tags: 1,
                difficulty: 1,
                totalTimeMinutes: 1,
                averageRating: 1,
                ratingCount: 1,
                createdAt: 1,
                'author._id': 1,
                'author.username': 1,
                'author.avatarUrl': 1,
              },
            },
          ],
          totalCount: [{ $count: 'count' }],
        },
      },
    ];

    const result = await Recipe.aggregate(pipeline);
    const recipes = result[0].data;
    const total = result[0].totalCount[0]?.count || 0;

    res.json({
      recipes,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      totalResults: total,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/recipes/:id
router.get('/:id', async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate('author', 'username avatarUrl')
      .populate('comments.author', 'username avatarUrl');
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
    res.json(recipe);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/recipes - create (images uploaded via multipart field "images", up to 5)
router.post('/', auth, upload.array('images', 5), async (req, res) => {
  try {
    const body = req.body;
    const ingredients = typeof body.ingredients === 'string' ? JSON.parse(body.ingredients) : body.ingredients;
    const instructions = typeof body.instructions === 'string' ? JSON.parse(body.instructions) : body.instructions;
    const tags = typeof body.tags === 'string' ? JSON.parse(body.tags) : body.tags || [];
    const nutritionalInfo = body.nutritionalInfo
      ? (typeof body.nutritionalInfo === 'string' ? JSON.parse(body.nutritionalInfo) : body.nutritionalInfo)
      : undefined;

    const images = (req.files || []).map(f => ({ url: f.path, publicId: f.filename }));

    const recipe = await Recipe.create({
      title: body.title,
      description: body.description,
      author: req.user.id,
      images,
      ingredients,
      instructions,
      tags,
      difficulty: body.difficulty,
      prepTimeMinutes: Number(body.prepTimeMinutes) || 0,
      cookTimeMinutes: Number(body.cookTimeMinutes) || 0,
      servings: Number(body.servings) || 4,
      nutritionalInfo,
    });

    res.status(201).json(recipe);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/recipes/:id - update (author only)
router.put('/:id', auth, upload.array('images', 5), async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
    if (recipe.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to edit this recipe' });
    }

    const body = req.body;
    const fields = ['title', 'description', 'difficulty', 'prepTimeMinutes', 'cookTimeMinutes', 'servings'];
    fields.forEach(f => {
      if (body[f] !== undefined) recipe[f] = body[f];
    });
    if (body.ingredients) recipe.ingredients = JSON.parse(body.ingredients);
    if (body.instructions) recipe.instructions = JSON.parse(body.instructions);
    if (body.tags) recipe.tags = JSON.parse(body.tags);
    if (body.nutritionalInfo) recipe.nutritionalInfo = JSON.parse(body.nutritionalInfo);

    if (req.files && req.files.length) {
      const newImages = req.files.map(f => ({ url: f.path, publicId: f.filename }));
      recipe.images.push(...newImages);
    }

    await recipe.save();
    res.json(recipe);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/recipes/:id - author only
router.delete('/:id', auth, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
    if (recipe.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this recipe' });
    }
    await recipe.deleteOne();
    res.json({ message: 'Recipe deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Engagement: comments & ratings (Phase 3) ---

// POST /api/recipes/:id/comments
router.post('/:id/comments', auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Comment text is required' });
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });

    recipe.comments.push({ author: req.user.id, text });
    await recipe.save();
    res.status(201).json(recipe.comments[recipe.comments.length - 1]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/recipes/:id/rating - upsert current user's star rating (1-5),
// averageRating is recalculated in the pre-save hook.
router.post('/:id/rating', auth, async (req, res) => {
  try {
    const { stars } = req.body;
    if (!stars || stars < 1 || stars > 5) {
      return res.status(400).json({ message: 'stars must be between 1 and 5' });
    }
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });

    const existing = recipe.ratings.find(r => r.user.toString() === req.user.id);
    if (existing) {
      existing.stars = stars;
    } else {
      recipe.ratings.push({ user: req.user.id, stars });
    }
    await recipe.save();
    res.json({ averageRating: recipe.averageRating, ratingCount: recipe.ratingCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
