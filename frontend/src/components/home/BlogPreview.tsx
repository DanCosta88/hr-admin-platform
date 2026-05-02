import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight, Tag } from 'lucide-react';

interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  published_at: string;
  author: string;
}

const fallbackPosts: Post[] = [
  { id: 1, title: '2024 HR Compliance Checklist for Multi-State Employers', slug: '2024-hr-compliance-checklist', excerpt: 'Managing employees across multiple states means navigating a maze of different laws. Here\'s your complete compliance checklist for 2024.', category: 'Compliance', published_at: '2024-11-15', author: 'Sarah Chang' },
  { id: 2, title: 'How to Build a Performance Management System That Actually Works', slug: 'performance-management-system', excerpt: 'Most performance reviews are dreaded by both managers and employees. Here\'s how to design a system that drives real improvement and retains top talent.', category: 'Performance', published_at: '2024-10-28', author: 'Mendi Bitner' },
  { id: 3, title: 'The True Cost of a Bad Hire — And How to Avoid It', slug: 'true-cost-bad-hire', excerpt: 'Hiring mistakes are expensive. We break down the real financial impact and the recruiting practices that help you get it right the first time.', category: 'Recruitment', published_at: '2024-10-10', author: 'Bobby Nath' },
];

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function BlogPreview() {
  const [posts, setPosts] = useState<Post[]>(fallbackPosts);

  useEffect(() => {
    fetch('/api/v1/blog/posts?limit=3')
      .then(r => r.json())
      .then(data => {
        const arr = Array.isArray(data) ? data : data.posts;
        if (arr && arr.length) setPosts(arr.slice(0, 3));
      })
      .catch(() => {});
  }, []);

  return (
    <section className="bg-zinc-950 py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6"
        >
          <div>
            <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest">HR Insights</span>
            <h2
              className="text-4xl md:text-5xl font-bold text-white mt-3"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Latest from Our Blog
            </h2>
          </div>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 font-medium transition-colors shrink-0"
          >
            View All Posts <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {posts.map((post, i) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5"
            >
              <div className="h-2 bg-gradient-to-r from-blue-600 to-blue-400" />
              <div className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Tag className="w-3 h-3 text-blue-400" />
                  <span className="text-xs text-blue-400 font-medium">{post.category}</span>
                </div>
                <h3
                  className="text-lg font-bold text-white mb-3 group-hover:text-blue-400 transition-colors leading-snug"
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  {post.title}
                </h3>
                <p className="text-zinc-500 text-sm leading-relaxed mb-6">{post.excerpt}</p>
                <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-600">
                    <Calendar className="w-3 h-3" />
                    {formatDate(post.published_at)}
                  </div>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="text-xs text-blue-400 hover:text-blue-300 font-medium inline-flex items-center gap-1"
                  >
                    Read More <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
