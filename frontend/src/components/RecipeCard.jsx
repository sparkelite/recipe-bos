import React from 'react';
import { Link } from 'react-router-dom';
import StarRating from './StarRating';

/**
 * Compact card used in grids: gallery, search results, feed, cookbooks.
 */
export default function RecipeCard({ recipe }) {
  const image = recipe.images?.[0]?.url || 'https://picsum.photos/seed/placeholder/600/450';

  return (
    <Link to={`/recipes/${recipe._id}`} className="recipe-card">
      <div className="recipe-card__image" style={{ backgroundImage: `url(${image})` }}>
        <span className={`badge badge--${recipe.difficulty}`}>{recipe.difficulty}</span>
      </div>
      <div className="recipe-card__body">
        <h3>{recipe.title}</h3>
        <p className="recipe-card__meta">
          {recipe.totalTimeMinutes} min · by {recipe.author?.username}
        </p>
        <div className="recipe-card__tags">
          {recipe.tags?.slice(0, 3).map((t) => (
            <span key={t} className="tag-chip">
              {t}
            </span>
          ))}
        </div>
        <StarRating value={recipe.averageRating || 0} count={recipe.ratingCount || 0} />
      </div>
    </Link>
  );
}
