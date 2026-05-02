import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast, Toaster } from 'sonner';
import {
  LayoutDashboard, Briefcase, FileText, Users, Star,
  MessageSquare, LogOut, Menu, X, ChevronDown, ChevronUp,
  Plus, Edit2, Trash2, Eye, EyeOff, Check
} from 'lucide-react';

export const route = { path: 'admin' };

const API = '/api/v1';

function authHeaders() {
  const token = localStorage.getItem('token');
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
}

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, { ...options, headers: { ...authHeaders(), ...(options?.headers || {}) } });
  if (res.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/admin/login';
    throw new Error('Unauthorized');
  }
  return res;
}

// --- Badge ---
function Badge({ label, color }: { label: string; color: string }) {
  const map: Record<string, string> = {
    green: 'bg-green-500/15 text-green-400 border-green-500/30',
    red: 'bg-red-500/15 text-red-400 border-red-500/30',
    yellow: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
    blue: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    purple: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
    gray: 'bg-zinc-700/50 text-zinc-400 border-zinc-600',
  };
  return <span className={`inline-block px-2 py-0.5 text-xs rounded border ${map[color] || map.gray}`}>{label}</span>;
}

function statusColor(status: string) {
  const map: Record<string, string> = {
    published: 'green', unpublished: 'gray', true: 'green', false: 'gray',
    pending: 'yellow', reviewed: 'blue', interview: 'purple', rejected: 'red', hired: 'green',
    new: 'blue', read: 'gray', responded: 'green',
  };
  return map[String(status)] || 'gray';
}

// --- Modal ---
function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70" onClick={onClose}>
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-zinc-800">
          <h3 className="text-white font-semibold text-lg" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{title}</h3>
          <button onClick={onClose} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

// --- Form Field ---
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-zinc-400 text-sm mb-1.5 block">{label}</label>
      {children}
    </div>
  );
}

const inputCls = "w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-indigo-500";
const textareaCls = `${inputCls} min-h-[80px] resize-y`;

// --- Dashboard ---
function DashboardView() {
  const [stats, setStats] = useState<any>(null);
  useEffect(() => {
    apiFetch(`${API}/admin/dashboard`).then(r => r.json()).then(setStats).catch(() => {});
  }, []);

  const cards = [
    { label: 'Total Jobs', value: stats?.total_jobs ?? '—', icon: Briefcase, color: 'indigo' },
    { label: 'Blog Posts', value: stats?.total_posts ?? '—', icon: FileText, color: 'purple' },
    { label: 'Applications', value: stats?.total_applications ?? '—', icon: Users, color: 'blue' },
    { label: 'Contact Submissions', value: stats?.total_contacts ?? '—', icon: MessageSquare, color: 'orange' },
    { label: 'Testimonials', value: stats?.total_testimonials ?? '—', icon: Star, color: 'yellow' },
  ];
  const colorMap: Record<string, string> = {
    indigo: 'bg-indigo-600/20 text-indigo-400',
    purple: 'bg-purple-600/20 text-purple-400',
    blue: 'bg-blue-600/20 text-blue-400',
    orange: 'bg-orange-600/20 text-orange-400',
    yellow: 'bg-yellow-600/20 text-yellow-400',
  };

  return (
    <div>
      <h2 className="text-white text-2xl font-bold mb-6" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(c => (
          <div key={c.label} className="bg-zinc-950 border border-zinc-800 rounded-xl p-5">
            <div className={`w-10 h-10 rounded-lg ${colorMap[c.color]} flex items-center justify-center mb-3`}>
              <c.icon className="w-5 h-5" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">{c.value}</div>
            <div className="text-zinc-400 text-sm">{c.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Jobs ---
function JobsView() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [modal, setModal] = useState<{ open: boolean; job?: any }>({ open: false });
  const [form, setForm] = useState<any>({});

  const load = useCallback(async () => {
    const r = await apiFetch(`${API}/jobs?include_unpublished=true`);
    const data = await r.json();
    setJobs(Array.isArray(data) ? data : data.jobs || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm({}); setModal({ open: true }); };
  const openEdit = (job: any) => { setForm({ ...job }); setModal({ open: true, job }); };

  const save = async () => {
    try {
      const method = modal.job ? 'PUT' : 'POST';
      const url = modal.job ? `${API}/jobs/${modal.job.id}` : `${API}/jobs`;
      const r = await apiFetch(url, { method, body: JSON.stringify(form) });
      if (!r.ok) throw new Error('Failed');
      toast.success(modal.job ? 'Job updated' : 'Job created');
      setModal({ open: false });
      load();
    } catch { toast.error('Error saving job'); }
  };

  const del = async (id: string) => {
    if (!confirm('Delete this job?')) return;
    await apiFetch(`${API}/jobs/${id}`, { method: 'DELETE' });
    toast.success('Job deleted');
    load();
  };

  const toggle = async (job: any) => {
    await apiFetch(`${API}/jobs/${job.id}`, { method: 'PUT', body: JSON.stringify({ ...job, is_published: !job.is_published }) });
    toast.success('Updated');
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-white text-2xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Jobs</h2>
        <button onClick={openAdd} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Plus className="w-4 h-4" /> Add Job
        </button>
      </div>
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-400 text-xs uppercase tracking-wider">
              {['Title', 'Location', 'Type', 'Salary', 'Status', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {jobs.map(j => (
              <tr key={j.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/50 transition">
                <td className="px-4 py-3 text-white font-medium">{j.title}</td>
                <td className="px-4 py-3 text-zinc-400">{j.location}</td>
                <td className="px-4 py-3 text-zinc-400">{j.job_type}</td>
                <td className="px-4 py-3 text-zinc-400">{j.salary_min && j.salary_max ? `$${j.salary_min}–$${j.salary_max}` : '—'}</td>
                <td className="px-4 py-3"><Badge label={j.is_published ? 'Published' : 'Draft'} color={j.is_published ? 'green' : 'gray'} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(j)} className="text-zinc-400 hover:text-indigo-400 transition"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => toggle(j)} className="text-zinc-400 hover:text-yellow-400 transition">{j.is_published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                    <button onClick={() => del(j.id)} className="text-zinc-400 hover:text-red-400 transition"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {jobs.length === 0 && <div className="text-center text-zinc-500 py-10">No jobs found</div>}
      </div>

      <Modal open={modal.open} onClose={() => setModal({ open: false })} title={modal.job ? 'Edit Job' : 'Add Job'}>
        <div className="space-y-4">
          {[['Title', 'title'], ['Company', 'company'], ['Location', 'location'], ['Category', 'category']].map(([l, k]) => (
            <Field key={k} label={l}><input className={inputCls} value={form[k] || ''} onChange={e => setForm({ ...form, [k]: e.target.value })} /></Field>
          ))}
          <Field label="Job Type">
            <select className={inputCls} value={form.job_type || ''} onChange={e => setForm({ ...form, job_type: e.target.value })}>
              {['', 'full-time', 'part-time', 'contract', 'temporary', 'internship'].map(v => <option key={v} value={v}>{v || 'Select type'}</option>)}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Salary Min"><input type="number" className={inputCls} value={form.salary_min || ''} onChange={e => setForm({ ...form, salary_min: e.target.value })} /></Field>
            <Field label="Salary Max"><input type="number" className={inputCls} value={form.salary_max || ''} onChange={e => setForm({ ...form, salary_max: e.target.value })} /></Field>
          </div>
          {[['Description', 'description'], ['Requirements', 'requirements'], ['Benefits', 'benefits']].map(([l, k]) => (
            <Field key={k} label={l}><textarea className={textareaCls} value={form[k] || ''} onChange={e => setForm({ ...form, [k]: e.target.value })} /></Field>
          ))}
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={!!form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} className="accent-indigo-500" />
            <span className="text-zinc-400 text-sm">Featured</span>
          </label>
          <div className="flex gap-3 pt-2">
            <button onClick={save} className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg text-sm font-medium transition">Save</button>
            <button onClick={() => setModal({ open: false })} className="bg-zinc-800 hover:bg-zinc-700 text-white px-5 py-2 rounded-lg text-sm transition">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// --- Blog ---
function BlogView() {
  const [posts, setPosts] = useState<any[]>([]);
  const [modal, setModal] = useState<{ open: boolean; post?: any }>({ open: false });
  const [form, setForm] = useState<any>({});

  const load = useCallback(async () => {
    const r = await apiFetch(`${API}/blog/posts?include_unpublished=true`);
    const data = await r.json();
    setPosts(Array.isArray(data) ? data : data.posts || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const openAdd = () => { setForm({}); setModal({ open: true }); };
  const openEdit = (post: any) => { setForm({ ...post }); setModal({ open: true, post }); };

  const save = async () => {
    try {
      const method = modal.post ? 'PUT' : 'POST';
      const url = modal.post ? `${API}/blog/posts/${modal.post.id}` : `${API}/blog/posts`;
      const r = await apiFetch(url, { method, body: JSON.stringify(form) });
      if (!r.ok) throw new Error('Failed');
      toast.success(modal.post ? 'Post updated' : 'Post created');
      setModal({ open: false });
      load();
    } catch { toast.error('Error saving post'); }
  };

  const del = async (id: string) => {
    if (!confirm('Delete this post?')) return;
    await apiFetch(`${API}/blog/posts/${id}`, { method: 'DELETE' });
    toast.success('Post deleted');
    load();
  };

  const toggle = async (post: any) => {
    await apiFetch(`${API}/blog/posts/${post.id}`, { method: 'PUT', body: JSON.stringify({ ...post, is_published: !post.is_published }) });
    toast.success('Updated');
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-white text-2xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Blog Posts</h2>
        <button onClick={openAdd} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Plus className="w-4 h-4" /> Add Post
        </button>
      </div>
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-400 text-xs uppercase tracking-wider">
              {['Title', 'Category', 'Author', 'Status', 'Actions'].map(h => <th key={h} className="text-left px-4 py-3 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {posts.map(p => (
              <tr key={p.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/50 transition">
                <td className="px-4 py-3 text-white font-medium max-w-xs truncate">{p.title}</td>
                <td className="px-4 py-3 text-zinc-400">{p.category}</td>
                <td className="px-4 py-3 text-zinc-400">{p.author}</td>
                <td className="px-4 py-3"><Badge label={p.is_published ? 'Published' : 'Draft'} color={p.is_published ? 'green' : 'gray'} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(p)} className="text-zinc-400 hover:text-indigo-400 transition"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => toggle(p)} className="text-zinc-400 hover:text-yellow-400 transition">{p.is_published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                    <button onClick={() => del(p.id)} className="text-zinc-400 hover:text-red-400 transition"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {posts.length === 0 && <div className="text-center text-zinc-500 py-10">No posts found</div>}
      </div>

      <Modal open={modal.open} onClose={() => setModal({ open: false })} title={modal.post ? 'Edit Post' : 'Add Post'}>
        <div className="space-y-4">
          <Field label="Title">
            <input className={inputCls} value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value, slug: slugify(e.target.value) })} />
          </Field>
          <Field label="Slug"><input className={inputCls} value={form.slug || ''} onChange={e => setForm({ ...form, slug: e.target.value })} /></Field>
          {[['Excerpt', 'excerpt'], ['Category', 'category'], ['Author', 'author'], ['Tags (comma-separated)', 'tags']].map(([l, k]) => (
            <Field key={k} label={l}><input className={inputCls} value={form[k] || ''} onChange={e => setForm({ ...form, [k]: e.target.value })} /></Field>
          ))}
          <Field label="Content"><textarea className={`${textareaCls} min-h-[150px]`} value={form.content || ''} onChange={e => setForm({ ...form, content: e.target.value })} /></Field>
          <div className="flex gap-3 pt-2">
            <button onClick={save} className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg text-sm font-medium transition">Save</button>
            <button onClick={() => setModal({ open: false })} className="bg-zinc-800 hover:bg-zinc-700 text-white px-5 py-2 rounded-lg text-sm transition">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// --- Applications ---
function ApplicationsView() {
  const [apps, setApps] = useState<any[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = useCallback(async () => {
    const r = await apiFetch(`${API}/applications`);
    const data = await r.json();
    setApps(Array.isArray(data) ? data : data.applications || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: string, status: string) => {
    await apiFetch(`${API}/applications/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
    toast.success('Status updated');
    load();
  };

  return (
    <div>
      <h2 className="text-white text-2xl font-bold mb-6" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Applications</h2>
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-400 text-xs uppercase tracking-wider">
              {['Name', 'Email', 'Job', 'Status', 'Date', ''].map(h => <th key={h} className="text-left px-4 py-3 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {apps.map(a => (
              <>
                <tr key={a.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/50 transition cursor-pointer" onClick={() => setExpanded(expanded === a.id ? null : a.id)}>
                  <td className="px-4 py-3 text-white font-medium">{a.applicant_name || a.name}</td>
                  <td className="px-4 py-3 text-zinc-400">{a.email}</td>
                  <td className="px-4 py-3 text-zinc-400 max-w-xs truncate">{a.job_title || a.job?.title || '—'}</td>
                  <td className="px-4 py-3">
                    <select
                      value={a.status || 'pending'}
                      onClick={e => e.stopPropagation()}
                      onChange={e => updateStatus(a.id, e.target.value)}
                      className="bg-zinc-800 border border-zinc-700 rounded text-xs text-white px-2 py-1 focus:outline-none"
                    >
                      {['pending', 'reviewed', 'interview', 'rejected', 'hired'].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-zinc-400 text-xs">{a.created_at ? new Date(a.created_at).toLocaleDateString() : '—'}</td>
                  <td className="px-4 py-3 text-zinc-500">{expanded === a.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}</td>
                </tr>
                {expanded === a.id && (
                  <tr key={`${a.id}-exp`} className="bg-zinc-900/30">
                    <td colSpan={6} className="px-6 py-4">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        {a.cover_letter && <div className="col-span-2"><span className="text-zinc-500">Cover Letter: </span><span className="text-zinc-300">{a.cover_letter}</span></div>}
                        {a.resume_url && <div><span className="text-zinc-500">Resume: </span><a href={a.resume_url} className="text-indigo-400 hover:underline" target="_blank" rel="noreferrer">View</a></div>}
                        {a.phone && <div><span className="text-zinc-500">Phone: </span><span className="text-zinc-300">{a.phone}</span></div>}
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
        {apps.length === 0 && <div className="text-center text-zinc-500 py-10">No applications found</div>}
      </div>
    </div>
  );
}

// --- Testimonials ---
function TestimonialsView() {
  const [items, setItems] = useState<any[]>([]);
  const [modal, setModal] = useState<{ open: boolean; item?: any }>({ open: false });
  const [form, setForm] = useState<any>({});

  const load = useCallback(async () => {
    const r = await apiFetch(`${API}/testimonials`);
    const data = await r.json();
    setItems(Array.isArray(data) ? data : data.testimonials || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const save = async () => {
    try {
      const method = modal.item ? 'PUT' : 'POST';
      const url = modal.item ? `${API}/testimonials/${modal.item.id}` : `${API}/testimonials`;
      const r = await apiFetch(url, { method, body: JSON.stringify(form) });
      if (!r.ok) throw new Error('Failed');
      toast.success(modal.item ? 'Testimonial updated' : 'Testimonial created');
      setModal({ open: false });
      load();
    } catch { toast.error('Error saving'); }
  };

  const del = async (id: string) => {
    if (!confirm('Delete?')) return;
    await apiFetch(`${API}/testimonials/${id}`, { method: 'DELETE' });
    toast.success('Deleted');
    load();
  };

  const toggle = async (item: any) => {
    await apiFetch(`${API}/testimonials/${item.id}`, { method: 'PUT', body: JSON.stringify({ ...item, is_published: !item.is_published }) });
    toast.success('Updated');
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-white text-2xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Testimonials</h2>
        <button onClick={() => { setForm({}); setModal({ open: true }); }} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Plus className="w-4 h-4" /> Add Testimonial
        </button>
      </div>
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-400 text-xs uppercase tracking-wider">
              {['Name', 'Company', 'Rating', 'Status', 'Actions'].map(h => <th key={h} className="text-left px-4 py-3 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {items.map(t => (
              <tr key={t.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/50 transition">
                <td className="px-4 py-3 text-white font-medium">{t.name}</td>
                <td className="px-4 py-3 text-zinc-400">{t.company}</td>
                <td className="px-4 py-3 text-yellow-400">{'★'.repeat(t.rating || 5)}</td>
                <td className="px-4 py-3"><Badge label={t.is_published ? 'Published' : 'Draft'} color={t.is_published ? 'green' : 'gray'} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setForm({ ...t }); setModal({ open: true, item: t }); }} className="text-zinc-400 hover:text-indigo-400 transition"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => toggle(t)} className="text-zinc-400 hover:text-yellow-400 transition">{t.is_published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                    <button onClick={() => del(t.id)} className="text-zinc-400 hover:text-red-400 transition"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <div className="text-center text-zinc-500 py-10">No testimonials found</div>}
      </div>

      <Modal open={modal.open} onClose={() => setModal({ open: false })} title={modal.item ? 'Edit Testimonial' : 'Add Testimonial'}>
        <div className="space-y-4">
          {[['Name', 'name'], ['Title', 'title'], ['Company', 'company'], ['Location', 'location'], ['Service Type', 'service_type']].map(([l, k]) => (
            <Field key={k} label={l}><input className={inputCls} value={form[k] || ''} onChange={e => setForm({ ...form, [k]: e.target.value })} /></Field>
          ))}
          <Field label="Content"><textarea className={textareaCls} value={form.content || ''} onChange={e => setForm({ ...form, content: e.target.value })} /></Field>
          <Field label="Rating (1-5)">
            <select className={inputCls} value={form.rating || 5} onChange={e => setForm({ ...form, rating: Number(e.target.value) })}>
              {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} star{n !== 1 ? 's' : ''}</option>)}
            </select>
          </Field>
          <div className="flex gap-3 pt-2">
            <button onClick={save} className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg text-sm font-medium transition">Save</button>
            <button onClick={() => setModal({ open: false })} className="bg-zinc-800 hover:bg-zinc-700 text-white px-5 py-2 rounded-lg text-sm transition">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// --- Contact Submissions ---
function ContactView() {
  const [items, setItems] = useState<any[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = useCallback(async () => {
    const r = await apiFetch(`${API}/contact/submissions`);
    const data = await r.json();
    setItems(Array.isArray(data) ? data : data.submissions || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: string, status: string) => {
    await apiFetch(`${API}/contact/submissions/${id}`, { method: 'PUT', body: JSON.stringify({ status }) });
    toast.success('Status updated');
    load();
  };

  return (
    <div>
      <h2 className="text-white text-2xl font-bold mb-6" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Contact Submissions</h2>
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-400 text-xs uppercase tracking-wider">
              {['Name', 'Company', 'Email', 'Type', 'Status', 'Date', ''].map(h => <th key={h} className="text-left px-4 py-3 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {items.map(c => (
              <>
                <tr key={c.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/50 transition cursor-pointer" onClick={() => setExpanded(expanded === c.id ? null : c.id)}>
                  <td className="px-4 py-3 text-white font-medium">{c.name}</td>
                  <td className="px-4 py-3 text-zinc-400">{c.company || '—'}</td>
                  <td className="px-4 py-3 text-zinc-400">{c.email}</td>
                  <td className="px-4 py-3 text-zinc-400">{c.inquiry_type || '—'}</td>
                  <td className="px-4 py-3">
                    <select
                      value={c.status || 'new'}
                      onClick={e => e.stopPropagation()}
                      onChange={e => updateStatus(c.id, e.target.value)}
                      className="bg-zinc-800 border border-zinc-700 rounded text-xs text-white px-2 py-1 focus:outline-none"
                    >
                      {['new', 'read', 'responded'].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-zinc-400 text-xs">{c.created_at ? new Date(c.created_at).toLocaleDateString() : '—'}</td>
                  <td className="px-4 py-3 text-zinc-500">{expanded === c.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}</td>
                </tr>
                {expanded === c.id && (
                  <tr key={`${c.id}-exp`} className="bg-zinc-900/30">
                    <td colSpan={7} className="px-6 py-4">
                      <p className="text-zinc-300 text-sm">{c.message}</p>
                      {c.phone && <p className="text-zinc-500 text-xs mt-2">Phone: {c.phone}</p>}
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <div className="text-center text-zinc-500 py-10">No submissions found</div>}
      </div>
    </div>
  );
}

// --- Main Admin ---
const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'jobs', label: 'Jobs', icon: Briefcase },
  { id: 'blog', label: 'Blog Posts', icon: FileText },
  { id: 'applications', label: 'Applications', icon: Users },
  { id: 'testimonials', label: 'Testimonials', icon: Star },
  { id: 'contact', label: 'Contact Submissions', icon: MessageSquare },
];

export default function AdminPage() {
  const navigate = useNavigate();
  const [section, setSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('token')) navigate('/admin/login');
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/admin/login');
  };

  const views: Record<string, React.ReactNode> = {
    dashboard: <DashboardView />,
    jobs: <JobsView />,
    blog: <BlogView />,
    applications: <ApplicationsView />,
    testimonials: <TestimonialsView />,
    contact: <ContactView />,
  };

  return (
    <div className="flex h-screen bg-zinc-900 overflow-hidden" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Toaster theme="dark" />

      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-40 w-64 bg-zinc-950 border-r border-zinc-800 flex flex-col transition-transform duration-200`}>
        <div className="flex items-center gap-3 p-5 border-b border-zinc-800">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
            <Briefcase className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-white text-sm font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Clearwater HR</div>
            <div className="text-zinc-500 text-xs">Admin Panel</div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV.map(item => (
            <button
              key={item.id}
              onClick={() => { setSection(item.id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${section === item.id ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
              {section === item.id && <Check className="w-3 h-3 ml-auto" />}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-zinc-800">
          <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-zinc-950 border-b border-zinc-800 px-5 py-3 flex items-center gap-4">
          <button className="lg:hidden text-zinc-400 hover:text-white" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-white font-semibold text-sm flex-1" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Clearwater HR Admin
          </h1>
          <button onClick={logout} className="flex items-center gap-2 text-zinc-400 hover:text-white text-sm transition">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          {views[section]}
        </main>
      </div>
    </div>
  );
}
