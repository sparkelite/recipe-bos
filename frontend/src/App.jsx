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
      <div className="navbar__inner">
        <Link to="/" className="brand">
          <span className="brand__crest" aria-hidden="true">♛</span>
          <span className="brand__text">RecipeBox</span>
        </Link>
        <div className="nav-links">
          <Link to="/">Discover</Link>
          {loggedIn && <Link to="/feed">Feed</Link>}
          {loggedIn && <Link to="/cookbooks">Cookbooks</Link>}
          {loggedIn && <Link to="/planner">Planner</Link>}
          {loggedIn && (
            <Link to="/create" className="nav-cta">
              + New Recipe
            </Link>
          )}
          {loggedIn ? (
            <button className="btn-link" onClick={logout}>
              Log Out
            </button>
          ) : (
            <>
              <Link to="/login">Log In</Link>
              <Link to="/register" className="nav-cta">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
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
        <footer className="app-footer">
          <div className="app-footer__inner">
            <span className="brand__text">♛ RecipeBox</span>
            <span className="app-footer__divider" />
            <span className="app-footer__note">Curated Kitchens · Timeless Flavors</span>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}
