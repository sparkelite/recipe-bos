import React, { useEffect, useState } from 'react';
import api from '../api/api';
import RecipeCard from '../components/RecipeCard';

/**
 * "My Feed" - recipes from people you follow (Phase 3).
 */
export default function Feed() {
  const [recipes, setRecipes] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/users/feed/me')
      .then(({ data }) => {
        setRecipes(data.recipes);
        setMessage(data.message || '');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading your feed...</p>;

  return (
    <div className="page feed-page">
      <h1>My Feed</h1>
      {recipes.length === 0 ? (
        <p>{message || 'No new recipes yet.'}</p>
      ) : (
        <div className="recipe-grid">
          {recipes.map((r) => (
            <RecipeCard key={r._id} recipe={r} />
          ))}
        </div>
      )}
    </div>
  );
}
