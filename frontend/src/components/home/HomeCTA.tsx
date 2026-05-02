import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Calendar, Phone } from 'lucide-react';

export default function HomeCTA() {
  return (
    <section className="bg-black py-24 px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-3xl overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-zinc-900 to-orange-500/10 border border-zinc-800 rounded-3xl" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-blue-600/20 rounded-full blur-3xl" />

          <div className="relative z-10 p-12 md:p-16 text-center">
            <h2
              className="text-4xl md:text-5xl font-bold text-white mb-4"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Ready to Transform Your HR?
            </h2>
            <p className="text-zinc-400 text-lg max-w-xl mx-auto mb-10">
              Get a free consultation with one of our seasoned HR professionals. No commitment, no pressure — just real expert advice.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-orange-500/20 hover:scale-105"
              >
                <Calendar className="w-5 h-5" />
                Book Free Consultation
              </Link>
              <a
                href="tel:7025183433"
                className="inline-flex items-center gap-2 px-8 py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-xl transition-all duration-200"
              >
                <Phone className="w-5 h-5" />
                (702) 518-3433
              </a>
            </div>
            <p className="mt-6 text-zinc-600 text-sm">Serving businesses in all 50 US states · No long-term contracts</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
