import { useState } from 'react';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const inquiryTypes = ['General Inquiry', 'HR Consulting', 'Recruiting Support', 'Project-Based HR', 'HR Audit', 'Other'];

interface ConsultationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ConsultationModal({ open, onOpenChange }: ConsultationModalProps) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', inquiry_type: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/v1/contact/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        const msg = Array.isArray(err?.detail) ? err.detail.map((e: any) => e.msg).join(', ') : err?.detail || 'Failed to submit. Please try again.';
        throw new Error(msg);
      }
      setSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition-colors";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-900 border border-zinc-800 text-white max-w-lg overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Book a Free Consultation
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Fill in the form and we'll get back to you within 1 business day.
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <CheckCircle className="w-14 h-14 text-green-500 mb-4" />
            <p className="text-white font-semibold mb-1">Thank you!</p>
            <p className="text-zinc-400 text-sm">We'll be in touch within 1 business day.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            {error && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />{error}
              </div>
            )}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-zinc-400 text-sm mb-1.5 block">Full Name *</label>
                <input name="name" value={form.name} onChange={handleChange} required placeholder="Jane Smith" className={inputCls} />
              </div>
              <div>
                <label className="text-zinc-400 text-sm mb-1.5 block">Email *</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="jane@company.com" className={inputCls} />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-zinc-400 text-sm mb-1.5 block">Phone</label>
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="(555) 000-0000" className={inputCls} />
              </div>
              <div>
                <label className="text-zinc-400 text-sm mb-1.5 block">Company</label>
                <input name="company" value={form.company} onChange={handleChange} placeholder="Acme Corp" className={inputCls} />
              </div>
            </div>
            <div>
              <label className="text-zinc-400 text-sm mb-1.5 block">Inquiry Type</label>
              <select name="inquiry_type" value={form.inquiry_type} onChange={handleChange} className={inputCls}>
                <option value="">Select an option...</option>
                {inquiryTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-zinc-400 text-sm mb-1.5 block">Message *</label>
              <textarea name="message" value={form.message} onChange={handleChange} required rows={4} placeholder="Tell us about your HR needs..." className={`${inputCls} resize-none`} />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors">
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
