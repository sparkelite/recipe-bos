import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/api';
import { useLanguage } from '../context/LanguageContext';
import {
  localizeDifficulty,
  localizeIngredient,
  localizeTag,
  localizeTitle,
  localizeUnit,
} from '../i18n/recipesTa';
import {
  localizeDescription,
  localizeInstructions,
} from '../i18n/recipeDetailsTa';
import StarRating from '../components/StarRating';
import CommentSection from '../components/CommentSection';
import FollowButton from '../components/FollowButton';

export default function RecipeDetail() {
  const { id } = useParams();
  const { lang, t } = useLanguage();
  const [recipe, setRecipe] = useState(null);

  useEffect(() => {
    api.get(`/recipes/${id}`).then(({ data }) => setRecipe(data));
  }, [id]);

  const rate = async (stars) => {
    const { data } = await api.post(`/recipes/${id}/rating`, { stars });
    setRecipe((r) => ({ ...r, averageRating: data.averageRating, ratingCount: data.ratingCount }));
  };

  if (!recipe) {
    return (
      <div className="status-card">
        <div className="spinner" aria-hidden="true" />
        <p>{t('loading')}</p>
      </div>
    );
  }

  const displayTitle = localizeTitle(recipe.title, lang);

  return (
    <div className="page recipe-detail">
      <div className="recipe-detail__gallery">
        {recipe.images?.map((img, i) => (
          <img key={i} src={img.url} alt={`${recipe.title} ${i + 1}`} />
        ))}
      </div>

      <div className="recipe-detail__header">
        <h1>{displayTitle}</h1>
        {lang === 'ta' && displayTitle !== recipe.title && (
          <p className="recipe-detail__alt-title">{recipe.title}</p>
        )}
        <div className="recipe-detail__author">
          {t('by')} {recipe.author?.username}
          <FollowButton userId={recipe.author?._id} initiallyFollowing={false} />
        </div>
        <StarRating value={recipe.averageRating} count={recipe.ratingCount} interactive onRate={rate} />
        <p>{localizeDescription(recipe.title, recipe.description, lang)}</p>
        <div className="recipe-detail__tags">
          {recipe.tags?.map((tag) => (
            <span key={tag} className="tag-chip">
              {localizeTag(tag, lang)}
            </span>
          ))}
        </div>
        <div className="recipe-detail__meta">
          <span>{localizeDifficulty(recipe.difficulty, lang)}</span>
          <span>
            {recipe.totalTimeMinutes} {t('minTotal')}
          </span>
          <span>
            {recipe.servings} {t('servings')}
          </span>
        </div>
      </div>

      <div className="recipe-detail__body">
        <section>
          <h2>{t('ingredients')}</h2>
          <ul>
            {recipe.ingredients.map((ing, i) => (
              <li key={i}>
                {ing.quantity} {localizeUnit(ing.unit, lang)} {localizeIngredient(ing.name, lang)}
                {lang === 'ta' && localizeIngredient(ing.name, 'ta') !== ing.name && (
                  <span className="ing-en"> ({ing.name})</span>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>{t('instructions')}</h2>
          <ol>
            {localizeInstructions(recipe.title, recipe.instructions, lang).map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>

        {recipe.nutritionalInfo && (
          <section>
            <h2>{t('nutrition')}</h2>
            <ul className="nutrition-list">
              <li>
                {t('calories')}: {recipe.nutritionalInfo.calories}
              </li>
              <li>
                {t('protein')}: {recipe.nutritionalInfo.protein}g
              </li>
              <li>
                {t('carbs')}: {recipe.nutritionalInfo.carbs}g
              </li>
              <li>
                {t('fat')}: {recipe.nutritionalInfo.fat}g
              </li>
            </ul>
          </section>
        )}
      </div>

      <CommentSection recipeId={id} comments={recipe.comments} />
    </div>
  );
}
