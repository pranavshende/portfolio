import type { QueryClient } from '@tanstack/react-query';
import {
  portfolioQueryKeys,
  fetchProjectsData,
  fetchGithubReposData,
  fetchBlogsManifestData,
  fetchBlogPostsData,
  fetchBlogPostBySlugData,
  fetchProjectBySlugData,
} from '@/hooks/usePortfolioQueries';

// Lazy-loadable route module factories (Home stays eager for instant initial paint)
export const loadAboutPage = () => import('@/pages/About');
export const loadArcadePage = () => import('@/pages/Arcade');
export const loadProjectsPage = () => import('@/pages/ProjectsPage');
export const loadProjectCaseStudyPage = () => import('@/pages/ProjectCaseStudyPage');
export const loadBlogPage = () => import('@/pages/BlogPage');
export const loadBlogPostPage = () => import('@/pages/BlogPostPage');
export const loadPlayGamesPage = () => import('@/pages/PlayGames');
export const loadNotFoundPage = () => import('@/pages/NotFound');
export const loadAdminLoginPage = () => import('@/pages/admin/AdminLogin');
export const loadAdminLayoutPage = () => import('@/pages/admin/AdminLayout');

const prefetchedPaths = new Set<string>();

/**
 * Warms both the route's JS chunk and its React Query cache on hover/focus/touch
 * so navigating feels instantaneous with zero loading flash.
 */
export const prefetchRoute = (path: string, queryClient?: QueryClient): void => {
  if (!path) return;
  const cleanPath = path.split('#')[0].split('?')[0] || '/';

  // Warm JS chunk once per path prefix
  if (!prefetchedPaths.has(cleanPath)) {
    prefetchedPaths.add(cleanPath);

    if (cleanPath === '/about') {
      loadAboutPage().catch(() => {});
    } else if (cleanPath === '/projects') {
      loadProjectsPage().catch(() => {});
    } else if (cleanPath.startsWith('/projects/')) {
      loadProjectCaseStudyPage().catch(() => {});
    } else if (cleanPath === '/blog') {
      loadBlogPage().catch(() => {});
    } else if (cleanPath.startsWith('/blog/')) {
      loadBlogPostPage().catch(() => {});
    } else if (cleanPath === '/arcade') {
      loadArcadePage().catch(() => {});
    } else if (cleanPath === '/playgames') {
      loadPlayGamesPage().catch(() => {});
    }
  }

  // Warm data cache via React Query (deduplicated automatically by staleTime)
  if (!queryClient) return;

  if (cleanPath === '/projects') {
    queryClient.prefetchQuery({ queryKey: portfolioQueryKeys.projects, queryFn: fetchProjectsData, staleTime: 5 * 60 * 1000 });
    queryClient.prefetchQuery({ queryKey: portfolioQueryKeys.githubRepos, queryFn: fetchGithubReposData, staleTime: 10 * 60 * 1000 });
  } else if (cleanPath.startsWith('/projects/')) {
    const slug = cleanPath.replace('/projects/', '').replace(/\/$/, '');
    if (slug) {
      queryClient.prefetchQuery({ queryKey: portfolioQueryKeys.project(slug), queryFn: () => fetchProjectBySlugData(slug), staleTime: 5 * 60 * 1000 });
    }
  } else if (cleanPath === '/blog') {
    queryClient.prefetchQuery({ queryKey: portfolioQueryKeys.blogsManifest, queryFn: fetchBlogsManifestData, staleTime: 10 * 60 * 1000 });
    queryClient.prefetchQuery({ queryKey: portfolioQueryKeys.blogPosts, queryFn: fetchBlogPostsData, staleTime: 5 * 60 * 1000 });
  } else if (cleanPath.startsWith('/blog/')) {
    const slug = cleanPath.replace('/blog/', '').replace(/\/$/, '');
    if (slug) {
      queryClient.prefetchQuery({ queryKey: portfolioQueryKeys.blogPost(slug), queryFn: () => fetchBlogPostBySlugData(slug), staleTime: 5 * 60 * 1000 });
    }
  }
};
