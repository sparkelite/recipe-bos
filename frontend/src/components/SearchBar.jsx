import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

/**
 * Faceted search bar for the Discovery Engine (Phase 2).
 */
export default function SearchBar({ onSearch }) {
  const { t } = useLanguage();
  const [filters, setFilters] = useState({
    q: '',
    ingredients: '',
    exclude: '',
    difficulty: '',
    maxTime: '',
    sort: 'newest',
  });

  const update = (field, value) => setFilters((f) => ({ ...f, [field]: value }));

  const submit = (e) => {
    e.preventDefault();
    const cleaned = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
    onSearch(cleaned);
  };

  return (
    <form className="search-bar" onSubmit={submit}>
      <input
        type="text"
        placeholder={t('searchPlaceholder')}
        value={filters.q}
        onChange={(e) => update('q', e.target.value)}
      />
      <input
        type="text"
        placeholder={t('mustInclude')}
        value={filters.ingredients}
        onChange={(e) => update('ingredients', e.target.value)}
      />
      <input
        type="text"
        placeholder={t('exclude')}
        value={filters.exclude}
        onChange={(e) => update('exclude', e.target.value)}
      />
      <select value={filters.difficulty} onChange={(e) => update('difficulty', e.target.value)}>
        <option value="">{t('anyDifficulty')}</option>
        <option value="easy">{t('easy')}</option>
        <option value="medium">{t('medium')}</option>
        <option value="hard">{t('hard')}</option>
      </select>
      <select value={filters.maxTime} onChange={(e) => update('maxTime', e.target.value)}>
        <option value="">{t('anyTime')}</option>
        <option value="15">{t('under15')}</option>
        <option value="30">{t('under30')}</option>
        <option value="60">{t('under60')}</option>
      </select>
      <select value={filters.sort} onChange={(e) => update('sort', e.target.value)}>
        <option value="newest">{t('newest')}</option>
        <option value="rating">{t('topRated')}</option>
        <option value="time">{t('quickest')}</option>
      </select>
      <button type="submit" className="btn-primary search-bar__submit">
        {t('explore')}
      </button>
    </form>
  );
}
