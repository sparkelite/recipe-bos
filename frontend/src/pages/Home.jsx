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
  const [error, setError] = useState('');

  const fetchRecipes = async (query = filters, pageNum = 1) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/recipes', { params: { ...query, page: pageNum } });
      setRecipes(data.recipes || []);
      setTotalPages(data.totalPages || 1);
      setPage(pageNum);
    } catch (err) {
      setRecipes([]);
      setError('Unable to reach the RecipeBox server right now. Please tap Retry in a moment.');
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
      <section className="hero">
        <div className="hero__eyebrow">The Culinary Archive</div>
        <h1 className="hero__title">
          Crafted for <em>Connoisseurs</em> &amp; Home Chefs
        </h1>
        <p className="hero__subtitle">
          Discover signature recipes, curate heirloom cookbooks, and savor dishes shared by a refined community of cooks.
        </p>
        <div className="hero__ornament" aria-hidden="true">
          <span />
          <i>✦</i>
          <span />
        </div>
      </section>

      <div className="search-shell">
        <SearchBar onSearch={handleSearch} />
      </div>

      {loading ? (
        <div className="status-card">
          <div className="spinner" aria-hidden="true" />
          <p>Preparing the royal menu...</p>
        </div>
      ) : error ? (
        <div className="status-card">
          <p>{error}</p>
          <button className="btn-primary" onClick={() => fetchRecipes(filters, page)}>
            Retry
          </button>
        </div>
      ) : recipes.length === 0 ? (
        <div className="status-card">
          <p>No recipes match those filters. Try loosening a constraint.</p>
        </div>
      ) : (
        <>
          <div className="section-heading">
            <h2>Featured Creations</h2>
            <span className="section-heading__line" />
          </div>
          <div className="recipe-grid">
            {recipes.map((r) => (
              <RecipeCard key={r._id} recipe={r} />
            ))}
          </div>
          <div className="pagination">
            <button
              className="btn-secondary"
              disabled={page <= 1}
              onClick={() => fetchRecipes(filters, page - 1)}
            >
              ← Prev
            </button>
            <span className="pagination__info">
              Page {page} of {totalPages}
            </span>
            <button
              className="btn-secondary"
              disabled={page >= totalPages}
              onClick={() => fetchRecipes(filters, page + 1)}
            >
              Next →
            </button>
          </div>
        </>
      )}
    </div>
  );
}
