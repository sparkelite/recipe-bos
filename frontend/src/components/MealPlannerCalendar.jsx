import React, { useState } from 'react';
import api from '../api/api';

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const SLOTS = ['breakfast', 'lunch', 'dinner', 'snack'];

/**
 * Drag-and-drop weekly Meal Planner (Phase 4, premium).
 * Drag a recipe card from `availableRecipes` onto a day/slot cell.
 */
export default function MealPlannerCalendar({ weekOf, entries: initialEntries, availableRecipes }) {
  const [entries, setEntries] = useState(initialEntries || []);

  const cellEntry = (day, slot) => entries.find((e) => e.day === day && e.slot === slot);

  const handleDrop = async (day, slot, e) => {
    e.preventDefault();
    const recipeId = e.dataTransfer.getData('recipeId');
    if (!recipeId) return;

    const next = entries.filter((en) => !(en.day === day && en.slot === slot));
    const recipe = availableRecipes.find((r) => r._id === recipeId);
    next.push({ day, slot, recipe });
    setEntries(next);

    await api.post('/mealplanner/entry', { weekOf, day, slot, recipeId });
  };

  return (
    <div className="meal-planner">
      <div className="planner-sidebar">
        <h4>Your Recipes</h4>
        {availableRecipes.map((r) => (
          <div
            key={r._id}
            className="planner-recipe-chip"
            draggable
            onDragStart={(e) => e.dataTransfer.setData('recipeId', r._id)}
          >
            {r.title}
          </div>
        ))}
      </div>

      <table className="planner-grid">
        <thead>
          <tr>
            <th></th>
            {DAYS.map((d) => (
              <th key={d}>{d.toUpperCase()}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SLOTS.map((slot) => (
            <tr key={slot}>
              <td className="slot-label">{slot}</td>
              {DAYS.map((day) => {
                const entry = cellEntry(day, slot);
                return (
                  <td
                    key={day}
                    className="planner-cell"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDrop(day, slot, e)}
                  >
                    {entry ? entry.recipe.title : ''}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
