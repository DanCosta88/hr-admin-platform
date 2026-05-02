import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import ConsultationModal from '@/components/ConsultationModal';

export default function HeroSection() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <section className="bg-background relative overflow-hidden">
      <nav className="w-full py-5 px-8 flex flex-row items-center justify-between">
        <div className="flex items-center">
          <img
            src="/logo.png"
            alt="Clearwater HR"
            style={{ height: 32 }}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
              (e.target as HTMLImageElement).nextElementSibling!.classList.remove('hidden');
            }}
          />
          <span className="hidden text-foreground font-bold text-lg">Clearwater HR</span>
        </div>
        <div className="hidden md:flex items-center gap-1">
          {[
            { label: 'Home', href: '/' },
            { label: 'Services', href: '/services', chevron: true },
            { label: 'Our Team', href: '/team' },
            { label: 'Jobs', href: '/jobs' },
            { label: 'Blog', href: '/blog', chevron: true },
            { label: 'Contacts', href: '/contact' },
          ].map((item) => (
            <Link key={item.label} to={item.href}>
              <button className="flex items-center gap-1 text-foreground/90 text-base px-3 py-2 rounded-md hover:bg-white/5 transition-colors">
                {item.label}
                {item.chevron && <ChevronDown className="w-4 h-4 opacity-60" />}
              </button>
            </Link>
          ))}
        </div>
        <Button
          variant="heroSecondary"
          size="sm"
          className="rounded-full px-4 py-2 hidden md:flex"
          onClick={() => setModalOpen(true)}
        >
          Book free consultation
        </Button>
      </nav>
      <div className="mt-[3px] w-full h-px bg-gradient-to-r from-transparent via-foreground/20 to-transparent" />

      <div className="flex flex-col items-center pt-20 px-4">
        <h1
          className="font-normal leading-[1.02] tracking-[-0.024em] bg-clip-text text-transparent text-center select-none"
          style={{
            fontSize: 'clamp(80px, 18vw, 230px)',
            fontFamily: "'General Sans', 'Geist Sans', sans-serif",
            backgroundImage: 'linear-gradient(223deg, #E8E8E9 0%, #3A7BBF 104.15%)',
          }}
        >
          Grow
        </h1>
        <p
          className="text-center text-lg leading-8 max-w-md mt-4 opacity-80"
          style={{ color: 'hsl(var(--hero-sub))' }}
        >
          The most powerful AI ever deployed
          <br />
          in talent acquisition
        </p>
        <div className="mt-8 mb-[66px]">
          <Button
            variant="heroSecondary"
            className="px-[29px] py-[24px]"
            onClick={() => setModalOpen(true)}
          >
            Schedule a Consult
          </Button>
        </div>
      </div>

      <ConsultationModal open={modalOpen} onOpenChange={setModalOpen} />
    </section>
  );
}
