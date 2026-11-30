import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const portfolioQueryKeys = {
  siteSettings: ['siteSettings'] as const,
  projects: ['projects'] as const,
  project: (slug: string) => ['project', slug] as const,
  blogsManifest: ['blogsManifest'] as const,
  blogPosts: ['blogPosts'] as const,
  blogPost: (slug: string) => ['blogPost', slug] as const,
  githubRepos: ['githubRepos'] as const,
};

export const DEFAULT_SITE_SETTINGS = {
  siteName: 'Pranav Shende Portfolio',
  heroGreeting: "Hi there! I'm Pranav 👋",
  heroBio: 'An aspiring forward deployed engineer dedicated to building scalable backend architectures and AI solutions.',
  contactEmail: 'pranavshende97@gmail.com',
  githubUrl: 'https://github.com/PranavShende',
  linkedinUrl: 'https://linkedin.com/in/pranavshende',
  resumeDriveUrl: 'https://drive.google.com/drive/folders/1z3-tvjY5U1OP90Dls4IfLwV10E8e4qij?usp=sharing',
  hideBlogThumbnailsOnHome: false,
};

export const readCachedSiteSettings = () => {
  if (typeof window === 'undefined') return DEFAULT_SITE_SETTINGS;
  try {
    const cached = localStorage.getItem('site_settings');
    if (cached) {
      return { ...DEFAULT_SITE_SETTINGS, ...JSON.parse(cached) };
    }
  } catch {}
  return DEFAULT_SITE_SETTINGS;
};

export const fetchSiteSettingsData = async () => {
  const res: any = await api.getSettings();
  const s = res?.data || res;
  const current = readCachedSiteSettings();
  if (!s || typeof s !== 'object') return current;

  const nextSettings = {
    ...current,
    heroGreeting: s.heroGreeting ?? current.heroGreeting,
    heroBio: s.heroBio ?? current.heroBio,
    contactEmail: s.contactEmail ?? current.contactEmail,
    githubUrl: s.githubUrl ?? current.githubUrl,
    linkedinUrl: s.linkedinUrl ?? current.linkedinUrl,
    resumeDriveUrl: s.resumeDriveUrl ?? current.resumeDriveUrl,
    hideBlogThumbnailsOnHome:
      typeof s.hideBlogThumbnailsOnHome === 'boolean'
        ? s.hideBlogThumbnailsOnHome
        : s.hideBlogThumbnailsOnHome === 'true',
  };

  try {
    localStorage.setItem('site_settings', JSON.stringify(nextSettings));
  } catch {}

  return nextSettings;
};

export const fetchProjectsData = async (): Promise<any[]> => {
  const res: any = await api.getProjects();
  return Array.isArray(res?.data) ? res.data : [];
};

export const fetchProjectBySlugData = async (slug: string): Promise<any | null> => {
  const res: any = await api.getProject(slug);
  return res?.data || null;
};

export const fetchBlogsManifestData = async (): Promise<any[]> => {
  const res = await fetch('/blogs-manifest.json');
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : [];
};

export const fetchBlogPostsData = async (): Promise<any[]> => {
  const res: any = await api.getBlogPosts();
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res)) return res;
  return [];
};

export const fetchBlogPostBySlugData = async (slug: string): Promise<any | null> => {
  const res: any = await api.getBlogPostBySlug(slug);
  return res?.data || null;
};

export const fetchGithubReposData = async (): Promise<any[]> => {
  const res = await fetch('https://api.github.com/users/pranavshende/repos?sort=updated&per_page=100');
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : [];
};

export const useSiteSettingsQuery = () =>
  useQuery({
    queryKey: portfolioQueryKeys.siteSettings,
    queryFn: fetchSiteSettingsData,
    initialData: readCachedSiteSettings,
    staleTime: 5 * 60 * 1000,
  });

export const useProjectsQuery = () =>
  useQuery({
    queryKey: portfolioQueryKeys.projects,
    queryFn: fetchProjectsData,
    staleTime: 5 * 60 * 1000,
  });

export const useProjectDetailQuery = (slug?: string, enabled = true) =>
  useQuery({
    queryKey: portfolioQueryKeys.project(slug || ''),
    queryFn: () => fetchProjectBySlugData(slug!),
    enabled: Boolean(slug) && enabled,
    staleTime: 5 * 60 * 1000,
  });

export const useBlogsManifestQuery = () =>
  useQuery({
    queryKey: portfolioQueryKeys.blogsManifest,
    queryFn: fetchBlogsManifestData,
    staleTime: 10 * 60 * 1000,
  });

export const useBlogPostsQuery = () =>
  useQuery({
    queryKey: portfolioQueryKeys.blogPosts,
    queryFn: fetchBlogPostsData,
    staleTime: 5 * 60 * 1000,
  });

export const useBlogPostDetailQuery = (slug?: string) => {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: portfolioQueryKeys.blogPost(slug || ''),
    queryFn: () => fetchBlogPostBySlugData(slug!),
    enabled: Boolean(slug),
    staleTime: 5 * 60 * 1000,
    placeholderData: () => {
      if (!slug) return undefined;
      const posts = queryClient.getQueryData<any[]>(portfolioQueryKeys.blogPosts);
      const fromPosts = posts?.find((p) => p.slug === slug);
      if (fromPosts) return fromPosts;
      const manifest = queryClient.getQueryData<any[]>(portfolioQueryKeys.blogsManifest);
      return manifest?.find((p) => p.slug === slug);
    },
  });
};

export const useGithubReposQuery = () =>
  useQuery({
    queryKey: portfolioQueryKeys.githubRepos,
    queryFn: fetchGithubReposData,
    staleTime: 10 * 60 * 1000,
  });
