import HeroSection from '../components/home/HeroSection';
import SocialProofSection from '../components/home/SocialProofSection';
import StatsBar from '../components/home/StatsBar';
import IssuesSection from '../components/home/IssuesSection';
import ServicesPreview from '../components/home/ServicesPreview';
import TestimonialsSection from '../components/home/TestimonialsSection';
import BlogPreview from '../components/home/BlogPreview';
import HomeCTA from '../components/home/HomeCTA';

export default function HomePage() {
  return (
    <div className="bg-background min-h-screen">
      <HeroSection />
      <SocialProofSection />
      <StatsBar />
      <IssuesSection />
      <ServicesPreview />
      <TestimonialsSection />
      <BlogPreview />
      <HomeCTA />
    </div>
  );
}
