import React, { useEffect, useState } from 'react';
import api from '../api/api';

/**
 * Digital Cookbooks (Phase 4) - user-owned recipe collections.
 */
export default function Cookbooks() {
  const [cookbooks, setCookbooks] = useState([]);
  const [name, setName] = useState('');

  const load = () => api.get('/cookbooks/mine').then(({ data }) => setCookbooks(data));

  useEffect(() => {
    load();
  }, []);

  const createCookbook = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await api.post('/cookbooks', { name, isPublic: true });
    setName('');
    load();
  };

  return (
    <div className="page cookbooks-page">
      <h1>My Cookbooks</h1>
      <form onSubmit={createCookbook} className="new-cookbook-form">
        <input
          placeholder='New collection name (e.g. "Sunday Brunch Ideas")'
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit">Create</button>
      </form>

      <div className="cookbook-grid">
        {cookbooks.map((cb) => (
          <div className="cookbook-card" key={cb._id}>
            <h3>{cb.name}</h3>
            <p>{cb.recipes.length} recipes</p>
          </div>
        ))}
      </div>
    </div>
  );
}
