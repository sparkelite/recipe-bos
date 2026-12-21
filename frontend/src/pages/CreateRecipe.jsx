import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import IngredientList from '../components/IngredientList';
import DropzoneUpload from '../components/DropzoneUpload';

export default function CreateRecipe() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState([{ name: '', quantity: '', unit: '' }]);
  const [instructions, setInstructions] = useState(['']);
  const [tags, setTags] = useState('');
  const [difficulty, setDifficulty] = useState('easy');
  const [prepTimeMinutes, setPrepTimeMinutes] = useState(10);
  const [cookTimeMinutes, setCookTimeMinutes] = useState(20);
  const [servings, setServings] = useState(4);
  const [images, setImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const updateStep = (i, value) => {
    const next = [...instructions];
    next[i] = value;
    setInstructions(next);
  };
  const addStep = () => setInstructions([...instructions, '']);
  const removeStep = (i) => setInstructions(instructions.filter((_, idx) => idx !== i));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append('title', title);
      form.append('description', description);
      form.append('ingredients', JSON.stringify(ingredients));
      form.append('instructions', JSON.stringify(instructions.filter(Boolean)));
      form.append('tags', JSON.stringify(tags.split(',').map((t) => t.trim()).filter(Boolean)));
      form.append('difficulty', difficulty);
      form.append('prepTimeMinutes', prepTimeMinutes);
      form.append('cookTimeMinutes', cookTimeMinutes);
      form.append('servings', servings);
      images.forEach((file) => form.append('images', file));

      const { data } = await api.post('/recipes', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate(`/recipes/${data._id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page create-recipe">
      <h1>Create Recipe</h1>
      <form onSubmit={handleSubmit}>
        <label>Title</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} required />

        <label>Description</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} />

        <DropzoneUpload files={images} onChange={setImages} />

        <IngredientList ingredients={ingredients} onChange={setIngredients} />

        <label>Instructions</label>
        {instructions.map((step, i) => (
          <div className="instruction-row" key={i}>
            <span>{i + 1}.</span>
            <input value={step} onChange={(e) => updateStep(i, e.target.value)} />
            <button type="button" onClick={() => removeStep(i)}>
              ✕
            </button>
          </div>
        ))}
        <button type="button" className="btn-secondary" onClick={addStep}>
          + Add Step
        </button>

        <label>Tags (comma-separated)</label>
        <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="vegan, quick, gluten-free" />

        <div className="form-row">
          <div>
            <label>Difficulty</label>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <div>
            <label>Prep (min)</label>
            <input type="number" value={prepTimeMinutes} onChange={(e) => setPrepTimeMinutes(e.target.value)} />
          </div>
          <div>
            <label>Cook (min)</label>
            <input type="number" value={cookTimeMinutes} onChange={(e) => setCookTimeMinutes(e.target.value)} />
          </div>
          <div>
            <label>Servings</label>
            <input type="number" value={servings} onChange={(e) => setServings(e.target.value)} />
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Publishing...' : 'Publish Recipe'}
        </button>
      </form>
    </div>
  );
}
