import React, { useState } from 'react';

/**
 * Faceted search bar for the Discovery Engine (Phase 2).
 * Emits a filters object matching the /api/recipes query params:
 *   q, ingredients, exclude, tags, difficulty, maxTime, minRating, sort
 */
export default function SearchBar({ onSearch }) {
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
    // Drop empty fields so the query string stays clean.
    const cleaned = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
    onSearch(cleaned);
  };

  return (
    <form className="search-bar" onSubmit={submit}>
      <input
        type="text"
        placeholder="Search recipes..."
        value={filters.q}
        onChange={(e) => update('q', e.target.value)}
      />
      <input
        type="text"
        placeholder="Must include (e.g. chicken, rice)"
        value={filters.ingredients}
        onChange={(e) => update('ingredients', e.target.value)}
      />
      <input
        type="text"
        placeholder="Exclude (e.g. onions)"
        value={filters.exclude}
        onChange={(e) => update('exclude', e.target.value)}
      />
      <select value={filters.difficulty} onChange={(e) => update('difficulty', e.target.value)}>
        <option value="">Any difficulty</option>
        <option value="easy">Easy</option>
        <option value="medium">Medium</option>
        <option value="hard">Hard</option>
      </select>
      <select value={filters.maxTime} onChange={(e) => update('maxTime', e.target.value)}>
        <option value="">Any time</option>
        <option value="15">Under 15 min</option>
        <option value="30">Under 30 min</option>
        <option value="60">Under 60 min</option>
      </select>
      <select value={filters.sort} onChange={(e) => update('sort', e.target.value)}>
        <option value="newest">Newest</option>
        <option value="rating">Top rated</option>
        <option value="time">Quickest</option>
      </select>
      <button type="submit" className="btn-primary search-bar__submit">
        Explore
      </button>
    </form>
  );
}
