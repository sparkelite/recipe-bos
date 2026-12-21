import React from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Feed from './pages/Feed';
import RecipeDetail from './pages/RecipeDetail';
import CreateRecipe from './pages/CreateRecipe';
import Cookbooks from './pages/Cookbooks';
import MealPlanner from './pages/MealPlanner';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import './styles/app.css';

function NavBar() {
  const navigate = useNavigate();
  useLocation();
  const loggedIn = !!localStorage.getItem('recipebox_token');

  const logout = () => {
    localStorage.removeItem('recipebox_token');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        🍲 RecipeBox
      </Link>
      <div className="nav-links">
        <Link to="/">Discover</Link>
        {loggedIn && <Link to="/feed">Feed</Link>}
        {loggedIn && <Link to="/create">New Recipe</Link>}
        {loggedIn && <Link to="/cookbooks">Cookbooks</Link>}
        {loggedIn && <Link to="/planner">Planner</Link>}
        {loggedIn ? (
          <button className="btn-link" onClick={logout}>
            Log Out
          </button>
        ) : (
          <>
            <Link to="/login">Log In</Link>
            <Link to="/register">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <NavBar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/feed" element={<Feed />} />
          <Route path="/recipes/:id" element={<RecipeDetail />} />
          <Route path="/create" element={<CreateRecipe />} />
          <Route path="/cookbooks" element={<Cookbooks />} />
          <Route path="/planner" element={<MealPlanner />} />
          <Route path="/users/:id" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
