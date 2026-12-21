import React from 'react';

/**
 * Editable ingredient list used in the Create/Edit Recipe form.
 * Each row: name, quantity, unit. Supports add/remove rows.
 */
export default function IngredientList({ ingredients, onChange }) {
  const updateRow = (index, field, value) => {
    const next = ingredients.map((row, i) => (i === index ? { ...row, [field]: value } : row));
    onChange(next);
  };

  const addRow = () => onChange([...ingredients, { name: '', quantity: '', unit: '' }]);
  const removeRow = (index) => onChange(ingredients.filter((_, i) => i !== index));

  return (
    <div className="ingredient-list">
      <label>Ingredients</label>
      {ingredients.map((row, index) => (
        <div className="ingredient-row" key={index}>
          <input
            type="text"
            placeholder="e.g. chicken"
            value={row.name}
            onChange={(e) => updateRow(index, 'name', e.target.value)}
          />
          <input
            type="number"
            placeholder="qty"
            value={row.quantity}
            onChange={(e) => updateRow(index, 'quantity', e.target.value)}
          />
          <input
            type="text"
            placeholder="unit (g, cups, tbsp...)"
            value={row.unit}
            onChange={(e) => updateRow(index, 'unit', e.target.value)}
          />
          <button type="button" onClick={() => removeRow(index)} aria-label="Remove ingredient">
            ✕
          </button>
        </div>
      ))}
      <button type="button" className="btn-secondary" onClick={addRow}>
        + Add Ingredient
      </button>
    </div>
  );
}
