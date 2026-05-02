import { useRef, useEffect } from 'react';

const BRANDS = ['Vortex', 'Nimbus', 'Prysma', 'Cirrus', 'Kynder', 'Halcyn'];

export default function SocialProofSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const FADE_DURATION = 0.5;

    function tick() {
      if (!video) return;
      const { currentTime, duration } = video;
      if (!duration) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      let opacity = 1;
      if (currentTime < FADE_DURATION) {
        opacity = currentTime / FADE_DURATION;
      } else if (currentTime > duration - FADE_DURATION) {
        opacity = (duration - currentTime) / FADE_DURATION;
      }
      video.style.opacity = String(Math.max(0, Math.min(1, opacity)));
      rafRef.current = requestAnimationFrame(tick);
    }

    function handleEnded() {
      if (!video) return;
      video.style.opacity = '0';
      setTimeout(() => {
        video!.currentTime = 0;
        video!.play().catch(() => {});
      }, 100);
    }

    video.addEventListener('ended', handleEnded);
    rafRef.current = requestAnimationFrame(tick);
    video.play().catch(() => {});

    return () => {
      cancelAnimationFrame(rafRef.current);
      video.removeEventListener('ended', handleEnded);
    };
  }, []);

  const allBrands = [...BRANDS, ...BRANDS];

  return (
    <section className="relative w-full overflow-hidden" style={{ minHeight: 480 }}>
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        style={{ opacity: 0 }}
      >
        <source
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260308_114720_3dabeb9e-2c39-4907-b747-bc3544e2d5b7.mp4"
          type="video/mp4"
        />
      </video>
      <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center pt-16 pb-24 px-4 gap-20">
        <div className="h-40" />

        <div className="w-full max-w-5xl flex items-center gap-10">
          <p
            className="text-sm whitespace-nowrap shrink-0 leading-6"
            style={{ color: 'hsl(var(--foreground) / 0.5)' }}
          >
            Relied on by brands
            <br />
            across the globe
          </p>
          <div className="flex-1 overflow-hidden">
            <div className="flex gap-16 animate-marquee" style={{ width: 'max-content' }}>
              {allBrands.map((brand, i) => (
                <div key={i} className="flex items-center gap-2 shrink-0">
                  <div className="liquid-glass w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold text-foreground">
                    {brand[0]}
                  </div>
                  <span className="text-base font-semibold text-foreground whitespace-nowrap">
                    {brand}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
