import { useState } from 'react';
import { motion } from 'motion/react';
import { Phone, Mail, MapPin, Clock, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';

const inquiryTypes = ['General Inquiry', 'HR Consulting', 'Recruiting Support', 'Project-Based HR', 'HR Audit', 'Other'];

const infoCards = [
  { icon: Phone, title: 'Phone', value: '(702) 518-3433', sub: 'Available Mon–Fri 9am–6pm PT', href: 'tel:7025183433' },
  { icon: Mail, title: 'Email', value: 'info@clearwaterhr.com', sub: 'We respond within 1 business day', href: 'mailto:info@clearwaterhr.com' },
  { icon: MapPin, title: 'Coverage', value: 'All 50 US States', sub: 'We work with businesses nationwide, fully remote', href: null },
  { icon: Clock, title: 'Response Time', value: '1 Business Day', sub: 'We respond to all inquiries within 1 business day', href: null },
];

const steps = [
  { num: '01', title: 'Book Consultation', desc: 'Fill out the form and we\'ll reach out within 1 business day to schedule your free consultation.' },
  { num: '02', title: 'We Assess Your Needs', desc: 'Our team reviews your business size, industry, HR challenges, and goals to understand exactly what support you need.' },
  { num: '03', title: 'Match With The Right HR Pro', desc: 'We pair you with the ideal HR professional from our team — generalist, strategic manager, or recruiter.' },
];

export default function ContactPage() {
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
    <div className="bg-black min-h-screen">
      <SEO
        title="Contact Clearwater HR | Book a Free Consultation"
        description="Get in touch with Clearwater HR Consulting. Book a free consultation and discover how our fractional HR experts can support your business."
        canonical="https://clearwaterhrconsulting.com/contact"
      />
      <NavBar />
      <div className="pt-16">
        <section className="py-24 px-6 text-center">
          <div className="max-w-2xl mx-auto">
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-block mb-4 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium">
              Get In Touch
            </motion.span>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-4xl md:text-6xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Let's Talk HR
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-zinc-400 text-lg">
              Ready to transform your HR? Let's start a conversation.
            </motion.p>
          </div>
        </section>

        <section className="pb-20 px-6">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Send Us a Message</h2>

              {success ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">Thank you!</h3>
                  <p className="text-zinc-400">We'll be in touch within 1 business day.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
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
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="space-y-4">
              {infoCards.map((card, i) => {
                const Icon = card.icon;
                const content = (
                  <div key={i} className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl p-6 flex items-start gap-4 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-zinc-500 text-xs uppercase tracking-widest mb-1">{card.title}</p>
                      <p className="text-white font-semibold">{card.value}</p>
                      <p className="text-zinc-500 text-sm mt-0.5">{card.sub}</p>
                    </div>
                  </div>
                );
                return card.href ? <a href={card.href} key={i}>{content}</a> : content;
              })}
            </motion.div>
          </div>
        </section>

        <section className="py-20 px-6 bg-zinc-950 border-t border-zinc-800">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-white text-center mb-12" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>What Happens Next?</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {steps.map((step, i) => (
                <motion.div key={step.num} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="text-center">
                  <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center mx-auto mb-4 text-white font-bold text-lg" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    {step.num}
                  </div>
                  {i < steps.length - 1 && <div className="hidden md:block absolute translate-x-full -translate-y-7 mt-[-2rem]"><ArrowRight className="w-5 h-5 text-zinc-700" /></div>}
                  <h4 className="text-white font-bold mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{step.title}</h4>
                  <p className="text-zinc-500 text-sm leading-relaxed">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
