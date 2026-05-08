import HeroSection from '../components/home/HeroSection';
import SocialProofSection from '../components/home/SocialProofSection';
import StatsBar from '../components/home/StatsBar';
import IssuesSection from '../components/home/IssuesSection';
import ServicesPreview from '../components/home/ServicesPreview';
import TestimonialsSection from '../components/home/TestimonialsSection';
import BlogPreview from '../components/home/BlogPreview';
import HomeCTA from '../components/home/HomeCTA';
import SEO from '../components/SEO';

const orgSchema = {
  '@context': 'https://schema.org',
  '@type': ['Organization', 'LocalBusiness'],
  name: 'Clearwater HR Consulting',
  url: 'https://clearwaterhrconsulting.com',
  logo: 'https://clearwaterhrconsulting.com/logo.png',
  description: 'Fractional HR leadership and people operations consulting for growing businesses across all 50 US states.',
  telephone: '+17025183433',
  email: 'info@clearwaterhr.com',
  areaServed: 'US',
  serviceType: ['HR Consulting', 'Fractional HR', 'People Operations', 'HR Recruiting'],
  sameAs: [
    'https://www.linkedin.com/company/clearwaterhrconsulting',
  ],
};

export default function HomePage() {
  return (
    <div className="bg-background min-h-screen">
      <SEO
        title="HR Consulting Services"
        description="Clearwater HR provides expert fractional HR leadership, people operations, and recruiting support for small and mid-sized businesses across all 50 US states. Book a free consultation."
        canonical="/"
        schema={orgSchema}
      />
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
