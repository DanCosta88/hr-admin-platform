import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, DollarSign, Briefcase, Tag, Search } from 'lucide-react';
import { motion } from 'motion/react';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';

interface Job {
  id: number;
  title: string;
  location: string;
  job_type: string;
  category: string;
  salary_min?: number;
  salary_max?: number;
  featured?: boolean;
  is_published?: boolean;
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
    <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 animate-pulse">
      <div className="h-4 bg-zinc-800 rounded w-1/3 mb-4" />
      <div className="h-6 bg-zinc-800 rounded w-2/3 mb-3" />
      <div className="h-4 bg-zinc-800 rounded w-1/2 mb-2" />
      <div className="h-4 bg-zinc-800 rounded w-1/4 mb-4" />
      <div className="h-8 bg-zinc-800 rounded w-1/3 mt-4" />
    </div>
  );
}

function formatSalary(min?: number, max?: number) {
  if (!min && !max) return null;
  const fmt = (n: number) => `$${Math.round(n / 1000)}k`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max!)}`;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');
  const [category, setCategory] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (location) params.set('location', location);
      if (jobType) params.set('job_type', jobType);
      if (category) params.set('category', category);
      const res = await fetch(`/api/v1/jobs?${params}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setJobs(Array.isArray(data) ? data : data.jobs ?? []);
    } catch {
      setError('Unable to load jobs. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, location, jobType, category]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  return (
    <div className="bg-black min-h-screen">
      <NavBar />

      <section className="bg-zinc-950 pt-32 pb-16 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="inline-block mb-4 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium">
              HR Career Opportunities
            </span>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Find Your Next HR Role
            </h1>
            <p className="text-zinc-400 text-xl max-w-2xl mx-auto">
              Exclusive opportunities placed by our team of top HR professionals
            </p>
          </motion.div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-10">
        <div className="bg-zinc-900 rounded-xl p-4 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search jobs..."
              className="w-full pl-9 pr-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition"
            />
          </div>
          <select
            value={location}
            onChange={e => setLocation(e.target.value)}
            className="w-full px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 transition"
          >
            <option value="">All Locations</option>
            <option value="San Francisco, CA">San Francisco, CA</option>
            <option value="Los Angeles, CA">Los Angeles, CA</option>
            <option value="New York, NY">New York, NY</option>
            <option value="Las Vegas, NV">Las Vegas, NV</option>
            <option value="Remote">Remote</option>
          </select>
          <select
            value={jobType}
            onChange={e => setJobType(e.target.value)}
            className="w-full px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 transition"
          >
            <option value="">All Types</option>
            <option value="Full-Time">Full-Time</option>
            <option value="Part-Time">Part-Time</option>
            <option value="Contract">Contract</option>
            <option value="Remote">Remote</option>
          </select>
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="w-full px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 transition"
          >
            <option value="">All Categories</option>
            <option value="HR Management">HR Management</option>
            <option value="HR Generalist">HR Generalist</option>
            <option value="HR Strategy">HR Strategy</option>
            <option value="Recruiting">Recruiting</option>
            <option value="HR Operations">HR Operations</option>
          </select>
        </div>

        {error && (
          <div className="text-center py-16 text-zinc-400">{error}</div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : jobs.length === 0 && !error ? (
          <div className="text-center py-20">
            <Briefcase className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
            <h3 className="text-white font-bold text-xl mb-2">No jobs found</h3>
            <p className="text-zinc-500">Try adjusting your search or filters to find more opportunities.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job, i) => {
              const salary = formatSalary(job.salary_min, job.salary_max);
              return (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 hover:border-blue-600 transition-colors flex flex-col"
                >
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-xs px-2 py-1 rounded bg-blue-600/20 text-blue-400">{job.job_type}</span>
                    {job.featured && (
                      <span className="text-xs px-2 py-1 rounded bg-orange-500 text-white font-semibold">Featured</span>
                    )}
                  </div>
                  <h3 className="text-white font-bold text-lg mb-3 leading-snug" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{job.title}</h3>
                  <div className="space-y-1.5 mb-4">
                    <div className="flex items-center gap-2 text-zinc-400 text-sm">
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span>{job.location}</span>
                    </div>
                    {salary && (
                      <div className="flex items-center gap-2 text-zinc-400 text-sm">
                        <DollarSign className="w-4 h-4 shrink-0" />
                        <span>{salary}</span>
                      </div>
                    )}
                    {job.category && (
                      <div className="flex items-center gap-2 text-zinc-400 text-sm">
                        <Tag className="w-4 h-4 shrink-0" />
                        <span>{job.category}</span>
                      </div>
                    )}
                  </div>
                  <div className="mt-auto">
                    <Link
                      to={`/jobs/${job.id}`}
                      className="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      View Details
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
