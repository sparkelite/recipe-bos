import React, { createContext, useContext, useEffect, useState } from 'react';

const UI = {
  en: {
    discover: 'Discover',
    feed: 'Feed',
    cookbooks: 'Cookbooks',
    planner: 'Planner',
    newRecipe: '+ New Recipe',
    create: 'Create',
    books: 'Books',
    login: 'Log In',
    signup: 'Sign Up',
    logout: 'Log Out',
    installApp: 'Install App',
    iosTip: 'Tap Share in Safari, then choose Add to Home Screen to install RecipeBox.',
    gotIt: 'Got it',
    heroEyebrow: 'The Culinary Archive',
    heroTitleBefore: 'Crafted for ',
    heroTitleEm: 'Connoisseurs',
    heroTitleAfter: ' & Home Chefs',
    heroSubtitle:
      'Discover signature recipes, curate heirloom cookbooks, and savor dishes shared by a refined community of cooks.',
    featured: 'Featured Creations',
    loadingMenu: 'Preparing the royal menu...',
    loading: 'Loading...',
    noMatch: 'No recipes match those filters. Try loosening a constraint.',
    apiError: 'Unable to reach the RecipeBox server right now. Please tap Retry in a moment.',
    retry: 'Retry',
    prev: '← Prev',
    next: 'Next →',
    pageOf: (p, t) => `Page ${p} of ${t}`,
    searchPlaceholder: 'Search recipes...',
    mustInclude: 'Must include (e.g. chicken, rice)',
    exclude: 'Exclude (e.g. onions)',
    anyDifficulty: 'Any difficulty',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    anyTime: 'Any time',
    under15: 'Under 15 min',
    under30: 'Under 30 min',
    under60: 'Under 60 min',
    newest: 'Newest',
    topRated: 'Top rated',
    quickest: 'Quickest',
    explore: 'Explore',
    min: 'min',
    minTotal: 'min total',
    servings: 'servings',
    by: 'by',
    chef: 'Chef',
    ingredients: 'Ingredients',
    instructions: 'Instructions',
    nutrition: 'Nutrition (per serving)',
    calories: 'Calories',
    protein: 'Protein',
    carbs: 'Carbs',
    fat: 'Fat',
    myFeed: 'My Feed',
    myCookbooks: 'My Cookbooks',
    mealPlanner: 'Meal Planner',
    footerNote: 'Web & Mobile Culinary App',
    bilingualNote: 'Switch between English and தமிழ் anytime',
  },
  ta: {
    discover: 'கண்டறி',
    feed: 'பகிர்வுகள்',
    cookbooks: 'சமையல் புத்தகம்',
    planner: 'திட்டமிடல்',
    newRecipe: '+ புதிய சமையல்',
    create: 'உருவாக்கு',
    books: 'புத்தகம்',
    login: 'உள்நுழை',
    signup: 'பதிவு செய்',
    logout: 'வெளியேறு',
    installApp: 'செயலி நிறுவு',
    iosTip: 'Safari-ல் Share அழுத்தி, Add to Home Screen தேர்வு செய்து RecipeBox செயலியை நிறுவலாம்.',
    gotIt: 'புரிந்தது',
    heroEyebrow: 'ராயல் சமையல் களஞ்சியம்',
    heroTitleBefore: 'சுவைப்பிரியர்களுக்காக ',
    heroTitleEm: 'ராயல்',
    heroTitleAfter: ' சமையல் கலை',
    heroSubtitle:
      '100+ உலகளாவிய மற்றும் தென்னிந்திய சிறப்பு சமையல் குறிப்புகள் — தமிழ் மற்றும் ஆங்கிலத்தில் ஒரே இடத்தில்.',
    featured: 'சிறப்பு சமையல் குறிப்புகள்',
    loadingMenu: 'ராயல் மெனு தயாராகிறது...',
    loading: 'ஏற்றுகிறது...',
    noMatch: 'இந்த வடிப்பானுக்குப் பொருந்தும் சமையல் குறிப்புகள் இல்லை.',
    apiError: 'தற்போது RecipeBox சேவையகத்தைத் தொடர்புகொள்ள முடியவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயலவும்.',
    retry: 'மீண்டும் முயல்',
    prev: '← முந்தையது',
    next: 'அடுத்தது →',
    pageOf: (p, t) => `பக்கம் ${p} / ${t}`,
    searchPlaceholder: 'சமையல் குறிப்பைத் தேடு...',
    mustInclude: 'இருக்க வேண்டியவை (எ.கா. chicken, rice)',
    exclude: 'தவிர்க்க வேண்டியவை (எ.கா. onions)',
    anyDifficulty: 'எந்த நிலையும்',
    easy: 'எளிது',
    medium: 'நடுத்தரம்',
    hard: 'கடினம்',
    anyTime: 'எந்த நேரமும்',
    under15: '15 நிமிடத்திற்குள்',
    under30: '30 நிமிடத்திற்குள்',
    under60: '60 நிமிடத்திற்குள்',
    newest: 'புதியவை',
    topRated: 'அதிக மதிப்பீடு',
    quickest: 'விரைவானவை',
    explore: 'தேடு',
    min: 'நிமி',
    minTotal: 'நிமிடம் மொத்தம்',
    servings: 'பரிமாறல்',
    by: 'சமையல்:',
    chef: 'செஃப்',
    ingredients: 'தேவையான பொருட்கள்',
    instructions: 'செய்முறை',
    nutrition: 'ஊட்டச்சத்து (ஒரு பரிமாறலுக்கு)',
    calories: 'கலோரி',
    protein: 'புரதம்',
    carbs: 'கார்போஹைட்ரேட்',
    fat: 'கொழுப்பு',
    myFeed: 'என் பகிர்வுகள்',
    myCookbooks: 'என் சமையல் புத்தகங்கள்',
    mealPlanner: 'உணவு திட்டமிடல்',
    footerNote: 'வலை & மொபைல் சமையல் செயலி',
    bilingualNote: 'English மற்றும் தமிழ் இடையே எப்போது வேண்டுமானாலும் மாற்றலாம்',
  },
};

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  toggleLang: () => {},
  t: (key) => UI.en[key] ?? key,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem('recipebox_lang');
      return saved === 'ta' ? 'ta' : 'en';
    } catch {
      return 'en';
    }
  });

  const [hasChosen, setHasChosen] = useState(() => {
    try {
      return localStorage.getItem('recipebox_lang_chosen') === '1';
    } catch {
      return true;
    }
  });

  const setLang = (next) => {
    setLangState(next);
    setHasChosen(true);
    try {
      localStorage.setItem('recipebox_lang', next);
      localStorage.setItem('recipebox_lang_chosen', '1');
    } catch {}
  };

  const toggleLang = () => setLang(lang === 'en' ? 'ta' : 'en');

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = (key) => (UI[lang] && UI[lang][key] !== undefined ? UI[lang][key] : UI.en[key] ?? key);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, hasChosen, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
