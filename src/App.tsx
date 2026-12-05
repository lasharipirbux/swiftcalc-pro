import { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react';
import { categories, getAllCalculators } from './data/calculatorsData';
import { HOME_POPULAR_CALCULATOR_IDS, getCategoryPopularCalculators } from './data/internalLinks';
import { CalculatorItem, CalculationHistoryItem } from './types';
import { Header } from './components/Header';
import { BrandLogo } from './components/BrandLogo';
import { Sidebar } from './components/Sidebar';
import { FavoritesModal } from './components/FavoritesModal';
import { HistoryModal } from './components/HistoryModal';
import { StaticPage } from './components/StaticPages';
import { SeoHead, StaticPageId } from './components/SeoHead';
import { getCalculatorSlug, findCalculatorBySlug } from './utils/slugs';
import { SITE_NAME, SUPPORT_EMAIL } from './config/site';
import { CurrencyCode, getInitialCurrency, saveCurrencyPreference } from './utils/currency';
import {
  ArrowRight,
  ArrowDown,
  ArrowUp,
  ArrowLeft,
  ChevronRight,
  Star,
  Layers,
  Calculator as CalcIcon,
  DollarSign,
  Briefcase,
  Home,
  HeartPulse,
  Calendar,
  Zap,
  GraduationCap,
  Cpu,
  Building,
  Car,
  Utensils,
  BarChart3,
  Wifi,
  Sun,
  Moon,
  Mail,
} from 'lucide-react';

const CalculatorView = lazy(() =>
  import('./components/CalculatorView').then((m) => ({ default: m.CalculatorView }))
);

export default function App() {
  const allCalculators = useMemo(() => getAllCalculators(), []);

  const normalizePath = (p: string) => {
    const trimmed = p.replace(/\/+$/, '');
    return trimmed === '' ? '/' : trimmed;
  };

  // Current path / route state
  const [currentPath, setCurrentPath] = useState<string>(() => normalizePath(window.location.pathname));
  const [selectedCategory, setSelectedCategory] = useState<string | null>(() => {
    const p = normalizePath(window.location.pathname);
    if (p.startsWith('/category/')) {
      const catId = p.replace('/category/', '');
      if (categories.some((c) => c.id === catId)) return catId;
    }
    return null;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const categoriesRef = useRef<HTMLElement>(null);

  // Favorites & History state with localStorage
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('calcnaseeb_favorites');
      return saved ? JSON.parse(saved) : ['basic-calc', 'loan-calc', 'health-bmi-calc'];
    } catch {
      return ['basic-calc', 'loan-calc'];
    }
  });

  const [history, setHistory] = useState<CalculationHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('calcnaseeb_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('calcnaseeb_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [currency, setCurrency] = useState<CurrencyCode>(() => getInitialCurrency());

  // Modals
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Show Back to Top button after scrolling down ~300px
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Determine active calculator based on currentPath
  const activeCalculator = useMemo(() => {
    if (
      currentPath.startsWith('/') &&
      currentPath.length > 1 &&
      !['/about', '/contact', '/privacy', '/terms', '/disclaimer'].includes(currentPath) &&
      !currentPath.startsWith('/category/')
    ) {
      return findCalculatorBySlug(currentPath, allCalculators) || null;
    }
    return null;
  }, [currentPath, allCalculators]);

  // Normalize legacy flat calculator URLs (e.g. /bmi-calculator) to /calculator/bmi-calculator
  useEffect(() => {
    if (activeCalculator) {
      const canonicalSlug = getCalculatorSlug(activeCalculator);
      if (currentPath !== canonicalSlug) {
        window.history.replaceState({}, '', canonicalSlug);
        setCurrentPath(canonicalSlug);
      }
    }
  }, [activeCalculator, currentPath]);

  // Sync browser popstate (back / forward buttons)
  useEffect(() => {
    const handlePopState = () => {
      const p = normalizePath(window.location.pathname);
      setCurrentPath(p);
      if (p.startsWith('/category/')) {
        const catId = p.replace('/category/', '');
        setSelectedCategory(categories.some((c) => c.id === catId) ? catId : null);
      } else {
        setSelectedCategory(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Update localStorage and Dark Mode
  useEffect(() => {
    try {
      localStorage.setItem('calcnaseeb_favorites', JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem('calcnaseeb_history', JSON.stringify(history));
    } catch {}
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem('calcnaseeb_theme', darkMode ? 'dark' : 'light');
      if (darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch {}
  }, [darkMode]);

  const handleChangeCurrency = (nextCurrency: CurrencyCode) => {
    setCurrency(nextCurrency);
    saveCurrencyPreference(nextCurrency);
  };

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCalculator = (calc: CalculatorItem) => {
    const slug = getCalculatorSlug(calc);
    navigateTo(slug);
  };

  const handleSelectCategory = (catId: string | null) => {
    setSelectedCategory(catId);
    setSearchQuery('');
    if (catId) {
      navigateTo(`/category/${catId}`);
    } else {
      navigateTo('/');
    }
  };

  const handleBackToHome = () => {
    setSelectedCategory(null);
    setSearchQuery('');
    navigateTo('/');
  };

  const handleScrollToCategories = () => {
    categoriesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Category page calculators
  const categoryCalculators = useMemo(() => {
    if (!selectedCategory) return [];
    return allCalculators.filter((c) => c.categoryId === selectedCategory);
  }, [allCalculators, selectedCategory]);

  // 8 Popular Calculators for the active category
  const categoryPopularCalculators = useMemo(() => {
    if (!selectedCategory) return [];
    return getCategoryPopularCalculators(selectedCategory, allCalculators);
  }, [allCalculators, selectedCategory]);

  // 12 Popular Calculators (mixed categories)
  const popularCalculators = useMemo(() => {
    return HOME_POPULAR_CALCULATOR_IDS.map((id) => allCalculators.find((c) => c.id === id)).filter(
      (c): c is CalculatorItem => Boolean(c)
    );
  }, [allCalculators]);

  const handleToggleFavorite = (calcId: string) => {
    setFavorites((prev) =>
      prev.includes(calcId) ? prev.filter((id) => id !== calcId) : [...prev, calcId]
    );
  };

  const handleSaveHistory = (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => {
    const newItem: CalculationHistoryItem = {
      ...item,
      id: Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
    };
    setHistory((prev) => [newItem, ...prev].slice(0, 50));
  };

  const getCategoryName = (catId: string) => {
    const cat = categories.find((c) => c.id === catId);
    return cat ? cat.name : 'General';
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Calculator':
        return <CalcIcon className="w-5 h-5" />;
      case 'DollarSign':
        return <DollarSign className="w-5 h-5" />;
      case 'Briefcase':
        return <Briefcase className="w-5 h-5" />;
      case 'Home':
        return <Home className="w-5 h-5" />;
      case 'HeartPulse':
        return <HeartPulse className="w-5 h-5" />;
      case 'Calendar':
        return <Calendar className="w-5 h-5" />;
      case 'Zap':
        return <Zap className="w-5 h-5" />;
      case 'GraduationCap':
        return <GraduationCap className="w-5 h-5" />;
      case 'Cpu':
        return <Cpu className="w-5 h-5" />;
      case 'Building':
        return <Building className="w-5 h-5" />;
      case 'Car':
        return <Car className="w-5 h-5" />;
      case 'Utensils':
        return <Utensils className="w-5 h-5" />;
      case 'BarChart3':
        return <BarChart3 className="w-5 h-5" />;
      case 'Wifi':
        return <Wifi className="w-5 h-5" />;
      default:
        return <Layers className="w-5 h-5" />;
    }
  };

  const staticPageId: StaticPageId | null = ['/about', '/contact', '/privacy', '/terms', '/disclaimer'].includes(currentPath)
    ? (currentPath.replace('/', '') as StaticPageId)
    : null;
  const isHomePage = currentPath === '/';
  const isNotFound = !isHomePage && !staticPageId && !activeCalculator && !selectedCategory;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      
      {/* Centralized SEO Metadata, Canonical, Open Graph & JSON-LD */}
      <SeoHead
        currentPath={currentPath}
        activeCalculator={activeCalculator}
        selectedCategory={selectedCategory}
        staticPage={staticPageId}
        isNotFound={isNotFound}
        totalCalculators={allCalculators.length}
      />

      {/* Header */}
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSelectCalculator={handleSelectCalculator}
        onLogoClick={handleBackToHome}
        onOpenFavorites={() => setIsFavoritesOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        hideSearch={isHomePage}
        currency={currency}
        onChangeCurrency={handleChangeCurrency}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {staticPageId ? (
          <StaticPage
            page={staticPageId}
            onBack={handleBackToHome}
          />
        ) : activeCalculator ? (
          <Suspense
            fallback={
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Loading calculator...
              </div>
            }
          >
            <CalculatorView
              calculator={activeCalculator}
              categoryName={getCategoryName(activeCalculator.categoryId)}
              onBack={handleBackToHome}
              isFavorite={favorites.includes(activeCalculator.id)}
              onToggleFavorite={handleToggleFavorite}
              onSaveHistory={handleSaveHistory}
              onSelectCalculator={handleSelectCalculator}
              onSelectCategory={handleSelectCategory}
              currency={currency}
            />
          </Suspense>
        ) : selectedCategory ? (
          /* Category View (Lists calculators in the chosen category + Sidebar) */
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <a
                href="/"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  handleBackToHome();
                }}
                className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Home</span>
              </a>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 items-start">
              <Sidebar
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={handleSelectCategory}
              />

              <div className="flex-1 w-full space-y-6">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                        {getCategoryName(selectedCategory)}
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {categories.find((c) => c.id === selectedCategory)?.description}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
                      {categoryCalculators.length} calculators
                    </span>
                  </div>
                </div>

                {categoryPopularCalculators.length > 0 && (
                  <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      Popular Calculators
                    </h2>
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                      {categoryPopularCalculators.map((calc) => {
                        const calcSlug = getCalculatorSlug(calc);
                        return (
                          <a
                            key={calc.id}
                            href={calcSlug}
                            onClick={(e) => {
                              e.preventDefault();
                              handleSelectCalculator(calc);
                            }}
                            className="p-3 sm:p-3.5 bg-slate-50 dark:bg-slate-800/40 hover:bg-purple-50/70 dark:hover:bg-purple-950/30 border border-slate-200 dark:border-slate-800 hover:border-purple-500 dark:hover:border-purple-400 rounded-xl cursor-pointer transition-all group flex items-center justify-between gap-2"
                          >
                            <span className="text-xs sm:text-sm font-semibold leading-snug text-slate-800 dark:text-slate-200 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                              {calc.name}
                            </span>
                            <ChevronRight
                              className="w-4 h-4 text-slate-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 shrink-0 transform group-hover:translate-x-0.5 transition-transform"
                              aria-hidden="true"
                            />
                          </a>
                        );
                      })}
                    </div>
                  </section>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {categoryCalculators.map((calc) => {
                    const isFav = favorites.includes(calc.id);
                    return (
                      <div
                        key={calc.id}
                        onClick={() => handleSelectCalculator(calc)}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-emerald-500 dark:hover:border-emerald-500 transition-all cursor-pointer group shadow-sm hover:shadow-md flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h2 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                              <a
                                href={getCalculatorSlug(calc)}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleSelectCalculator(calc);
                                }}
                                className="hover:underline focus:outline-none"
                              >
                                {calc.name}
                              </a>
                            </h2>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleFavorite(calc.id);
                              }}
                              className="text-slate-300 dark:text-slate-700 hover:text-amber-500 transition-colors shrink-0"
                            >
                              <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                            </button>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                            {calc.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          <span>{getCategoryName(calc.categoryId)}</span>
                          <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {selectedCategory === 'datetime' && (
                  <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
                    <section className="space-y-2.5">
                      <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        What Date &amp; Time Calculators Do
                      </h2>
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        Our Date &amp; Time calculators handle everyday calendar, scheduling, and elapsed-time math without manual counting or timezone mistakes. Whether you need to find your exact age in years, months, and days, measure the gap between two calendar dates, or add and subtract days from a project deadline, each tool runs instant calendar-aware calculations in your browser. You can also count weekday-only working days, convert global time zones, plan cross-city meetings, check leap years, look up ISO week numbers, and convert Unix epoch timestamps for software debugging. Every calculation accounts for varying month lengths and leap-year February dates automatically, giving students, developers, HR teams, and travelers fast, reliable answers.
                      </p>
                    </section>

                    <section className="space-y-2.5">
                      <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        How to Use These Calculators
                      </h2>
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        Browse the Date &amp; Time grid above and select any tool that matches your task. Enter your starting date, target date, clock hours, or number of days using the standard format shown inside each input label, such as YYYY-MM-DD or HH:MM. Results update immediately below the inputs along with secondary breakdowns like total weeks, hours, or business days. To switch tasks quickly, pick another calculator from the grid, save frequent tools with the star icon, or revisit recent runs in History. All calculations run locally in your browser with zero sign-up required.
                      </p>
                    </section>

                    <section className="space-y-3">
                      <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        Frequently Asked Questions
                      </h2>
                      <div className="flex flex-col gap-3">
                        <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                            What date format should I enter in these calculators?
                          </h3>
                          <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            Most date fields use the standard YYYY-MM-DD format, such as 2026-11-28, while time inputs accept 24-hour HH:MM or HH:MM:SS values for accurate results.
                          </p>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                            Do the date and age tools account for leap years?
                          </h3>
                          <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            Yes. Calendar calculators automatically include February 29 in leap years and adjust for 28-, 30-, and 31-day months when computing exact durations.
                          </p>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                            How do working days calculators handle weekends?
                          </h3>
                          <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            Working Days and Add Business Days tools exclude Saturdays and Sundays by default, letting you measure Monday-through-Friday schedules cleanly.
                          </p>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                            Are my entered dates or timestamps stored on a server?
                          </h3>
                          <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            No. Every Date &amp; Time calculation runs directly in your browser, and only optional History or Favorites entries stay on your device.
                          </p>
                        </div>
                      </div>
                    </section>
                  </article>
                )}
              </div>
            </div>
          </div>
        ) : isNotFound ? (
          /* Clean 404 Not Found View (prevents soft-404 duplicate content) */
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-12 shadow-xl max-w-2xl mx-auto my-8 text-center space-y-5">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              404 Error
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Page Not Found
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              The calculator or page you requested could not be found. Explore our {allCalculators.length}+ free online calculators or return to the homepage.
            </p>
            <div className="pt-2">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  handleBackToHome();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Browse All Calculators</span>
              </a>
            </div>
          </div>
        ) : (
          /* Home Landing Page */
          <div className="space-y-16 pb-4">
            
            {/* 1) Full-Screen Hero Section (fits header + hero inside first screen) */}
            <section className="relative min-h-[calc(100svh-128px)] max-h-[calc(100svh-128px)] sm:min-h-[calc(100vh-128px)] sm:max-h-[calc(100vh-128px)] flex flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white px-6 py-8 sm:px-12 sm:py-10 shadow-xl border border-emerald-700/50">
              <div className="max-w-3xl mx-auto text-center space-y-4 sm:space-y-5">
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                  {allCalculators.length} Free Online Calculators
                </h1>
                <p className="text-sm sm:text-lg text-emerald-100/90 max-w-2xl mx-auto leading-relaxed">
                  Instant, accurate calculators for finance, real estate, construction, health, education, and everyday math.
                </p>

                <div className="pt-2 flex flex-col items-center gap-3.5">
                  <button
                    type="button"
                    onClick={handleScrollToCategories}
                    className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-emerald-950 font-bold text-base sm:text-lg shadow-lg shadow-amber-500/20 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-300 focus:ring-offset-2 focus:ring-offset-emerald-900"
                  >
                    <span>Start Calculating</span>
                    <ArrowDown className="w-5 h-5" />
                  </button>
                  <p className="text-xs sm:text-sm font-medium text-emerald-100/80 tracking-wide">
                    Free &bull; No login &bull; Works on mobile
                  </p>
                </div>
              </div>
            </section>

            {/* 2) 14 Category Cards Grid (below the hero / first screen) */}
            <section ref={categoriesRef} id="browse-categories" className="space-y-5 scroll-mt-24">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    Browse by Category
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Select any of our {categories.length} specialized categories to explore its calculators.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {categories.map((cat) => (
                  <a
                    key={cat.id}
                    href={`/category/${cat.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSelectCategory(cat.id);
                    }}
                    className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 rounded-2xl p-5 transition-all group shadow-sm hover:shadow-md flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors shrink-0">
                          {getCategoryIcon(cat.iconName)}
                        </div>
                        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                          {cat.calculators.length} calculators
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-1">
                        {cat.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3.5 mt-4 border-t border-slate-100 dark:border-slate-800/80 text-xs font-semibold text-slate-600 dark:text-slate-300 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                      <span>Explore tools</span>
                      <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                    </div>
                  </a>
                ))}
              </div>
            </section>

            {/* 3) Popular Calculators Section (12 Small Cards) */}
            <section className="space-y-5">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    Popular Calculators
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Quick access to our most frequently used everyday calculators.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                {popularCalculators.map((calc) => {
                  const calcSlug = getCalculatorSlug(calc);
                  return (
                    <a
                      key={calc.id}
                      href={calcSlug}
                      onClick={(e) => {
                        e.preventDefault();
                        handleSelectCalculator(calc);
                      }}
                      className="p-3 sm:p-3.5 bg-white dark:bg-slate-900 hover:bg-purple-50/70 dark:hover:bg-purple-950/30 border border-slate-200 dark:border-slate-800 hover:border-purple-500 dark:hover:border-purple-400 rounded-xl cursor-pointer transition-all group shadow-sm hover:shadow-md flex items-center justify-between gap-2"
                    >
                      <span className="text-xs sm:text-sm font-semibold leading-snug text-slate-800 dark:text-slate-200 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                        {calc.name}
                      </span>
                      <ChevronRight
                        className="w-4 h-4 text-slate-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 shrink-0 transform group-hover:translate-x-0.5 transition-transform"
                        aria-hidden="true"
                      />
                    </a>
                  );
                })}
              </div>
            </section>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-[#0F172A] border-t border-slate-800 pt-12 pb-24 sm:py-12 mt-14 text-center text-xs text-[#94A3B8]">
        <div className="max-w-7xl mx-auto px-4 sm:pr-16 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
            <a
              href="/"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                handleBackToHome();
              }}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <BrandLogo className="w-7 h-7" />
              <span className="font-bold text-[#E2E8F0] group-hover:text-emerald-400 transition-colors">{SITE_NAME}</span>
              <span className="text-[#94A3B8]">· {allCalculators.length} Free Online Calculators Portal</span>
            </a>

            <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-5 sm:gap-6 font-medium">
              <a
                href="/about"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/about');
                }}
                className="text-[#E2E8F0] hover:text-emerald-400 active:text-emerald-400 transition-colors"
              >
                About Us
              </a>
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/contact');
                }}
                className="text-[#E2E8F0] hover:text-emerald-400 active:text-emerald-400 transition-colors"
              >
                Contact Us
              </a>
              <a
                href="/privacy"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/privacy');
                }}
                className="text-[#E2E8F0] hover:text-emerald-400 active:text-emerald-400 transition-colors"
              >
                Privacy Policy
              </a>
              <a
                href="/terms"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/terms');
                }}
                className="text-[#E2E8F0] hover:text-emerald-400 active:text-emerald-400 transition-colors"
              >
                Terms &amp; Conditions
              </a>
              <a
                href="/disclaimer"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/disclaimer');
                }}
                className="text-[#E2E8F0] hover:text-emerald-400 active:text-emerald-400 transition-colors"
              >
                Disclaimer
              </a>
              <button
                type="button"
                onClick={() => setDarkMode(!darkMode)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500/60 text-[#E2E8F0] hover:text-emerald-400 active:text-emerald-400 transition-colors"
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {darkMode ? <Sun className="w-3.5 h-3.5 text-emerald-400" /> : <Moon className="w-3.5 h-3.5 text-emerald-400" />}
                <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
            </nav>

            <p className="text-[#94A3B8]">© {new Date().getFullYear()} {SITE_NAME} · By Naseeb. All rights reserved.</p>
          </div>

          <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-center gap-1.5 text-xs text-[#94A3B8]">
            <Mail className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
            <span>Contact:</span>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="text-[#E2E8F0] hover:text-emerald-400 active:text-emerald-400 transition-colors font-medium break-all"
            >
              {SUPPORT_EMAIL}
            </a>
          </div>
        </div>
      </footer>

      {/* Back to Top Button */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        title="Back to top"
        className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 w-10 h-10 rounded-full bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 shadow-lg shadow-emerald-600/25 dark:shadow-emerald-950/50 border border-emerald-500/30 flex items-center justify-center transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
          showBackToTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <ArrowUp className="w-4 h-4 stroke-[2.5]" />
      </button>

      {/* Modals */}
      <FavoritesModal
        isOpen={isFavoritesOpen}
        onClose={() => setIsFavoritesOpen(false)}
        favoriteIds={favorites}
        allCalculators={allCalculators}
        onSelectCalculator={(calc) => {
          setIsFavoritesOpen(false);
          handleSelectCalculator(calc);
        }}
        onRemoveFavorite={handleToggleFavorite}
      />

      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onClearHistory={() => setHistory([])}
        allCalculators={allCalculators}
        onSelectCalculator={(calc) => {
          setIsHistoryOpen(false);
          handleSelectCalculator(calc);
        }}
      />

    </div>
  );
}
