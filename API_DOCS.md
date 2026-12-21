# RecipeBox API Documentation

Base URL: `http://localhost:5000/api` (or your deployed backend + `/api`)

Auth: send `Authorization: Bearer <token>` for any protected route (marked 🔒).
Get a token from `/auth/login` or `/auth/register`.

---

## Auth

### `POST /auth/register`
Body: `{ "username", "email", "password" }`
Returns: `{ token, user }`

### `POST /auth/login`
Body: `{ "email", "password" }`
Returns: `{ token, user }`

### `GET /auth/me` 🔒
Returns the logged-in user's full profile.

---

## Recipes

### `GET /api/recipes` — Discovery / faceted search endpoint

Query parameters (all optional, combine freely):

| Param | Type | Description | Example |
|---|---|---|---|
| `q` | string | Free-text search (title, description, tags, ingredients) | `q=curry` |
| `ingredients` | csv | Recipe **must contain ALL** of these ingredients (AND) | `ingredients=chicken,rice` |
| `exclude` | csv | Recipe **must NOT contain any** of these (NOT) | `exclude=onions,peanuts` |
| `tags` | csv | Recipe must have **at least one** of these tags (OR) | `tags=vegan,quick` |
| `difficulty` | enum | `easy` \| `medium` \| `hard` | `difficulty=easy` |
| `maxTime` | number | Max total minutes (prep + cook) | `maxTime=30` |
| `minRating` | number | Minimum average star rating | `minRating=4` |
| `author` | ObjectId | Filter by author's user id | `author=64f...` |
| `sort` | enum | `newest` (default) \| `rating` \| `time` | `sort=rating` |
| `page` | number | Page number, default 1 | `page=2` |
| `limit` | number | Results per page, default 12 | `limit=24` |

**Example — the canonical use case from the spec:**
"Chicken AND Rice, NOT Onions, under 30 minutes"
```
GET /api/recipes?ingredients=chicken,rice&exclude=onions&maxTime=30
```

Response:
```json
{
  "recipes": [ { "_id", "title", "images", "tags", "difficulty",
                 "totalTimeMinutes", "averageRating", "ratingCount",
                 "author": { "_id", "username", "avatarUrl" } } ],
  "page": 1,
  "totalPages": 3,
  "totalResults": 27
}
```

### `GET /api/recipes/:id`
Full recipe detail, including ingredients, instructions, comments (populated), nutrition.

### `POST /api/recipes` 🔒
`multipart/form-data` body:
- `title`, `description`, `difficulty`, `prepTimeMinutes`, `cookTimeMinutes`, `servings` — plain fields
- `ingredients` — JSON string: `[{ "name", "quantity", "unit" }, ...]`
- `instructions` — JSON string: `["step 1", "step 2", ...]`
- `tags` — JSON string: `["vegan", "quick"]`
- `nutritionalInfo` — optional JSON string: `{ "calories", "protein", "carbs", "fat", "fiber" }`
- `images` — up to 5 image files (field name `images`)

### `PUT /api/recipes/:id` 🔒 (author only)
Same body shape as create; any omitted field is left unchanged. New `images`
files are appended to the existing gallery.

### `DELETE /api/recipes/:id` 🔒 (author only)

### `POST /api/recipes/:id/comments` 🔒
Body: `{ "text" }`

### `POST /api/recipes/:id/rating` 🔒
Body: `{ "stars": 1-5 }` — upserts the current user's rating; average is
recalculated server-side.

---

## Users & Social Graph

### `GET /api/users/:id` — public profile
### `POST /api/users/:id/follow` 🔒
### `DELETE /api/users/:id/follow` 🔒
### `GET /api/users/:id/followers`
### `GET /api/users/:id/following`

### `GET /api/users/feed/me` 🔒
Recipes posted by everyone the current user follows, newest first.
Query: `page`, `limit`.

---

## Cookbooks (Collections)

### `GET /api/cookbooks/mine` 🔒
### `GET /api/cookbooks/:id`
### `POST /api/cookbooks` 🔒 — Body: `{ "name", "description", "isPublic" }`
### `POST /api/cookbooks/:id/recipes` 🔒 — Body: `{ "recipeId" }`
### `DELETE /api/cookbooks/:id/recipes/:recipeId` 🔒
### `DELETE /api/cookbooks/:id` 🔒

---

## Meal Planner (Premium)

### `GET /api/mealplanner?weekOf=2026-08-24` 🔒
Returns that week's plan (`entries: [{ day, slot, recipe }]`).

### `PUT /api/mealplanner` 🔒
Upsert the whole week. Body: `{ "weekOf", "entries": [{ "day", "slot", "recipe" }] }`

### `POST /api/mealplanner/entry` 🔒
Add/move a single recipe onto one day+slot (used by drag-and-drop).
Body: `{ "weekOf", "day", "slot", "recipeId" }`
`day` ∈ `mon..sun`, `slot` ∈ `breakfast|lunch|dinner|snack`.

---

## Error format
All errors: `{ "message": "..." }` with an appropriate HTTP status
(400 bad request, 401 unauthorized, 403 forbidden, 404 not found, 500 server error).
