/**
 * Seed script - populates the database with demo users and 24 dummy recipes
 * so the platform isn't empty during dev/demo.
 *
 * Usage: npm run seed   (from backend/)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Recipe = require('../models/Recipe');
const Cookbook = require('../models/Cookbook');

const DEMO_USERS = [
  { username: 'chef_amara', email: 'amara@recipebox.dev', password: 'password123', bio: 'West African home cooking, one pot at a time.' },
  { username: 'pasta_paolo', email: 'paolo@recipebox.dev', password: 'password123', bio: 'Northern Italy. Butter over olive oil, always.' },
  { username: 'veggie_vik', email: 'vik@recipebox.dev', password: 'password123', bio: 'Plant-based recipes for weeknight cooking.' },
  { username: 'bakes_by_bri', email: 'bri@recipebox.dev', password: 'password123', bio: 'Sourdough, pastry, and the occasional disaster.' },
];

const TAGS = ['vegan', 'vegetarian', 'gluten-free', 'dairy-free', 'high-protein', 'quick', 'comfort-food', 'budget'];
const IMG = (seed) => `https://picsum.photos/seed/${seed}/900/700`;

const RECIPE_TEMPLATES = [
  { title: 'Ginger Garlic Chicken Fried Rice', ingredients: [['chicken', 300, 'g'], ['rice', 2, 'cups'], ['garlic', 3, 'cloves'], ['ginger', 1, 'tbsp'], ['soy sauce', 2, 'tbsp'], ['spring onion', 2, 'stalks']], tags: ['quick', 'comfort-food'], difficulty: 'easy', prep: 10, cook: 15 },
  { title: 'Creamy Mushroom Risotto', ingredients: [['arborio rice', 1.5, 'cups'], ['mushrooms', 250, 'g'], ['parmesan', 50, 'g'], ['white wine', 0.5, 'cup'], ['vegetable stock', 4, 'cups']], tags: ['vegetarian', 'comfort-food'], difficulty: 'medium', prep: 10, cook: 35 },
  { title: 'Spicy Chickpea & Rice Bowl', ingredients: [['chickpeas', 400, 'g'], ['rice', 1, 'cup'], ['chili flakes', 1, 'tsp'], ['lemon', 1, 'whole'], ['cilantro', 2, 'tbsp']], tags: ['vegan', 'high-protein', 'budget'], difficulty: 'easy', prep: 10, cook: 20 },
  { title: '30-Minute Chicken & Rice Skillet', ingredients: [['chicken', 350, 'g'], ['rice', 1.5, 'cups'], ['bell pepper', 1, 'whole'], ['chicken stock', 2, 'cups'], ['paprika', 1, 'tsp']], tags: ['quick', 'comfort-food'], difficulty: 'easy', prep: 5, cook: 25 },
  { title: 'Classic Margherita Pizza', ingredients: [['pizza dough', 1, 'ball'], ['tomato sauce', 0.5, 'cup'], ['mozzarella', 150, 'g'], ['basil', 6, 'leaves'], ['olive oil', 1, 'tbsp']], tags: ['vegetarian'], difficulty: 'medium', prep: 20, cook: 12 },
  { title: 'Vegan Lentil Bolognese', ingredients: [['lentils', 1, 'cup'], ['tomato', 4, 'whole'], ['carrot', 2, 'whole'], ['onion', 1, 'whole'], ['pasta', 300, 'g']], tags: ['vegan', 'budget'], difficulty: 'easy', prep: 15, cook: 30 },
  { title: 'Gluten-Free Banana Pancakes', ingredients: [['banana', 2, 'whole'], ['eggs', 3, 'whole'], ['almond flour', 1, 'cup'], ['cinnamon', 0.5, 'tsp']], tags: ['gluten-free', 'quick'], difficulty: 'easy', prep: 5, cook: 10 },
  { title: 'Thai Green Curry with Chicken', ingredients: [['chicken', 400, 'g'], ['coconut milk', 400, 'ml'], ['green curry paste', 3, 'tbsp'], ['eggplant', 1, 'whole'], ['basil', 10, 'leaves']], tags: ['dairy-free', 'comfort-food'], difficulty: 'medium', prep: 15, cook: 25 },
  { title: 'Onion-Free Garlic Chicken & Rice', ingredients: [['chicken', 300, 'g'], ['rice', 2, 'cups'], ['garlic', 4, 'cloves'], ['butter', 2, 'tbsp'], ['thyme', 1, 'tsp']], tags: ['quick', 'comfort-food'], difficulty: 'easy', prep: 10, cook: 20 },
  { title: 'Roasted Vegetable Buddha Bowl', ingredients: [['sweet potato', 1, 'whole'], ['chickpeas', 200, 'g'], ['kale', 2, 'cups'], ['tahini', 2, 'tbsp'], ['quinoa', 1, 'cup']], tags: ['vegan', 'gluten-free'], difficulty: 'easy', prep: 15, cook: 30 },
  { title: 'Beef & Broccoli Stir Fry', ingredients: [['beef strips', 300, 'g'], ['broccoli', 2, 'cups'], ['soy sauce', 3, 'tbsp'], ['garlic', 2, 'cloves'], ['cornstarch', 1, 'tbsp']], tags: ['quick', 'high-protein'], difficulty: 'easy', prep: 10, cook: 12 },
  { title: 'Butter Chicken with Basmati Rice', ingredients: [['chicken', 400, 'g'], ['rice', 2, 'cups'], ['tomato puree', 1, 'cup'], ['cream', 0.5, 'cup'], ['garam masala', 1, 'tbsp']], tags: ['comfort-food'], difficulty: 'medium', prep: 15, cook: 30 },
  { title: 'Fluffy Sourdough Waffles', ingredients: [['sourdough starter', 1, 'cup'], ['flour', 1, 'cup'], ['eggs', 2, 'whole'], ['milk', 1, 'cup'], ['butter', 3, 'tbsp']], tags: ['vegetarian'], difficulty: 'medium', prep: 10, cook: 15 },
  { title: 'Quinoa Black Bean Salad', ingredients: [['quinoa', 1, 'cup'], ['black beans', 400, 'g'], ['corn', 1, 'cup'], ['lime', 1, 'whole'], ['avocado', 1, 'whole']], tags: ['vegan', 'gluten-free', 'quick'], difficulty: 'easy', prep: 15, cook: 15 },
  { title: 'Onion-Free Shrimp Fried Rice', ingredients: [['shrimp', 250, 'g'], ['rice', 2, 'cups'], ['peas', 0.5, 'cup'], ['egg', 2, 'whole'], ['soy sauce', 2, 'tbsp']], tags: ['quick', 'high-protein'], difficulty: 'easy', prep: 10, cook: 15 },
  { title: 'Classic Beef Chili', ingredients: [['ground beef', 500, 'g'], ['kidney beans', 400, 'g'], ['tomato', 4, 'whole'], ['chili powder', 2, 'tbsp'], ['onion', 1, 'whole']], tags: ['comfort-food', 'high-protein'], difficulty: 'medium', prep: 15, cook: 40 },
  { title: 'Miso Glazed Salmon', ingredients: [['salmon fillet', 2, 'whole'], ['miso paste', 2, 'tbsp'], ['honey', 1, 'tbsp'], ['rice vinegar', 1, 'tbsp'], ['sesame seeds', 1, 'tsp']], tags: ['gluten-free', 'high-protein', 'quick'], difficulty: 'easy', prep: 10, cook: 15 },
  { title: 'Vegan Chickpea Curry (No Onion)', ingredients: [['chickpeas', 400, 'g'], ['coconut milk', 400, 'ml'], ['tomato', 3, 'whole'], ['curry powder', 2, 'tbsp'], ['spinach', 2, 'cups']], tags: ['vegan', 'gluten-free', 'budget'], difficulty: 'easy', prep: 10, cook: 20 },
  { title: 'Homemade Chicken Noodle Soup', ingredients: [['chicken', 300, 'g'], ['egg noodles', 200, 'g'], ['carrot', 2, 'whole'], ['celery', 2, 'stalks'], ['chicken stock', 6, 'cups']], tags: ['comfort-food'], difficulty: 'easy', prep: 15, cook: 30 },
  { title: 'Crispy Tofu Rice Bowl', ingredients: [['tofu', 300, 'g'], ['rice', 2, 'cups'], ['broccoli', 1, 'cup'], ['sesame oil', 1, 'tbsp'], ['soy sauce', 2, 'tbsp']], tags: ['vegan', 'high-protein', 'quick'], difficulty: 'easy', prep: 10, cook: 20 },
  { title: 'Lemon Herb Roast Chicken', ingredients: [['whole chicken', 1, 'whole'], ['lemon', 2, 'whole'], ['rosemary', 2, 'sprigs'], ['garlic', 5, 'cloves'], ['olive oil', 3, 'tbsp']], tags: ['comfort-food', 'gluten-free'], difficulty: 'medium', prep: 15, cook: 60 },
  { title: 'Overnight Oats Three Ways', ingredients: [['rolled oats', 1, 'cup'], ['milk', 1, 'cup'], ['chia seeds', 1, 'tbsp'], ['honey', 1, 'tbsp'], ['berries', 0.5, 'cup']], tags: ['vegetarian', 'quick', 'budget'], difficulty: 'easy', prep: 5, cook: 0 },
  { title: 'Garlic Butter Shrimp Pasta', ingredients: [['shrimp', 300, 'g'], ['pasta', 300, 'g'], ['garlic', 4, 'cloves'], ['butter', 3, 'tbsp'], ['parsley', 2, 'tbsp']], tags: ['quick', 'comfort-food'], difficulty: 'easy', prep: 10, cook: 15 },
  { title: 'Stuffed Bell Peppers with Rice', ingredients: [['bell pepper', 4, 'whole'], ['rice', 1, 'cup'], ['ground turkey', 300, 'g'], ['tomato sauce', 1, 'cup'], ['cheese', 100, 'g']], tags: ['gluten-free', 'high-protein'], difficulty: 'medium', prep: 20, cook: 35 },
];

const seed = async () => {
  await connectDB();
  console.log('Clearing existing demo data...');
  await Promise.all([User.deleteMany({}), Recipe.deleteMany({}), Cookbook.deleteMany({})]);

  console.log('Creating demo users...');
  const users = [];
  for (const u of DEMO_USERS) {
    users.push(await User.create(u));
  }

  // Make them follow each other so /feed/me has data out of the box.
  for (const user of users) {
    const others = users.filter(u => u._id.toString() !== user._id.toString());
    user.following = others.map(o => o._id);
    await user.save();
  }
  for (const user of users) {
    const followers = users.filter(u => u.following.includes(user._id));
    user.followers = followers.map(f => f._id);
    await user.save();
  }

  console.log(`Creating ${RECIPE_TEMPLATES.length} demo recipes...`);
  let i = 0;
  for (const t of RECIPE_TEMPLATES) {
    const author = users[i % users.length];
    const ingredients = t.ingredients.map(([name, quantity, unit]) => ({ name, quantity, unit }));
    const recipe = await Recipe.create({
      title: t.title,
      description: `A home-kitchen favorite: ${t.title.toLowerCase()}. Simple ingredients, big flavor.`,
      author: author._id,
      images: [{ url: IMG(t.title.replace(/\s+/g, '-').toLowerCase()), publicId: '' }],
      ingredients,
      instructions: [
        'Prep and measure all ingredients before you start.',
        'Cook aromatics/base ingredients until fragrant.',
        'Add remaining ingredients and cook until done.',
        'Taste, adjust seasoning, and serve warm.',
      ],
      tags: t.tags,
      difficulty: t.difficulty,
      prepTimeMinutes: t.prep,
      cookTimeMinutes: t.cook,
      servings: 4,
      ratings: users
        .filter(() => Math.random() > 0.4)
        .map(u => ({ user: u._id, stars: Math.ceil(Math.random() * 5) })),
    });
    i++;
  }

  console.log('Creating a sample cookbook...');
  const allRecipes = await Recipe.find().limit(5);
  await Cookbook.create({
    name: 'Sunday Brunch Ideas',
    description: 'Easy weekend favorites.',
    owner: users[0]._id,
    recipes: allRecipes.map(r => r._id),
  });

  console.log('Seed complete: ' + users.length + ' users, ' + RECIPE_TEMPLATES.length + ' recipes.');
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
