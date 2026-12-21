# 🍲 RecipeBox — Instagram for Foodies

A community-driven recipe platform where home cooks organize their own kitchen
successes and get inspired by others. Built as a 4-week full-stack project.

## Stack
- **Frontend:** React.js, React Router, react-dropzone, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB + Mongoose (Aggregation Framework for search)
- **Media:** Cloudinary (image upload + on-the-fly optimization)
- **Auth:** JWT + bcrypt

## Project Structure
```
recipebox/
  backend/
    config/          # db.js, cloudinary.js
    models/          # User, Recipe, Cookbook, MealPlan
    middleware/       # auth.js (JWT), upload.js (multer -> Cloudinary)
    routes/           # auth, users, recipes, cookbooks, mealplanner
    seed/seed.js       # populates 4 users + 24 demo recipes
    server.js
  frontend/
    src/
      components/     # RecipeCard, IngredientList, SearchBar, DropzoneUpload,
                        # StarRating, CommentSection, FollowButton, MealPlannerCalendar
      pages/          # Home, Feed, RecipeDetail, CreateRecipe, Cookbooks,
                        # MealPlanner, Profile, Login, Register
      api/api.js       # Axios instance with JWT interceptor
  API_DOCS.md
  README.md
```

## Getting Started

### 1. Backend
```bash
cd backend
cp .env.example .env   # fill in MONGO_URI, JWT_SECRET, Cloudinary keys
npm install
npm run seed            # populate 4 demo users + 24 demo recipes
npm run dev              # starts on http://localhost:5000
```

Demo login (after seeding): `amara@recipebox.dev` / `password123`
(also `paolo@`, `vik@`, `bri@` — all `@recipebox.dev`, same password)

### 2. Frontend
```bash
cd frontend
npm install
npm start                # starts on http://localhost:3000
```
Set `REACT_APP_API_URL` in a `.env` file if the backend isn't on
`http://localhost:5000/api`.

### 3. Cloudinary setup
Create a free account at cloudinary.com, grab your Cloud Name, API Key, and
API Secret from the dashboard, and put them in `backend/.env`.

## Feature Map (by phase)

| Phase | Feature | Where |
|---|---|---|
| 1 | Recipe data model (ingredients/instructions/tags/nutrition) | `models/Recipe.js` |
| 1 | Drag-and-drop image upload → Cloudinary | `DropzoneUpload.jsx`, `middleware/upload.js` |
| 2 | Faceted search (AND/NOT ingredients, tags, time, difficulty) | `routes/recipes.js` (`GET /api/recipes`) |
| 3 | Follow/unfollow (many-to-many social graph) | `routes/users.js` |
| 3 | Feed (recipes from people you follow) | `GET /api/users/feed/me` |
| 3 | Comments & star ratings (avg computed on save) | `models/Recipe.js`, `routes/recipes.js` |
| 4 | Cookbooks (saved collections) | `routes/cookbooks.js`, `Cookbooks.jsx` |
| 4 | Meal Planner (drag-and-drop weekly calendar, premium) | `models/MealPlan.js`, `MealPlannerCalendar.jsx` |

## Responsiveness
`frontend/src/styles/app.css` uses CSS grid with `auto-fill`/`minmax` for the
recipe gallery, a stacking nav on small screens, and a horizontally-scrollable
meal-planner grid — designed so the app is usable one-handed in the kitchen.

## Deployment Notes
- **Backend:** deploy to Render/Railway/Fly.io; set env vars from `.env.example`.
- **Frontend:** deploy to Vercel/Netlify; set `REACT_APP_API_URL` to your
  deployed backend's `/api` URL.
- **Database:** MongoDB Atlas free tier works well for this scale.
- Remember to add your deployed frontend URL to `CLIENT_URL` in the backend
  env so CORS allows it.
