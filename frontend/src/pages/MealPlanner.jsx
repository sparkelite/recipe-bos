import React, { useEffect, useState } from 'react';
import api from '../api/api';
import MealPlannerCalendar from '../components/MealPlannerCalendar';

function mondayOf(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff)).toISOString().slice(0, 10);
}

export default function MealPlanner() {
  const [weekOf] = useState(mondayOf(new Date()));
  const [entries, setEntries] = useState([]);
  const [recipes, setRecipes] = useState([]);

  useEffect(() => {
    api.get('/mealplanner', { params: { weekOf } }).then(({ data }) => setEntries(data.entries || []));
    api.get('/recipes', { params: { limit: 20 } }).then(({ data }) => setRecipes(data.recipes));
  }, [weekOf]);

  return (
    <div className="page mealplanner-page">
      <h1>Meal Planner</h1>
      <p className="premium-badge">Premium feature — week of {weekOf}</p>
      <MealPlannerCalendar weekOf={weekOf} entries={entries} availableRecipes={recipes} />
    </div>
  );
}
