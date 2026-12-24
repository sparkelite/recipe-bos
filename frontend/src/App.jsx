import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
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

function InstallAppButton() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIosTip, setShowIosTip] = useState(false);

  const isIos =
    typeof navigator !== 'undefined' &&
    /iphone|ipad|ipod/i.test(navigator.userAgent) &&
    !window.MSStream;

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (isInstalled || (!deferredPrompt && !isIos)) return null;

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setDeferredPrompt(null);
    } else if (isIos) {
      setShowIosTip((prev) => !prev);
    }
  };

  return (
    <div className="install-wrap">
      <button type="button" className="btn-install" onClick={handleInstall}>
        <span aria-hidden="true">⬇</span> Install App
      </button>
      {showIosTip && (
        <div className="ios-tip" role="dialog" aria-label="Install on iPhone">
          <p>
            Tap <strong>Share</strong> in Safari, then choose{' '}
            <strong>Add to Home Screen</strong> to install RecipeBox.
          </p>
          <button type="button" className="btn-secondary" onClick={() => setShowIosTip(false)}>
            Got it
          </button>
        </div>
      )}
    </div>
  );
}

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
          <InstallAppButton />
          <Link to="/" className="nav-desktop">Discover</Link>
          {loggedIn && <Link to="/feed" className="nav-desktop">Feed</Link>}
          {loggedIn && <Link to="/cookbooks" className="nav-desktop">Cookbooks</Link>}
          {loggedIn && <Link to="/planner" className="nav-desktop">Planner</Link>}
          {loggedIn && (
            <Link to="/create" className="nav-cta nav-desktop">
              + New Recipe
            </Link>
          )}
          {loggedIn ? (
            <button className="btn-link" onClick={logout}>
              Log Out
            </button>
          ) : (
            <>
              <Link to="/login" className="nav-desktop">Log In</Link>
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

function BottomNav() {
  useLocation();
  const loggedIn = !!localStorage.getItem('recipebox_token');

  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      <NavLink to="/" end className="bottom-nav__item">
        <span className="bottom-nav__icon" aria-hidden="true">⌂</span>
        <span>Discover</span>
      </NavLink>
      {loggedIn ? (
        <>
          <NavLink to="/feed" className="bottom-nav__item">
            <span className="bottom-nav__icon" aria-hidden="true">✦</span>
            <span>Feed</span>
          </NavLink>
          <NavLink to="/create" className="bottom-nav__item bottom-nav__item--create">
            <span className="bottom-nav__icon" aria-hidden="true">+</span>
            <span>Create</span>
          </NavLink>
          <NavLink to="/cookbooks" className="bottom-nav__item">
            <span className="bottom-nav__icon" aria-hidden="true">▤</span>
            <span>Books</span>
          </NavLink>
          <NavLink to="/planner" className="bottom-nav__item">
            <span className="bottom-nav__icon" aria-hidden="true">◫</span>
            <span>Planner</span>
          </NavLink>
        </>
      ) : (
        <>
          <NavLink to="/login" className="bottom-nav__item">
            <span className="bottom-nav__icon" aria-hidden="true">◉</span>
            <span>Log In</span>
          </NavLink>
          <NavLink to="/register" className="bottom-nav__item bottom-nav__item--create">
            <span className="bottom-nav__icon" aria-hidden="true">♛</span>
            <span>Sign Up</span>
          </NavLink>
        </>
      )}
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
            <span className="app-footer__note">Web &amp; Mobile Culinary App</span>
          </div>
        </footer>
        <BottomNav />
      </div>
    </BrowserRouter>
  );
}
