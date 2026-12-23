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
        <div className="recipe-card__scrim" />
        <span className={`badge badge--${recipe.difficulty}`}>{recipe.difficulty}</span>
      </div>
      <div className="recipe-card__body">
        <h3 className="recipe-card__title">{recipe.title}</h3>
        <p className="recipe-card__meta">
          <span>{recipe.totalTimeMinutes} min</span>
          <span className="dot">•</span>
          <span>by {recipe.author?.username || 'Chef'}</span>
        </p>
        <div className="recipe-card__tags">
          {recipe.tags?.slice(0, 3).map((t) => (
            <span key={t} className="tag-chip">
              {t}
            </span>
          ))}
        </div>
        <div className="recipe-card__footer">
          <StarRating value={recipe.averageRating || 0} count={recipe.ratingCount || 0} />
          <span className="recipe-card__arrow" aria-hidden="true">→</span>
        </div>
      </div>
    </Link>
  );
}
