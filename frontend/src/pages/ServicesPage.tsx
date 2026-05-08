import { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Briefcase, BarChart3, Search, ChevronDown, ChevronUp, Check } from 'lucide-react';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';

const services = [
  {
    badge: 'OPERATIONAL',
    icon: Briefcase,
    color: 'blue',
    title: 'HR Generalist',
    tagline: '7+ years HR experience, multistate employment law, all areas of HR process and operations',
    qualifications: ['7+ years HR experience', 'Multistate employment law', 'All areas of HR process and operations'],
    responsibilities: ['Payroll processing', 'Compliance filing', 'Onboarding & Offboarding', 'Benefits administration', 'Workers comp', 'Employee surveys', 'Reachable via email'],
    rates: [
      { label: 'Non-Retainer', price: '$110/hr' },
      { label: 'Retainer', price: '$85/hr' },
    ],
  },
  {
    badge: 'STRATEGY',
    icon: BarChart3,
    color: 'orange',
    title: 'HR Manager',
    tagline: '15+ years HR experience, former HR Director/VP or above, built HR functions from ground up at least twice',
    qualifications: ['15+ years HR experience', 'Been HR Director/VP of HR or above', 'Built HR functions from ground up at least twice'],
    responsibilities: ['Employee relations & conflict resolution', 'Employment law', 'Coaching & strategic HR guidance', 'Disciplinary action', 'PIPs and investigations', 'Org and system design', 'Policies and processes', 'Reachable via phone/email/Slack'],
    rates: [
      { label: 'Non-Retainer', price: '$185/hr' },
      { label: 'Retainer 1–9 hrs', price: '$120/hr' },
      { label: 'Retainer 10+ hrs', price: '$110/hr' },
    ],
    featured: true,
  },
  {
    badge: 'RECRUITMENT',
    icon: Search,
    color: 'blue',
    title: 'Recruiter',
    tagline: '10+ years recruiting, technical recruiting experience, focused on long-term placement',
    qualifications: ['10+ years recruiting experience', 'Technical recruiting experience', 'Focused on long-term placement'],
    responsibilities: ['Job postings', 'Candidate sourcing', 'Resume screening', 'Candidate screening', 'Interview coordination', 'Offer negotiation'],
    rates: [
      { label: 'Non-Retainer', price: '$150/hr' },
      { label: 'Retainer', price: '$110/hr' },
    ],
  },
];

const faqs = [
  { q: 'Do I need a retainer to work with Clearwater?', a: 'No! We offer non-retainer hourly rates for all services. Retainer rates offer a discount for clients who commit to a minimum number of hours per month.' },
  { q: 'Do you work with small businesses?', a: 'Absolutely. We specialize in small and mid-sized businesses, typically 5 to 500 employees, across all 50 states.' },
  { q: 'How quickly can you start?', a: 'In most cases, we can match you with the right HR professional within 1–2 business days after your consultation.' },
  { q: 'What industries do you serve?', a: 'We serve virtually all industries including tech, healthcare, retail, finance, hospitality, nonprofits, and more.' },
  { q: 'What if I need multiple services?', a: 'We can create a custom package combining generalist, strategic, and recruiting support tailored to your exact needs.' },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-zinc-800 rounded-xl overflow-hidden">
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between p-5 text-left hover:bg-zinc-800/50 transition-colors">
        <span className="text-white font-medium pr-4">{q}</span>
        {open ? <ChevronUp className="w-5 h-5 text-zinc-400 shrink-0" /> : <ChevronDown className="w-5 h-5 text-zinc-400 shrink-0" />}
      </button>
      {open && (
        <div className="px-5 pb-5 text-zinc-400 text-sm leading-relaxed border-t border-zinc-800">{a}</div>
      )}
    </div>
  );
}

export default function ServicesPage() {
  return (
    <div className="bg-black min-h-screen">
      <SEO
        title="Fractional HR & People Operations Services"
        description="Clearwater HR offers transparent, flexible pricing for fractional HR Generalist, HR Manager, and Recruiting services. Retainer and non-retainer hourly rates for businesses of all sizes."
        canonical="/services"
      />
      <NavBar />
      <div className="pt-16">
        <section className="py-24 px-6 text-center relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-3xl" />
          </div>
          <div className="relative z-10 max-w-3xl mx-auto">
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-block mb-4 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium">
              Transparent Pricing
            </motion.span>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Services & Rates Designed To Scale With Your Business
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-zinc-400 text-lg mb-4">
              Our fee structure is designed to provide exactly what you need as you grow and scale.
            </motion.p>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-zinc-500 text-sm max-w-2xl mx-auto">
              This flexibility allows us to create a tailored plan for your specific business needs and connect you with the right HR leader on our team.
            </motion.p>
          </div>
        </section>

        <section className="py-12 px-6">
          <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
            {services.map((svc, i) => {
              const Icon = svc.icon;
              return (
                <motion.div key={svc.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  className={`rounded-2xl p-8 border flex flex-col ${svc.featured ? 'bg-gradient-to-b from-blue-600/10 to-zinc-900 border-blue-500/40' : 'bg-zinc-900 border-zinc-800'}`}>
                  {svc.featured && <div className="text-center mb-4"><span className="px-3 py-1 bg-blue-600 rounded-full text-white text-xs font-bold">MOST POPULAR</span></div>}
                  <div className="mb-6">
                    <span className={`text-xs font-bold tracking-widest ${svc.color === 'orange' ? 'text-orange-400' : 'text-blue-400'}`}>{svc.badge}</span>
                    <div className={`w-12 h-12 rounded-xl mt-3 mb-4 flex items-center justify-center ${svc.color === 'orange' ? 'bg-orange-500/10 border border-orange-500/20' : 'bg-blue-500/10 border border-blue-500/20'}`}>
                      <Icon className={`w-6 h-6 ${svc.color === 'orange' ? 'text-orange-400' : 'text-blue-400'}`} />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{svc.title}</h3>
                    <p className="text-zinc-500 text-sm">{svc.tagline}</p>
                  </div>
                  <div className="mb-6">
                    <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-3">Qualifications</p>
                    <ul className="space-y-2">
                      {svc.qualifications.map(q => (
                        <li key={q} className="flex items-start gap-2 text-sm text-zinc-400">
                          <Check className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />{q}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mb-6">
                    <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-3">Responsibilities</p>
                    <ul className="space-y-2">
                      {svc.responsibilities.map(r => (
                        <li key={r} className="flex items-start gap-2 text-sm text-zinc-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 mt-2 shrink-0" />{r}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-auto border-t border-zinc-800 pt-6">
                    <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-3">Rates</p>
                    <div className="space-y-2">
                      {svc.rates.map(r => (
                        <div key={r.label} className="flex justify-between items-center">
                          <span className="text-zinc-500 text-sm">{r.label}</span>
                          <span className="text-white font-bold text-lg" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{r.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        <section className="py-20 px-6">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-white text-center mb-12" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Frequently Asked Questions</h2>
            <div className="space-y-3">
              {faqs.map(f => <FAQItem key={f.q} q={f.q} a={f.a} />)}
            </div>
          </div>
        </section>

        <section className="py-16 px-6">
          <div className="max-w-2xl mx-auto text-center bg-zinc-900 border border-zinc-800 rounded-2xl p-12">
            <h3 className="text-2xl font-bold text-white mb-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Not sure which service you need?</h3>
            <p className="text-zinc-400 mb-8">Book a free consultation and we'll match you with the right HR professional for your specific situation.</p>
            <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors">
              Book Free Consultation
            </Link>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
