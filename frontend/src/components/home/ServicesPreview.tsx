import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Briefcase, BarChart3, Search, ArrowRight } from 'lucide-react';

const services = [
  {
    icon: Briefcase,
    badge: 'OPERATIONAL',
    title: 'HR Generalist',
    experience: '7+ Years Experience',
    description: 'Day-to-day HR operations including payroll, compliance, onboarding/offboarding, benefits administration, and workers\' comp across multiple states.',
    rate: '$85/hr',
    rateLabel: 'retainer rate',
    altRate: '$110/hr non-retainer',
    color: 'blue',
  },
  {
    icon: BarChart3,
    badge: 'STRATEGY',
    title: 'HR Manager',
    experience: '15+ Years Experience',
    description: 'Strategic HR leadership — employee relations, employment law, coaching, disciplinary action, PIPs, org design, and policy development.',
    rate: '$120/hr',
    rateLabel: 'retainer (1-9 hrs)',
    altRate: '$110/hr retainer (10+ hrs) · $185/hr non-retainer',
    color: 'orange',
    featured: true,
  },
  {
    icon: Search,
    badge: 'RECRUITMENT',
    title: 'Recruiter',
    experience: '10+ Years Experience',
    description: 'End-to-end technical recruiting: job postings, sourcing, screening, interview coordination, and offer negotiation for all roles.',
    rate: '$110/hr',
    rateLabel: 'retainer rate',
    altRate: '$150/hr non-retainer',
    color: 'blue',
  },
];

export default function ServicesPreview() {
  return (
    <section className="bg-zinc-950 py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest">What We Offer</span>
          <h2
            className="text-4xl md:text-5xl font-bold text-white mt-3 mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Services Built to Scale
          </h2>
          <p className="text-zinc-400 max-w-xl mx-auto">
            Flexible HR consulting with transparent pricing — no hidden fees, no long-term contracts.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {services.map((svc, i) => (
            <motion.div
              key={svc.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className={`relative rounded-2xl p-8 border transition-all duration-300 hover:scale-105 ${
                svc.featured
                  ? 'bg-gradient-to-b from-blue-600/10 to-zinc-900 border-blue-500/40 shadow-xl shadow-blue-500/10'
                  : 'bg-zinc-900 border-zinc-800 hover:border-zinc-600'
              }`}
            >
              {svc.featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-blue-600 rounded-full text-white text-xs font-bold">
                  MOST POPULAR
                </div>
              )}
              <div className="mb-6">
                <span className={`text-xs font-bold tracking-widest ${svc.color === 'orange' ? 'text-orange-400' : 'text-blue-400'}`}>
                  {svc.badge}
                </span>
                <div className={`w-12 h-12 rounded-xl mt-3 mb-4 flex items-center justify-center ${svc.color === 'orange' ? 'bg-orange-500/10 border border-orange-500/20' : 'bg-blue-500/10 border border-blue-500/20'}`}>
                  <svc.icon className={`w-6 h-6 ${svc.color === 'orange' ? 'text-orange-400' : 'text-blue-400'}`} />
                </div>
                <h3 className="text-2xl font-bold text-white mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  {svc.title}
                </h3>
                <p className="text-xs text-zinc-500 mb-4">{svc.experience}</p>
                <p className="text-zinc-400 text-sm leading-relaxed">{svc.description}</p>
              </div>
              <div className="border-t border-zinc-800 pt-6">
                <div className="text-3xl font-bold text-white mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  {svc.rate}
                  <span className="text-sm font-normal text-zinc-500 ml-1">{svc.rateLabel}</span>
                </div>
                <p className="text-xs text-zinc-600 mt-1">{svc.altRate}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 px-8 py-4 border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white rounded-xl transition-all duration-200 font-medium"
          >
            View Full Service Details
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
