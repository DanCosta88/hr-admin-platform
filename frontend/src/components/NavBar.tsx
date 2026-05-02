import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Droplets, Menu, X, Phone } from 'lucide-react';
import ConsultationModal from '@/components/ConsultationModal';

const links = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/team', label: 'Our Team' },
  { to: '/jobs', label: 'Jobs' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
];

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <nav className="fixed w-full z-50 top-0 bg-black/80 backdrop-blur-xl border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <Droplets className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold text-xl" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Clearwater<span className="text-blue-500">HR</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {links.map(l => (
              <Link
                key={l.to}
                to={l.to}
                className={`text-sm font-medium transition-colors ${
                  pathname === l.to ? 'text-blue-500' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-4">
            <a href="tel:7025183433" className="flex items-center gap-1.5 text-zinc-400 text-sm hover:text-white transition-colors">
              <Phone className="w-3.5 h-3.5" />
              (702) 518-3433
            </a>
            <button
              onClick={() => setModalOpen(true)}
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Book Consultation
            </button>
          </div>

          <button
            onClick={() => setOpen(o => !o)}
            className="md:hidden p-2 text-zinc-400 hover:text-white transition-colors"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-zinc-950 border-t border-zinc-800">
          <div className="px-4 py-4 space-y-1">
            {links.map(l => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  pathname === l.to
                    ? 'text-blue-500 bg-blue-500/10'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                {l.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-zinc-800 space-y-2">
              <a
                href="tel:7025183433"
                className="flex items-center gap-2 px-3 py-2 text-zinc-400 text-sm"
              >
                <Phone className="w-4 h-4" />
                (702) 518-3433
              </a>
              <button
                onClick={() => { setOpen(false); setModalOpen(true); }}
                className="block w-full text-center px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                Book Consultation
              </button>
            </div>
          </div>
        </div>
      )}

      <ConsultationModal open={modalOpen} onOpenChange={setModalOpen} />
    </nav>
  );
}
