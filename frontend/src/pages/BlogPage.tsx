import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, User } from 'lucide-react';
import { motion } from 'motion/react';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  category?: string;
  author?: string;
  created_at?: string;
  tags?: string[];
}

const CATEGORIES = ['All', 'Compliance', 'Culture', 'Performance', 'Strategy', 'Leadership'];

function formatDate(d?: string) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function useDebounce<T>(value: T, delay: number): T {
  const [dv, setDv] = useState(value);
  useEffect(() => {
    const h = setTimeout(() => setDv(value), delay);
    return () => clearTimeout(h);
  }, [value, delay]);
  return dv;
}

function SkeletonCard() {
  return (
    <div className="bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 animate-pulse">
      <div className="p-6 space-y-3">
        <div className="h-4 bg-zinc-800 rounded w-1/4" />
        <div className="h-6 bg-zinc-800 rounded w-3/4" />
        <div className="h-4 bg-zinc-800 rounded w-full" />
        <div className="h-4 bg-zinc-800 rounded w-2/3" />
        <div className="h-4 bg-zinc-800 rounded w-1/3 mt-4" />
      </div>
    </div>
  );
}

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const fetchPosts = useCallback(async (reset = false) => {
    if (reset) setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (activeCategory !== 'All') params.set('category', activeCategory);
      params.set('page', reset ? '1' : String(page));
      params.set('per_page', '9');
      const res = await fetch(`/api/v1/blog/posts?${params}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      const newPosts: BlogPost[] = Array.isArray(data) ? data : data.posts ?? [];
      const total = data.total ?? newPosts.length;
      const currentPage = reset ? 1 : page;
      if (reset) {
        setPosts(newPosts);
        setPage(1);
      } else {
        setPosts(prev => [...prev, ...newPosts]);
      }
      setHasMore(currentPage * 9 < total);
    } catch {
      setError('Unable to load posts. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, activeCategory, page]);

  useEffect(() => {
    fetchPosts(true);
  }, [debouncedSearch, activeCategory]);

  const loadMore = () => {
    setPage(p => p + 1);
    fetchPosts(false);
  };

  return (
    <div className="bg-black min-h-screen">
      <NavBar />

      <section className="bg-zinc-950 pt-32 pb-16 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="inline-block mb-4 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium">
              HR Knowledge Hub
            </span>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              HR Insights & News
            </h1>
            <p className="text-zinc-400 text-xl max-w-2xl mx-auto">
              Expert perspectives from our team of seasoned HR professionals
            </p>
          </motion.div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeCategory === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative sm:ml-auto sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search articles..."
              className="w-full pl-9 pr-3 py-2.5 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition"
            />
          </div>
        </div>

        {error && <div className="text-center py-16 text-zinc-400">{error}</div>}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : posts.length === 0 && !error ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">📄</div>
            <h3 className="text-white font-bold text-xl mb-2">No articles found</h3>
            <p className="text-zinc-500">Try a different category or search term.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post, i) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 hover:border-blue-600 transition-colors flex flex-col"
                >
                  <div className="p-6 flex flex-col flex-1">
                    {post.category && (
                      <span className="inline-block mb-3 px-2 py-1 bg-blue-600/20 text-blue-400 text-xs rounded font-medium">
                        {post.category}
                      </span>
                    )}
                    <h3 className="text-white font-bold text-lg mb-2 line-clamp-2 leading-snug" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="text-zinc-400 text-sm line-clamp-3 mb-4 leading-relaxed">{post.excerpt}</p>
                    )}
                    <div className="mt-auto flex items-center justify-between text-xs text-zinc-500">
                      <div className="flex items-center gap-3">
                        {post.author && (
                          <span className="flex items-center gap-1"><User className="w-3 h-3" />{post.author}</span>
                        )}
                        {post.created_at && (
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(post.created_at)}</span>
                        )}
                      </div>
                      <Link to={`/blog/${post.slug}`} className="text-blue-400 hover:text-blue-300 font-medium transition-colors whitespace-nowrap">
                        Read More →
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {hasMore && (
              <div className="text-center mt-10">
                <button
                  onClick={loadMore}
                  className="px-8 py-3 border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white rounded-xl transition-all font-medium"
                >
                  Load More Articles
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <Footer />
    </div>
  );
}
