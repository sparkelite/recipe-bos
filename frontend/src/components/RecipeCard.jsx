import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { localizeDifficulty, localizeTag, localizeTitle } from '../i18n/recipesTa';
import StarRating from './StarRating';

/**
 * Compact card used in grids: gallery, search results, feed, cookbooks.
 */
export default function RecipeCard({ recipe }) {
  const { lang, t } = useLanguage();
  const image = recipe.images?.[0]?.url || 'https://picsum.photos/seed/placeholder/600/450';
  const displayTitle = localizeTitle(recipe.title, lang);

  return (
    <Link to={`/recipes/${recipe._id}`} className="recipe-card">
      <div className="recipe-card__image" style={{ backgroundImage: `url(${image})` }}>
        <div className="recipe-card__scrim" />
        <span className={`badge badge--${recipe.difficulty}`}>
          {localizeDifficulty(recipe.difficulty, lang)}
        </span>
      </div>
      <div className="recipe-card__body">
        <h3 className="recipe-card__title">{displayTitle}</h3>
        {lang === 'ta' && displayTitle !== recipe.title && (
          <p className="recipe-card__alt-title">{recipe.title}</p>
        )}
        <p className="recipe-card__meta">
          <span>
            {recipe.totalTimeMinutes} {t('min')}
          </span>
          <span className="dot">•</span>
          <span>
            {t('by')} {recipe.author?.username || t('chef')}
          </span>
        </p>
        <div className="recipe-card__tags">
          {recipe.tags?.slice(0, 3).map((tag) => (
            <span key={tag} className="tag-chip">
              {localizeTag(tag, lang)}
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
