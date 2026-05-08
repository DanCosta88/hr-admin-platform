import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, User, Clock, ChevronLeft, Copy, Twitter, Linkedin } from 'lucide-react';
import { motion } from 'motion/react';
import { toast, Toaster } from 'sonner';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';

export const route = { path: 'blog/:slug' };

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  category?: string;
  author?: string;
  created_at?: string;
  tags?: string[];
}

function formatDate(d?: string) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function readingTime(content: string) {
  return Math.ceil(content.split(' ').length / 200);
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [related, setRelated] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [postRes, allRes] = await Promise.all([
          fetch(`/api/v1/blog/posts/${slug}`),
          fetch('/api/v1/blog/posts?per_page=10'),
        ]);
        if (!postRes.ok) throw new Error();
        const postData = await postRes.json();
        setPost(postData);
        const allData = await allRes.json().catch(() => []);
        const all: BlogPost[] = Array.isArray(allData) ? allData : allData.posts ?? [];
        setRelated(all.filter(p => p.slug !== slug).slice(0, 2));
      } catch {
        setError('Unable to load article. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  const shareTwitter = () => {
    if (!post) return;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(window.location.href)}`, '_blank');
  };

  const shareLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`, '_blank');
  };

  if (loading) return (
    <div className="bg-black min-h-screen">
      <NavBar />
      <div className="max-w-3xl mx-auto px-6 pt-32 pb-16 animate-pulse space-y-4">
        <div className="h-4 bg-zinc-800 rounded w-1/4" />
        <div className="h-12 bg-zinc-800 rounded w-3/4" />
        <div className="h-4 bg-zinc-800 rounded w-1/2" />
        <div className="h-96 bg-zinc-800 rounded mt-8" />
      </div>
    </div>
  );

  if (error || !post) return (
    <div className="bg-black min-h-screen">
      <NavBar />
      <div className="max-w-3xl mx-auto px-6 pt-32 text-center">
        <p className="text-zinc-400">{error || 'Article not found.'}</p>
        <Link to="/blog" className="text-blue-400 hover:underline mt-4 inline-block">← Back to Blog</Link>
      </div>
    </div>
  );

  const mins = readingTime(post.content);

  return (
    <div className="bg-black min-h-screen">
      <Toaster theme="dark" />
      <NavBar />

      <div className="max-w-3xl mx-auto px-6 pt-28 pb-16">
        <Link to="/blog" className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-blue-400 transition mb-8">
          <ChevronLeft className="w-4 h-4" /> Back to Blog
        </Link>

        <motion.article initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {post.category && (
            <span className="inline-block mb-4 px-3 py-1 bg-blue-600/20 text-blue-400 text-sm rounded font-medium">
              {post.category}
            </span>
          )}

          <h1 className="text-4xl font-bold text-white mb-6 leading-tight" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            {post.title}
          </h1>

          <div className="flex flex-wrap gap-4 text-sm text-zinc-500 mb-8">
            {post.author && (
              <span className="flex items-center gap-1.5"><User className="w-4 h-4" />{post.author}</span>
            )}
            {post.created_at && (
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" />{formatDate(post.created_at)}</span>
            )}
            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{mins} min read</span>
          </div>

          <div className="border-t border-zinc-800 mb-8" />

          <div
            className="text-zinc-300 leading-relaxed prose-custom"
            style={{
              fontSize: '1rem',
              lineHeight: '1.8',
            }}
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          <style>{`
            .prose-custom h1, .prose-custom h2, .prose-custom h3, .prose-custom h4 {
              color: white;
              font-family: 'Space Grotesk', sans-serif;
              font-weight: 700;
              margin-top: 2rem;
              margin-bottom: 1rem;
            }
            .prose-custom h2 { font-size: 1.5rem; }
            .prose-custom h3 { font-size: 1.25rem; }
            .prose-custom p { margin-bottom: 1rem; color: rgb(212 212 216); }
            .prose-custom ul, .prose-custom ol { margin: 1rem 0 1rem 1.5rem; color: rgb(212 212 216); }
            .prose-custom li { margin-bottom: 0.5rem; }
            .prose-custom a { color: rgb(96 165 250); }
            .prose-custom strong { color: white; }
            .prose-custom blockquote { border-left: 3px solid rgb(37 99 235); padding-left: 1rem; color: rgb(161 161 170); margin: 1.5rem 0; }
          `}</style>

          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-10">
              {post.tags.map(tag => (
                <span key={tag} className="px-3 py-1 bg-zinc-800 text-zinc-400 text-xs rounded-full">{tag}</span>
              ))}
            </div>
          )}

          <div className="mt-10 pt-8 border-t border-zinc-800">
            <p className="text-zinc-400 text-sm mb-3">Share this article</p>
            <div className="flex gap-3">
              <button onClick={shareTwitter} className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm rounded-lg transition">
                <Twitter className="w-4 h-4" /> Twitter
              </button>
              <button onClick={shareLinkedIn} className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm rounded-lg transition">
                <Linkedin className="w-4 h-4" /> LinkedIn
              </button>
              <button onClick={copyLink} className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm rounded-lg transition">
                <Copy className="w-4 h-4" /> Copy Link
              </button>
            </div>
          </div>
        </motion.article>

        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Related Articles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map(p => (
                <Link
                  key={p.id}
                  to={`/blog/${p.slug}`}
                  className="bg-zinc-900 rounded-xl p-5 border border-zinc-800 hover:border-blue-600 transition-colors block"
                >
                  {p.category && (
                    <span className="text-xs px-2 py-1 bg-blue-600/20 text-blue-400 rounded mb-2 inline-block">{p.category}</span>
                  )}
                  <h3 className="text-white font-bold line-clamp-2 mb-2 text-sm leading-snug">{p.title}</h3>
                  {p.excerpt && <p className="text-zinc-500 text-xs line-clamp-2">{p.excerpt}</p>}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-16 bg-gradient-to-r from-blue-900/50 to-zinc-900 rounded-xl p-8 border border-blue-900/30">
          <h3 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Need HR Help?</h3>
          <p className="text-zinc-400 mb-6">Book a free consultation with our team of experts and get a customized HR strategy for your business.</p>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-all"
          >
            Book Free Consultation
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
