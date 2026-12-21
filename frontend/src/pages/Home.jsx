import React, { useEffect, useState } from 'react';
import api from '../api/api';
import SearchBar from '../components/SearchBar';
import RecipeCard from '../components/RecipeCard';

/**
 * Gallery / Grid view + Discovery Engine (Phase 2).
 */
export default function Home() {
  const [recipes, setRecipes] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchRecipes = async (query = filters, pageNum = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get('/recipes', { params: { ...query, page: pageNum } });
      setRecipes(data.recipes);
      setTotalPages(data.totalPages);
      setPage(pageNum);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  const handleSearch = (newFilters) => {
    setFilters(newFilters);
    fetchRecipes(newFilters, 1);
  };

  return (
    <div className="page home-page">
      <h1>Discover Recipes</h1>
      <SearchBar onSearch={handleSearch} />

      {loading ? (
        <p>Loading recipes...</p>
      ) : recipes.length === 0 ? (
        <p>No recipes match those filters. Try loosening a constraint.</p>
      ) : (
        <>
          <div className="recipe-grid">
            {recipes.map((r) => (
              <RecipeCard key={r._id} recipe={r} />
            ))}
          </div>
          <div className="pagination">
            <button disabled={page <= 1} onClick={() => fetchRecipes(filters, page - 1)}>
              Prev
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button disabled={page >= totalPages} onClick={() => fetchRecipes(filters, page + 1)}>
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
