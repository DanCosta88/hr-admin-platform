import { Link } from 'react-router-dom';
import { Droplets, Phone, Mail, MapPin, Linkedin, Twitter, Facebook } from 'lucide-react';

const services = [
  { label: 'HR Generalist', to: '/services' },
  { label: 'HR Manager', to: '/services' },
  { label: 'Recruiting', to: '/services' },
  { label: 'HR Audit', to: '/services' },
  { label: 'Project-Based HR', to: '/services' },
];

const company = [
  { label: 'About', to: '/' },
  { label: 'Our Team', to: '/team' },
  { label: 'Blog', to: '/blog' },
  { label: 'Careers', to: '/jobs' },
  { label: 'Contact', to: '/contact' },
];

export default function Footer() {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-800 py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <Droplets className="w-4 h-4 text-white" />
              </div>
              <span className="text-white font-bold text-xl" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                Clearwater<span className="text-blue-500">HR</span>
              </span>
            </Link>
            <p className="text-zinc-400 text-sm mb-2">Your Strategic HR Partner</p>
            <p className="text-zinc-500 text-sm mb-4">Helping businesses grow across all 50 US states</p>
            <a href="tel:7025183433" className="flex items-center gap-2 text-zinc-400 hover:text-white text-sm transition-colors">
              <Phone className="w-4 h-4" />
              (702) 518-3433
            </a>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Services</h4>
            <ul className="space-y-2.5">
              {services.map(s => (
                <li key={s.label}>
                  <Link to={s.to} className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors">{s.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Company</h4>
            <ul className="space-y-2.5">
              {company.map(c => (
                <li key={c.label}>
                  <Link to={c.to} className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors">{c.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Contact</h4>
            <ul className="space-y-3">
              <li>
                <a href="tel:7025183433" className="flex items-center gap-2 text-zinc-500 hover:text-zinc-300 text-sm transition-colors">
                  <Phone className="w-4 h-4 shrink-0" /> (702) 518-3433
                </a>
              </li>
              <li>
                <a href="mailto:info@clearwaterhr.com" className="flex items-center gap-2 text-zinc-500 hover:text-zinc-300 text-sm transition-colors">
                  <Mail className="w-4 h-4 shrink-0" /> info@clearwaterhr.com
                </a>
              </li>
              <li className="flex items-center gap-2 text-zinc-500 text-sm">
                <MapPin className="w-4 h-4 shrink-0" /> Las Vegas, NV
              </li>
              <li className="text-zinc-600 text-xs pl-6">Serving all 50 states</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-zinc-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-zinc-600 text-sm">© 2024 Clearwater HR Consulting. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-white hover:border-zinc-600 transition-colors">
              <Linkedin className="w-4 h-4" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-white hover:border-zinc-600 transition-colors">
              <Twitter className="w-4 h-4" />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-white hover:border-zinc-600 transition-colors">
              <Facebook className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
