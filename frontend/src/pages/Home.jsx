import React, { useEffect, useState } from 'react';
import api from '../api/api';
import { useLanguage } from '../context/LanguageContext';
import SearchBar from '../components/SearchBar';
import RecipeCard from '../components/RecipeCard';

/**
 * Gallery / Grid view + Discovery Engine (Phase 2).
 */
export default function Home() {
  const { t } = useLanguage();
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
      setError('apiError');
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
        <div className="hero__eyebrow">{t('heroEyebrow')}</div>
        <h1 className="hero__title">
          {t('heroTitleBefore')}
          <em>{t('heroTitleEm')}</em>
          {t('heroTitleAfter')}
        </h1>
        <p className="hero__subtitle">{t('heroSubtitle')}</p>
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
          <p>{t('loadingMenu')}</p>
        </div>
      ) : error ? (
        <div className="status-card">
          <p>{t(error)}</p>
          <button className="btn-primary" onClick={() => fetchRecipes(filters, page)}>
            {t('retry')}
          </button>
        </div>
      ) : recipes.length === 0 ? (
        <div className="status-card">
          <p>{t('noMatch')}</p>
        </div>
      ) : (
        <>
          <div className="section-heading">
            <h2>{t('featured')}</h2>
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
              {t('prev')}
            </button>
            <span className="pagination__info">{t('pageOf')(page, totalPages)}</span>
            <button
              className="btn-secondary"
              disabled={page >= totalPages}
              onClick={() => fetchRecipes(filters, page + 1)}
            >
              {t('next')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
