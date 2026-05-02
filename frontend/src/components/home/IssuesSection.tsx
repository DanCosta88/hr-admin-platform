import { motion } from 'motion/react';
import { ShieldCheck, TrendingUp, Heart, Rocket, UserCheck } from 'lucide-react';

const issues = [
  {
    number: '01',
    icon: ShieldCheck,
    title: 'HR Compliance',
    problem: 'Keeping up with ever-changing federal, state, and local employment laws is overwhelming — and one mistake can cost your business thousands.',
    solution: 'We monitor regulatory changes across all 50 states and ensure your policies, handbooks, and practices stay fully compliant — so you can focus on running your business.',
    color: 'blue',
  },
  {
    number: '02',
    icon: TrendingUp,
    title: 'Employee Performance',
    problem: 'Underperforming employees drain productivity, morale, and revenue. Without a clear process, managers avoid hard conversations — letting issues fester.',
    solution: 'We build performance management frameworks, PIPs, and coaching programs that transform underperformers and retain your top talent.',
    color: 'orange',
  },
  {
    number: '03',
    icon: Heart,
    title: 'Company Culture',
    problem: 'A toxic or disengaged workplace leads to high turnover, low productivity, and difficulty attracting good talent — a cycle that\'s hard to break.',
    solution: 'We diagnose your culture through surveys and interviews, then design targeted initiatives that build a workplace people genuinely want to be part of.',
    color: 'blue',
  },
  {
    number: '04',
    icon: Rocket,
    title: 'Growth & Scaling',
    problem: 'Fast-growing companies often outpace their HR infrastructure — leading to chaotic hiring, inconsistent processes, and compliance gaps that create liability.',
    solution: 'We build scalable HR systems, org structures, and hiring pipelines designed to grow with you — from startup to enterprise.',
    color: 'orange',
  },
  {
    number: '05',
    icon: UserCheck,
    title: 'Talent Retention',
    problem: 'Replacing an employee costs 50–200% of their annual salary. Yet most companies don\'t know why people leave until it\'s too late.',
    solution: 'We implement stay interviews, compensation benchmarking, career pathing, and engagement programs that keep your best people from walking out the door.',
    color: 'blue',
  },
];

export default function IssuesSection() {
  return (
    <section className="bg-black py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest">Why Clearwater HR</span>
          <h2
            className="text-4xl md:text-5xl font-bold text-white mt-3 mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Top 5 HR Issues We Solve
          </h2>
          <p className="text-zinc-400 max-w-xl mx-auto">
            Real problems faced by real businesses — and how our team of seasoned HR experts solves them.
          </p>
        </motion.div>

        <div className="space-y-6">
          {issues.map((issue, i) => (
            <motion.div
              key={issue.number}
              initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8 hover:border-zinc-700 transition-colors"
            >
              <div className="flex flex-col md:flex-row md:items-start gap-6">
                <div className="flex items-center gap-4 md:flex-col md:items-center md:gap-2 md:w-24 shrink-0">
                  <span className="text-5xl font-bold text-zinc-800" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    {issue.number}
                  </span>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${issue.color === 'blue' ? 'bg-blue-500/10 border border-blue-500/20' : 'bg-orange-500/10 border border-orange-500/20'}`}>
                    <issue.icon className={`w-5 h-5 ${issue.color === 'blue' ? 'text-blue-400' : 'text-orange-400'}`} />
                  </div>
                </div>
                <div className="flex-1 grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                      {issue.title}
                    </h3>
                    <p className="text-zinc-500 text-sm leading-relaxed">
                      <span className="text-red-400 font-semibold">The Problem: </span>
                      {issue.problem}
                    </p>
                  </div>
                  <div className="bg-zinc-800/50 rounded-xl p-4">
                    <p className="text-zinc-300 text-sm leading-relaxed">
                      <span className="text-green-400 font-semibold">Our Solution: </span>
                      {issue.solution}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
