import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/api';
import StarRating from '../components/StarRating';
import CommentSection from '../components/CommentSection';
import FollowButton from '../components/FollowButton';

export default function RecipeDetail() {
  const { id } = useParams();
  const [recipe, setRecipe] = useState(null);

  useEffect(() => {
    api.get(`/recipes/${id}`).then(({ data }) => setRecipe(data));
  }, [id]);

  const rate = async (stars) => {
    const { data } = await api.post(`/recipes/${id}/rating`, { stars });
    setRecipe((r) => ({ ...r, averageRating: data.averageRating, ratingCount: data.ratingCount }));
  };

  if (!recipe) return <p>Loading...</p>;

  return (
    <div className="page recipe-detail">
      <div className="recipe-detail__gallery">
        {recipe.images?.map((img, i) => (
          <img key={i} src={img.url} alt={`${recipe.title} ${i + 1}`} />
        ))}
      </div>

      <div className="recipe-detail__header">
        <h1>{recipe.title}</h1>
        <div className="recipe-detail__author">
          by {recipe.author?.username}
          <FollowButton userId={recipe.author?._id} initiallyFollowing={false} />
        </div>
        <StarRating value={recipe.averageRating} count={recipe.ratingCount} interactive onRate={rate} />
        <p>{recipe.description}</p>
        <div className="recipe-detail__meta">
          <span>{recipe.difficulty}</span>
          <span>{recipe.totalTimeMinutes} min total</span>
          <span>{recipe.servings} servings</span>
        </div>
      </div>

      <div className="recipe-detail__body">
        <section>
          <h2>Ingredients</h2>
          <ul>
            {recipe.ingredients.map((ing, i) => (
              <li key={i}>
                {ing.quantity} {ing.unit} {ing.name}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Instructions</h2>
          <ol>
            {recipe.instructions.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>

        {recipe.nutritionalInfo && (
          <section>
            <h2>Nutrition (per serving)</h2>
            <ul className="nutrition-list">
              <li>Calories: {recipe.nutritionalInfo.calories}</li>
              <li>Protein: {recipe.nutritionalInfo.protein}g</li>
              <li>Carbs: {recipe.nutritionalInfo.carbs}g</li>
              <li>Fat: {recipe.nutritionalInfo.fat}g</li>
            </ul>
          </section>
        )}
      </div>

      <CommentSection recipeId={id} comments={recipe.comments} />
    </div>
  );
}
