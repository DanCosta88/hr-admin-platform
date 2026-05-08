import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Briefcase, DollarSign, Tag, Calendar, Copy, ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { toast, Toaster } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';

export const route = { path: 'jobs/:id' };

interface Job {
  id: number;
  title: string;
  location: string;
  job_type: string;
  category: string;
  salary_min?: number;
  salary_max?: number;
  description?: string;
  requirements?: string;
  benefits?: string;
  featured?: boolean;
  created_at?: string;
}

function formatSalary(min?: number, max?: number) {
  if (!min && !max) return null;
  const fmt = (n: number) => `$${Math.round(n / 1000)}k`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max!)}`;
}

function formatDate(d?: string) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function BulletList({ text }: { text?: string }) {
  if (!text) return null;
  const items = text.split(';').map(s => s.trim()).filter(Boolean);
  if (items.length <= 1) return <p className="text-zinc-300 leading-relaxed">{text}</p>;
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2 text-zinc-300 text-sm">
          <span className="text-blue-400 mt-1 shrink-0">•</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function ApplicationForm({ jobId, jobTitle, onSuccess }: { jobId: number; jobTitle: string; onSuccess: () => void }) {
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', phone: '', linkedin_url: '', resume_url: '', cover_letter: '' });
  const [submitting, setSubmitting] = useState(false);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/applications/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, job_id: jobId }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.detail || 'Failed to submit application');
      }
      toast.success('Application submitted successfully!');
      onSuccess();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls = "w-full px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition";

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-4">
      <p className="text-zinc-400 text-sm">Applying for: <span className="text-white font-medium">{jobTitle}</span></p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-zinc-400 text-xs mb-1 block">First Name *</label>
          <input required value={form.first_name} onChange={e => set('first_name', e.target.value)} placeholder="Jane" className={inputCls} />
        </div>
        <div>
          <label className="text-zinc-400 text-xs mb-1 block">Last Name *</label>
          <input required value={form.last_name} onChange={e => set('last_name', e.target.value)} placeholder="Smith" className={inputCls} />
        </div>
      </div>
      <div>
        <label className="text-zinc-400 text-xs mb-1 block">Email *</label>
        <input required type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="jane@example.com" className={inputCls} />
      </div>
      <div>
        <label className="text-zinc-400 text-xs mb-1 block">Phone *</label>
        <input required value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+1 (555) 000-0000" className={inputCls} />
      </div>
      <div>
        <label className="text-zinc-400 text-xs mb-1 block">LinkedIn URL (optional)</label>
        <input value={form.linkedin_url} onChange={e => set('linkedin_url', e.target.value)} placeholder="https://linkedin.com/in/..." className={inputCls} />
      </div>
      <div>
        <label className="text-zinc-400 text-xs mb-1 block">Resume URL (optional)</label>
        <input value={form.resume_url} onChange={e => set('resume_url', e.target.value)} placeholder="Link to your resume on Google Drive/Dropbox" className={inputCls} />
      </div>
      <div>
        <label className="text-zinc-400 text-xs mb-1 block">Cover Letter *</label>
        <textarea required value={form.cover_letter} onChange={e => set('cover_letter', e.target.value)} rows={4} placeholder="Tell us why you're a great fit for this role..." className={`${inputCls} resize-y`} />
      </div>
      <button type="submit" disabled={submitting} className="w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold rounded-lg transition">
        {submitting ? 'Submitting...' : 'Submit Application'}
      </button>
    </form>
  );
}

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [related, setRelated] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [jobRes, allRes] = await Promise.all([
          fetch(`/api/v1/jobs/${id}`),
          fetch('/api/v1/jobs'),
        ]);
        if (!jobRes.ok) throw new Error();
        const jobData = await jobRes.json();
        setJob(jobData);
        const allData = await allRes.json().catch(() => ({ jobs: [] }));
        const all: Job[] = Array.isArray(allData) ? allData : allData.jobs ?? [];
        setRelated(all.filter(j => j.id !== jobData.id).slice(0, 3));
      } catch {
        setError('Unable to load job. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  if (loading) return (
    <div className="bg-black min-h-screen">
      <NavBar />
      <div className="max-w-5xl mx-auto px-6 pt-32 pb-16">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-zinc-800 rounded w-1/4" />
          <div className="h-12 bg-zinc-800 rounded w-2/3" />
          <div className="h-4 bg-zinc-800 rounded w-1/2" />
          <div className="h-64 bg-zinc-800 rounded" />
        </div>
      </div>
    </div>
  );

  if (error || !job) return (
    <div className="bg-black min-h-screen">
      <NavBar />
      <div className="max-w-5xl mx-auto px-6 pt-32 text-center">
        <p className="text-zinc-400">{error || 'Job not found.'}</p>
        <Link to="/jobs" className="text-blue-400 hover:underline mt-4 inline-block">← Back to Jobs</Link>
      </div>
    </div>
  );

  const salary = formatSalary(job.salary_min, job.salary_max);

  return (
    <div className="bg-black min-h-screen">
      <Toaster theme="dark" />
      <NavBar />

      <div className="max-w-6xl mx-auto px-6 pt-28 pb-16">
        <div className="flex items-center gap-2 text-sm text-zinc-500 mb-6">
          <Link to="/jobs" className="hover:text-blue-400 transition flex items-center gap-1">
            <ChevronLeft className="w-4 h-4" /> Back to Jobs
          </Link>
          <span>/</span>
          <span className="text-zinc-400">{job.title}</span>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2 space-y-8"
          >
            <div>
              {job.featured && (
                <span className="inline-block mb-3 px-3 py-1 bg-orange-500 text-white text-xs font-semibold rounded">Featured</span>
              )}
              <h1 className="text-3xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{job.title}</h1>
              <div className="flex flex-wrap gap-4 text-sm text-zinc-400">
                <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{job.location}</span>
                <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" />{job.job_type}</span>
                {salary && <span className="flex items-center gap-1.5"><DollarSign className="w-4 h-4" />{salary}</span>}
                {job.category && <span className="flex items-center gap-1.5"><Tag className="w-4 h-4" />{job.category}</span>}
                {job.created_at && <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" />Posted {formatDate(job.created_at)}</span>}
              </div>
            </div>

            {job.description && (
              <div>
                <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Overview</h2>
                <BulletList text={job.description} />
              </div>
            )}

            {job.requirements && (
              <div>
                <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Requirements</h2>
                <BulletList text={job.requirements} />
              </div>
            )}

            {job.benefits && (
              <div>
                <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Benefits</h2>
                <BulletList text={job.benefits} />
              </div>
            )}
          </motion.div>

          <div className="lg:col-span-1">
            <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 sticky top-24">
              <h3 className="text-white font-bold text-lg mb-1" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Apply for this Position</h3>
              <p className="text-zinc-500 text-sm mb-1">{job.title}</p>
              <p className="text-zinc-600 text-xs mb-5">Confidential Client</p>

              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <button className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition mb-4">
                    Apply Now
                  </button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-lg max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Submit Your Application</DialogTitle>
                  </DialogHeader>
                  <ApplicationForm jobId={job.id} jobTitle={job.title} onSuccess={() => setDialogOpen(false)} />
                </DialogContent>
              </Dialog>

              <button
                onClick={copyLink}
                className="w-full py-2.5 border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-white text-sm rounded-lg transition flex items-center justify-center gap-2"
              >
                <Copy className="w-4 h-4" /> Copy Job Link
              </button>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Related Opportunities</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map(j => (
                <Link
                  key={j.id}
                  to={`/jobs/${j.id}`}
                  className="bg-zinc-900 rounded-xl p-5 border border-zinc-800 hover:border-blue-600 transition-colors block"
                >
                  <span className="text-xs px-2 py-1 rounded bg-blue-600/20 text-blue-400 mb-3 inline-block">{j.job_type}</span>
                  <h3 className="text-white font-bold mb-2">{j.title}</h3>
                  <div className="flex items-center gap-1.5 text-zinc-500 text-sm">
                    <MapPin className="w-3.5 h-3.5" />{j.location}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
