import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';

interface Testimonial {
  id: number;
  name: string;
  company: string;
  role: string;
  content: string;
  rating: number;
}

const fallbackTestimonials: Testimonial[] = [
  { id: 1, name: 'Jennifer M.', company: 'TechStartup Inc.', role: 'CEO', content: 'Clearwater HR transformed our entire HR operation. Sarah and her team built our employee handbook, fixed our compliance gaps, and helped us navigate a difficult termination — all in the first month.', rating: 5 },
  { id: 2, name: 'Marcus T.', company: 'Desert Real Estate Group', role: 'Managing Partner', content: 'We were growing fast and our HR was a mess. Clearwater stepped in with a full audit and roadmap. Six months later we have real systems, happy employees, and zero compliance issues.', rating: 5 },
  { id: 3, name: 'Priya S.', company: 'HealthPath Clinics', role: 'Operations Director', content: 'The STRATEGY HR Manager service is worth every penny. Our HR consultant has deep knowledge of healthcare employment law and has saved us from several costly mistakes.', rating: 5 },
  { id: 4, name: 'David K.', company: 'Logistics Pro LLC', role: 'Owner', content: 'Recruiting used to take us months. With Clearwater\'s recruiter on retainer we filled 3 critical roles in under 6 weeks. The candidates were top quality.', rating: 5 },
  { id: 5, name: 'Amanda R.', company: 'Boutique Hotel Group', role: 'VP People', content: 'After a toxic culture situation, we brought in Clearwater for a full culture reset. Their survey process, leadership coaching, and action planning were exactly what we needed.', rating: 5 },
];

export default function TestimonialsSection() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>(fallbackTestimonials);
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    fetch('/api/v1/testimonials')
      .then(r => r.json())
      .then(data => { if (Array.isArray(data) && data.length) setTestimonials(data); })
      .catch(() => {});
  }, []);

  const visible = testimonials.slice(current, current + 3).length === 3
    ? testimonials.slice(current, current + 3)
    : [...testimonials.slice(current), ...testimonials.slice(0, 3 - (testimonials.length - current))];

  const next = useCallback(() => {
    setDirection(1);
    setCurrent(c => (c + 1) % testimonials.length);
  }, [testimonials.length]);

  const prev = () => {
    setDirection(-1);
    setCurrent(c => (c - 1 + testimonials.length) % testimonials.length);
  };

  useEffect(() => {
    const t = setInterval(next, 6000);
    return () => clearInterval(t);
  }, [next]);

  return (
    <section className="bg-black py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest">Client Stories</span>
          <h2
            className="text-4xl md:text-5xl font-bold text-white mt-3 mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            What Our Clients Say
          </h2>
          <div className="flex justify-center gap-1 mt-2">
            {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-orange-400 text-orange-400" />)}
            <span className="ml-2 text-zinc-400 text-sm">4.9 on Google</span>
          </div>
        </motion.div>

        <div className="relative">
          <div className="grid md:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout" custom={direction}>
              {visible.map((t, i) => (
                <motion.div
                  key={`${t.id}-${current}-${i}`}
                  custom={direction}
                  initial={{ opacity: 0, x: direction * 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -direction * 40 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6"
                >
                  <div className="flex gap-1 mb-4">
                    {[...Array(t.rating)].map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-orange-400 text-orange-400" />
                    ))}
                  </div>
                  <p className="text-zinc-300 text-sm leading-relaxed mb-6">"{t.content}"</p>
                  <div>
                    <p className="font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-zinc-500">{t.role}, {t.company}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="flex justify-center gap-3 mt-8">
            <button onClick={prev} className="w-10 h-10 rounded-full border border-zinc-700 hover:border-zinc-500 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex gap-2 items-center">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`w-2 h-2 rounded-full transition-all ${i === current ? 'bg-blue-500 w-4' : 'bg-zinc-700'}`}
                />
              ))}
            </div>
            <button onClick={next} className="w-10 h-10 rounded-full border border-zinc-700 hover:border-zinc-500 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
