import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, BookOpen, Clock, Calendar, ArrowRight, ArrowUpRight, 
  Sparkles, Tag, Layers, User, ChevronRight, Filter, Eye, TrendingUp
} from 'lucide-react';
import { PageSeo } from '@/components/PageSeo';
import { useQueryClient } from '@tanstack/react-query';
import { useBlogsManifestQuery, useBlogPostsQuery } from '@/hooks/usePortfolioQueries';
import { prefetchRoute } from '@/lib/routePrefetch';
import useAnalytics from '@/hooks/useAnalytics';
import useBlogStats from '@/hooks/useBlogStats';

import { LoadingThumbnail, resolveCustomPhoto } from '@/components/LoadingThumbnail';
import { getCleanExcerpt } from '@/lib/excerpt';

const resolveBlogCover = (url?: string): string | null => {
  return resolveCustomPhoto(url);
};

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category?: string;
  excerpt: string;
  content: string;
  tags?: string[];
  coverImageUrl?: string;
  author?: string;
  readingTimeMinutes?: number;
  publishedAt?: string;
  createdAt?: string;
  viewCount?: number;
  impressionCount?: number;
  displayOrder?: number;
}

const sortPostsByDisplayOrder = (list: BlogPost[]): BlogPost[] => {
  return [...list].sort((a, b) => {
    const orderA = a.displayOrder && a.displayOrder > 0 ? a.displayOrder : 9999;
    const orderB = b.displayOrder && b.displayOrder > 0 ? b.displayOrder : 9999;
    if (orderA !== orderB) return orderA - orderB;
    const dateA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const dateB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    return dateB - dateA;
  });
};

const CATEGORIES = [
  'All',
  'Enterprise AI & Architecture',
  'LLMs & Retrieval-Augmented Generation',
  'Machine Learning & Predictive Analytics',
  'CleanTech & Big Data',
  'Full-Stack & System Design',
  'Civic-Tech & Digital Governance',
  'Hackathons & Achievements'
];

export const BlogPage: React.FC = () => {
  useAnalytics();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const { getStats: getBlogStatsItem, recordImpressions: recordBlogImpressionsBatch } = useBlogStats();

  const { data: manifestPosts, isLoading: isManifestLoading } = useBlogsManifestQuery();
  const { data: apiPosts, isLoading: isApiPostsLoading } = useBlogPostsQuery();

  const posts = useMemo<BlogPost[]>(() => {
    if (apiPosts && apiPosts.length > 0) return sortPostsByDisplayOrder(apiPosts);
    if (manifestPosts && manifestPosts.length > 0) return sortPostsByDisplayOrder(manifestPosts);
    return [];
  }, [apiPosts, manifestPosts]);

  const loading = posts.length === 0 && (isManifestLoading || isApiPostsLoading);

  // Track impressions for visible blog cards
  useEffect(() => {
    if (posts && posts.length > 0) {
      const slugs = posts.map((p) => p.slug).filter(Boolean);
      recordBlogImpressionsBatch(slugs);
    }
  }, [posts, recordBlogImpressionsBatch]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesCategory = 
        selectedCategory === 'All' || 
        post.category?.toLowerCase() === selectedCategory.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const cleanDesc = getCleanExcerpt(post.excerpt, post.content);
      const matchesSearch = 
        !q ||
        post.title?.toLowerCase().includes(q) ||
        cleanDesc.toLowerCase().includes(q) ||
        post.tags?.some((t) => t.toLowerCase().includes(q)) ||
        post.category?.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [posts, selectedCategory, searchQuery]);

  return (
    <>
      <PageSeo
        title="Technical Blog & Architectural Insights | Pranav Shende"
        description="In-depth engineering deep-dives, system design breakdowns, LLM architectures, and backend case studies by Pranav Shende."
        canonicalPath="/blog"
        keywords={[
          'Technical Blog Pranav Shende',
          'System Design Articles',
          'LLM RAG Pipelines',
          'Model Context Protocol',
          'Distributed Systems',
          'PostgreSQL Performance',
          'Kafka Architecture'
        ]}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          'name': 'Pranav Shende Technical Engineering Journal',
          'description': 'System design, LLMs, RAG, and scalable engineering articles by Pranav Shende.',
          'url': 'https://pranavshende.online/blog',
          'author': {
            '@type': 'Person',
            'name': 'Pranav Shende',
            'url': 'https://pranavshende.online/'
          }
        }}
      />
      <div className="max-w-6xl mx-auto space-y-10 py-4 sm:py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-stone-500 font-mono">
          <Link to="/" className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
          <span className="text-stone-900 dark:text-stone-100 font-semibold">
            Technical Blog
          </span>
        </nav>

        {/* Hero Section */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xs bg-[#8b2323]/5 text-[#8b2323] dark:text-rose-400 border border-[#8b2323] text-xs font-serif font-bold tracking-widest shadow-[1.5px_1.5px_0px_#1c1917]">
            <span>[技術誌]</span>
            <span>Architecture & Systems Engineering Journal</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold font-serif text-stone-900 dark:text-stone-100 tracking-tight">
            Technical Blog & Insights
          </h1>

          <p className="max-w-2xl text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed">
            Architectural breakdowns, LLM pipelines, distributed system benchmarks, and engineering lessons 
            by <strong className="font-semibold text-stone-900 dark:text-stone-100">Pranav Shende</strong>.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="space-y-4">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by topic, architecture, keyword (e.g., Fastify, RAG, Kafka, Gemini)..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl border-2 border-stone-900 dark:border-stone-700 bg-white dark:bg-[#181920] text-xs sm:text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000000] focus:outline-hidden transition-all"
            />
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer border-2 border-stone-900 dark:border-stone-700 ${
                    active
                      ? 'bg-[#8b2323] text-white shadow-[2px_2px_0px_#1c1917]'
                      : 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-200 shadow-[2px_2px_0px_#1c1917] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#1c1917]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Articles Grid */}
        {loading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-8 h-8 border-2 border-[#8b2323] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-stone-500 font-mono">Fetching published engineering articles...</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="py-24 text-center space-y-3 rounded-3xl bg-white dark:bg-[#181920] border-2 border-stone-900 dark:border-stone-700 shadow-[4px_4px_0px_#1c1917] p-8">
            <BookOpen className="w-10 h-10 mx-auto text-stone-400 opacity-60" />
            <h3 className="text-base font-bold text-stone-800 dark:text-stone-200">No Articles Match Your Search</h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              Try adjusting your search query or selecting "All" to browse all published articles.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post, idx) => {
              const readTime = post.readingTimeMinutes || 5;
              const dateStr = post.publishedAt || post.createdAt
                ? new Date(post.publishedAt || post.createdAt!).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'Recent';
              const stats = getBlogStatsItem(post.slug, post.viewCount || 0, post.impressionCount || 0);

              return (
                <motion.article
                  key={post.id || post.slug}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="group rounded-3xl bg-white/95 dark:bg-[#181920]/95 border-2 border-stone-900 dark:border-stone-700 shadow-[4px_4px_0px_#1c1917] dark:shadow-[4px_4px_0px_#000000] hover:shadow-[2px_2px_0px_#1c1917] hover:translate-x-[1px] hover:translate-y-[1px] transition-all duration-200 overflow-hidden flex flex-col"
                >
                  {/* Cover Image: only rendered if custom photo from Supabase bucket exists */}
                  {resolveCustomPhoto(post.coverImageUrl) ? (
                    <Link
                      to={`/blog/${post.slug}`}
                      onMouseEnter={() => prefetchRoute(`/blog/${post.slug}`, queryClient)}
                      onFocus={() => prefetchRoute(`/blog/${post.slug}`, queryClient)}
                      className="block"
                    >
                      <LoadingThumbnail
                        src={resolveCustomPhoto(post.coverImageUrl)}
                        alt={post.title}
                        aspectClass="aspect-video w-full border-b-2 border-stone-900 dark:border-stone-700"
                        badge={(
                          <span className="px-2.5 py-0.5 rounded-xs bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border border-stone-900 font-bold font-serif text-[10px] tracking-wide shadow-[1.5px_1.5px_0px_#1c1917]">
                            {post.category || (post.tags && post.tags[0]) || 'Engineering'}
                          </span>
                        )}
                      />
                    </Link>
                  ) : null}

                  {/* Body */}
                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-4">
                    <div className="space-y-2.5">
                      {!resolveCustomPhoto(post.coverImageUrl) && (
                        <div>
                          <span className="px-2.5 py-0.5 rounded-xs bg-[#8b2323]/5 dark:bg-stone-800 text-[#8b2323] dark:text-rose-400 border border-[#8b2323]/30 dark:border-stone-700 font-bold font-serif text-[10px] tracking-wide inline-block">
                            {post.category || (post.tags && post.tags[0]) || 'Engineering'}
                          </span>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-stone-500 font-mono">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-stone-400" />
                          <span>{dateStr}</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-stone-400" />
                          <span>{readTime} min read</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-stone-700 dark:text-stone-300 font-semibold" title={`${stats.views} total views`}>
                          <Eye className="w-3 h-3 text-[#8b2323] dark:text-rose-400" />
                          <span>{stats.views}</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-stone-700 dark:text-stone-300 font-semibold" title={`${stats.impressions} impressions`}>
                          <TrendingUp className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          <span>{stats.impressions}</span>
                        </span>
                      </div>

                      <h2 className="text-base sm:text-lg font-bold font-serif text-stone-900 dark:text-stone-100 group-hover:text-[#8b2323] dark:group-hover:text-rose-400 transition-colors line-clamp-2 leading-snug">
                        <Link
                          to={`/blog/${post.slug}`}
                          onMouseEnter={() => prefetchRoute(`/blog/${post.slug}`, queryClient)}
                          onFocus={() => prefetchRoute(`/blog/${post.slug}`, queryClient)}
                        >
                          {post.title}
                        </Link>
                      </h2>

                      <p className="text-xs text-stone-600 dark:text-stone-300 line-clamp-3 leading-relaxed">
                        {getCleanExcerpt(post.excerpt, post.content, 180)}
                      </p>
                    </div>

                    {/* Footer */}
                    <div className="pt-4 border-t-2 border-stone-900/15 dark:border-stone-800 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs text-stone-700 dark:text-stone-300 font-bold">
                        <User className="w-3.5 h-3.5 text-[#8b2323]" />
                        <span>{post.author || 'Pranav Shende'}</span>
                      </div>

                      <Link
                        to={`/blog/${post.slug}`}
                        onMouseEnter={() => prefetchRoute(`/blog/${post.slug}`, queryClient)}
                        onFocus={() => prefetchRoute(`/blog/${post.slug}`, queryClient)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#8b2323] dark:text-rose-400 group-hover:translate-x-0.5 transition-transform"
                      >
                        <span>Read</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};

export default BlogPage;