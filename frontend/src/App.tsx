import React, { Suspense, lazy, useState, useEffect, useLayoutEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ModeProvider } from '@/contexts/ModeContext';
import { DoodleLayout } from '@/components/DoodleLayout';
import InitialLoader from '@/components/InitialLoader';
import ClassySpinner from '@/components/ClassySpinner';
import Index from '@/pages/Index';
import {
  loadAboutPage,
  loadArcadePage,
  loadProjectsPage,
  loadProjectCaseStudyPage,
  loadBlogPage,
  loadBlogPostPage,
  loadPlayGamesPage,
  loadNotFoundPage,
  loadAdminLoginPage,
  loadAdminLayoutPage,
} from '@/lib/routePrefetch';

const About = lazy(loadAboutPage);
const Arcade = lazy(loadArcadePage);
const ProjectsPage = lazy(loadProjectsPage);
const ProjectCaseStudyPage = lazy(loadProjectCaseStudyPage);
const BlogPage = lazy(loadBlogPage);
const BlogPostPage = lazy(loadBlogPostPage);
const PlayGames = lazy(loadPlayGamesPage);
const NotFound = lazy(loadNotFoundPage);
const AdminLogin = lazy(loadAdminLoginPage);
const AdminLayout = lazy(loadAdminLayoutPage);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // Keep API responses warm across page switches for 5 min
      gcTime: 30 * 60 * 1000,   // Retain inactive cache for 30 min
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const FullscreenFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#faf7f0] dark:bg-[#121316]">
    <div className="p-3.5 rounded-full bg-white/95 dark:bg-[#181920]/95 border-2 border-stone-900 dark:border-stone-700 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000000]">
      <ClassySpinner size="sm" />
    </div>
  </div>
);

const GlobalBackground = () => {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#faf7f0] dark:bg-[#121316] transition-colors duration-200"
      aria-hidden="true"
    >
      {/* Pure CSS media-query & theme-driven responsive background: browser fetches ONLY 1 matching image */}
      <div className="absolute inset-0 global-site-bg opacity-35 md:opacity-30 dark:opacity-25 dark:md:opacity-20 mix-blend-multiply dark:mix-blend-normal" />
      <div className="absolute inset-0 bg-gradient-to-b from-stone-900/[0.015] via-transparent to-stone-900/[0.03] dark:from-black/30 dark:to-black/50" />
    </div>
  );
};

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }

    const html = document.documentElement;
    const prevBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    html.style.scrollBehavior = prevBehavior;
  }, [pathname, hash]);

  return null;
};

const AppRoutes = () => (
  <Routes>
    {/* Shared persistent layout shell: Sidebar & background never unmount during navigation */}
    <Route element={<DoodleLayout />}>
      <Route path="/" element={<Index />} />
      <Route path="/about" element={<About />} />
      <Route path="/art" element={<Navigate to="/" replace />} />
      <Route path="/arcade" element={<Arcade />} />
      <Route path="/projects" element={<ProjectsPage />} />
      <Route path="/projects/:slug" element={<ProjectCaseStudyPage />} />
      <Route path="/blog" element={<BlogPage />} />
      <Route path="/blog/:slug" element={<BlogPostPage />} />
    </Route>

    {/* Standalone fullscreen routes */}
    <Route
      path="/playgames"
      element={
        <Suspense fallback={<FullscreenFallback />}>
          <PlayGames />
        </Suspense>
      }
    />

    {/* Secure Admin Workspace Routes */}
    <Route
      path="/admin/login"
      element={
        <Suspense fallback={<FullscreenFallback />}>
          <AdminLogin />
        </Suspense>
      }
    />
    <Route
      path="/admin/*"
      element={
        <Suspense fallback={<FullscreenFallback />}>
          <AdminLayout />
        </Suspense>
      }
    />
    <Route
      path="/admin"
      element={
        <Suspense fallback={<FullscreenFallback />}>
          <AdminLayout />
        </Suspense>
      }
    />

    <Route
      path="*"
      element={
        <Suspense fallback={<FullscreenFallback />}>
          <NotFound />
        </Suspense>
      }
    />
  </Routes>
);

const checkInitialSkipLoader = (): boolean => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return true;

  // Bot / Crawler detection: immediately render full DOM so headless browsers/crawlers index full content
  const ua = navigator.userAgent || '';
  const isBot = /bot|crawler|spider|crawling|google|bing|msnbot|slurp|yandex|duckduck|baiduspider|twitterbot|facebookexternalhit|rogerbot|linkedinbot|embedly|quora|whatsapp|pinterest|slackbot|perplexity|applebot|chatgpt|gptbot/i.test(ua);
  if (isBot) return true;

  // Skip splash on direct subpage hits or repeat reloads in the same browser session
  const p = window.location.pathname;
  if (p.startsWith('/projects/') || p.startsWith('/blog/') || p.startsWith('/admin') || window.location.search.includes('nobanner')) {
    return true;
  }

  try {
    if (sessionStorage.getItem('portfolio_splash_seen') === '1') {
      return true;
    }
    sessionStorage.setItem('portfolio_splash_seen', '1');
  } catch {}

  return false;
};

const App = () => {
  const [showSplash, setShowSplash] = useState(() => !checkInitialSkipLoader());

  useLayoutEffect(() => {
    const preLoader = document.getElementById('pre-react-loader');
    if (preLoader) {
      preLoader.remove();
    }
  }, []);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ModeProvider>
          <BrowserRouter>
            <GlobalBackground />
            <ScrollToTop />
            <AppRoutes />
          </BrowserRouter>
          {showSplash && (
            <InitialLoader onComplete={handleSplashComplete} />
          )}
        </ModeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
