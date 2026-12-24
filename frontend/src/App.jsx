import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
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

function LanguageToggle() {
  const { lang, setLang } = useLanguage();
  return (
    <label className="lang-select-wrap" aria-label="Select language">
      <span className="lang-select-icon" aria-hidden="true">🌐</span>
      <select
        className="lang-select"
        value={lang}
        onChange={(e) => setLang(e.target.value)}
      >
        <option value="en">English</option>
        <option value="ta">தமிழ்</option>
      </select>
    </label>
  );
}

function LanguageModal() {
  const { hasChosen, setLang } = useLanguage();
  if (hasChosen) return null;

  return (
    <div className="lang-modal-backdrop" role="dialog" aria-modal="true" aria-label="Choose language">
      <div className="lang-modal">
        <div className="lang-modal__crest" aria-hidden="true">♛</div>
        <h2>Choose Your Language</h2>
        <p className="lang-modal__ta">உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்</p>
        <div className="lang-modal__choices">
          <button type="button" className="lang-choice" onClick={() => setLang('en')}>
            <strong>English</strong>
            <span>Explore recipes in English</span>
          </button>
          <button type="button" className="lang-choice" onClick={() => setLang('ta')}>
            <strong>தமிழ்</strong>
            <span>தமிழில் சமையல் குறிப்புகள்</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function InstallAppButton() {
  const { t } = useLanguage();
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
        <span aria-hidden="true">⬇</span> {t('installApp')}
      </button>
      {showIosTip && (
        <div className="ios-tip" role="dialog" aria-label="Install on iPhone">
          <p>{t('iosTip')}</p>
          <button type="button" className="btn-secondary" onClick={() => setShowIosTip(false)}>
            {t('gotIt')}
          </button>
        </div>
      )}
    </div>
  );
}

function NavBar() {
  const { t } = useLanguage();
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
          <LanguageToggle />
          <InstallAppButton />
          <Link to="/" className="nav-desktop">{t('discover')}</Link>
          {loggedIn && <Link to="/feed" className="nav-desktop">{t('feed')}</Link>}
          {loggedIn && <Link to="/cookbooks" className="nav-desktop">{t('cookbooks')}</Link>}
          {loggedIn && <Link to="/planner" className="nav-desktop">{t('planner')}</Link>}
          {loggedIn && (
            <Link to="/create" className="nav-cta nav-desktop">
              {t('newRecipe')}
            </Link>
          )}
          {loggedIn ? (
            <button className="btn-link" onClick={logout}>
              {t('logout')}
            </button>
          ) : (
            <>
              <Link to="/login" className="nav-desktop">{t('login')}</Link>
              <Link to="/register" className="nav-cta">
                {t('signup')}
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

function BottomNav() {
  const { t } = useLanguage();
  useLocation();
  const loggedIn = !!localStorage.getItem('recipebox_token');

  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      <NavLink to="/" end className="bottom-nav__item">
        <span className="bottom-nav__icon" aria-hidden="true">⌂</span>
        <span>{t('discover')}</span>
      </NavLink>
      {loggedIn ? (
        <>
          <NavLink to="/feed" className="bottom-nav__item">
            <span className="bottom-nav__icon" aria-hidden="true">✦</span>
            <span>{t('feed')}</span>
          </NavLink>
          <NavLink to="/create" className="bottom-nav__item bottom-nav__item--create">
            <span className="bottom-nav__icon" aria-hidden="true">+</span>
            <span>{t('create')}</span>
          </NavLink>
          <NavLink to="/cookbooks" className="bottom-nav__item">
            <span className="bottom-nav__icon" aria-hidden="true">▤</span>
            <span>{t('books')}</span>
          </NavLink>
          <NavLink to="/planner" className="bottom-nav__item">
            <span className="bottom-nav__icon" aria-hidden="true">◫</span>
            <span>{t('planner')}</span>
          </NavLink>
        </>
      ) : (
        <>
          <NavLink to="/login" className="bottom-nav__item">
            <span className="bottom-nav__icon" aria-hidden="true">◉</span>
            <span>{t('login')}</span>
          </NavLink>
          <NavLink to="/register" className="bottom-nav__item bottom-nav__item--create">
            <span className="bottom-nav__icon" aria-hidden="true">♛</span>
            <span>{t('signup')}</span>
          </NavLink>
        </>
      )}
    </nav>
  );
}

function AppFooter() {
  const { t } = useLanguage();
  return (
    <footer className="app-footer">
      <div className="app-footer__inner">
        <span className="brand__text">♛ RecipeBox</span>
        <span className="app-footer__divider" />
        <span className="app-footer__note">{t('footerNote')}</span>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <div className="app-shell">
          <LanguageModal />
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
          <AppFooter />
          <BottomNav />
        </div>
      </BrowserRouter>
    </LanguageProvider>
  );
}
