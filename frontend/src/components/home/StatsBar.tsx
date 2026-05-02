import { motion } from 'motion/react';
import { MapPin, Award, Star, Users } from 'lucide-react';

const stats = [
  { icon: MapPin, value: '50', label: 'States Served', suffix: '' },
  { icon: Award, value: '20+', label: 'Years Experience', suffix: '' },
  { icon: Star, value: '4.9', label: 'Google Rating', suffix: '★' },
  { icon: Users, value: '100+', label: 'Clients Served', suffix: '' },
];

export default function StatsBar() {
  return (
    <section className="bg-zinc-950 border-y border-zinc-800/50 py-12">
      <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="text-center"
          >
            <div className="flex justify-center mb-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-blue-400" />
              </div>
            </div>
            <div className="text-3xl font-bold text-white mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              {stat.value}{stat.suffix}
            </div>
            <div className="text-sm text-zinc-500">{stat.label}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
