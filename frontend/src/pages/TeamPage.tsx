import { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';

const team = [
  { name: 'Sarah Chang, MA, SHRM-SCP', title: 'CEO & Founder', initials: 'SC', gradient: 'from-blue-600 to-blue-800', bio: 'Almost 20 years in HR. Spent years at large global corporations in aerospace defense and public accounting, then 10 years in HR consulting. Helps companies navigate challenges to build scalable people organizations. Works with C-suite leaders on operational efficiency, org design, and competitive compensation.' },
  { name: 'Rachel Alegria, PHR-CA', title: 'Sr. HR Management Consultant', initials: 'RA', gradient: 'from-purple-600 to-purple-800', bio: 'Seasoned HR leader with over 20 years of experience. Strategic, people-first approach across tech, retail, warehousing, e-commerce. Led HR transformations at Target-acquired tech startup. Certified PHR-CA, based in San Francisco Bay Area.' },
  { name: 'Mendi Bitner', title: 'Sr. HR Management Consultant', initials: 'MB', gradient: 'from-teal-600 to-teal-800', bio: 'Over 25 years leading HR in both large and small organizations. Former Chief HR Officer. Built HR functions across healthcare, IT, real estate, mental health, retail, eCommerce, hospitality. From 10,000+ employee enterprises to brand new startups.' },
  { name: 'Stacey Lisowski', title: 'Sr. HR Management Consultant', initials: 'SL', gradient: 'from-orange-600 to-orange-800', bio: 'Over 20 years as a senior HR executive, consultant, and coach. Expert in talent acquisition systems, performance management, employee engagement, DEI strategies, HR technology, compliance, and change management.' },
  { name: 'P. Dana Stotts, MBA, SPHR, SHRM-SCP', title: 'Sr. HR Management Consultant', initials: 'DS', gradient: 'from-indigo-600 to-indigo-800', bio: 'Over 20 years of strategic human capital leadership. Former Chief Human Resources Officer. Expert in AI integrations, executive coaching, M&A, and scalable HR infrastructure. MBA from WGU, AI certification from MIT Sloan.' },
  { name: 'Melene DeWilde, SPHR', title: 'Sr. HR Management Consultant', initials: 'MD', gradient: 'from-rose-600 to-rose-800', bio: 'Business strategist specializing in HR for 25 years. Worked with hundreds of corporations from startups to Fortune 500. Clients include Clorox, Johnson & Johnson, Salesforce, NVIDIA, Wells Fargo.' },
  { name: 'Maria Gurdian', title: 'Sr. HR Management Consultant', initials: 'MG', gradient: 'from-emerald-600 to-emerald-800', bio: 'Seasoned HR leader with 25+ years in hospitality, retail, education, manufacturing. Proven track record opening HR departments, facilitating growth from 150 to 450 employees, managing M&A transitions.' },
  { name: 'Sarah Hermann, MBA', title: 'Sr. HR Management Consultant', initials: 'SH', gradient: 'from-cyan-600 to-cyan-800', bio: '25+ years in HR, labor relations, compensation across healthcare, tech, nonprofits. Deep multi-state expertise in CA, OR, WA, AK. Experienced with union/non-union operations and workplace investigations.' },
  { name: 'Katie Burns', title: 'Sr. HR Generalist', initials: 'KB', gradient: 'from-amber-600 to-amber-800', bio: '10+ years across corporate finance and HR. Background in private equity at Royal Bank of Canada and KeyBank. Last 8 years focused on HR consulting including payroll, recruiting, and generalist work.' },
  { name: 'Ness Dean', title: 'Sr. HR Generalist', initials: 'ND', gradient: 'from-lime-600 to-lime-800', bio: 'Over a decade of HR experience in healthcare, manufacturing, law, and the armed forces. HR leadership in Fortune 500 companies and small businesses under 60 employees.' },
  { name: 'Bobby Nath', title: 'Sr. Recruiter', initials: 'BN', gradient: 'from-sky-600 to-sky-800', bio: 'Seasoned talent acquisition leader with 15+ years. Started at Deutsche Bank, 6+ years recruiting for startups in Silicon Valley. Expert at finding elite talent not currently on the job market.' },
  { name: 'Montanna Washburn', title: 'Sr. HR Management Consultant', initials: 'MW', gradient: 'from-violet-600 to-violet-800', bio: 'Senior HR leader with 20 years experience in people operations, employee relations, payroll, compliance, and org development. Former HR Director. Currently pursuing Juris Doctor degree.' },
];

function TeamCard({ member }: { member: typeof team[0] }) {
  const [expanded, setExpanded] = useState(false);
  const preview = member.bio.substring(0, 150);
  const hasMore = member.bio.length > 150;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
      className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-zinc-700 transition-colors">
      <div className="flex items-start gap-4 mb-4">
        <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${member.gradient} flex items-center justify-center text-white font-bold text-lg shrink-0`} style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
          {member.initials}
        </div>
        <div>
          <h3 className="text-white font-bold leading-tight" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{member.name}</h3>
          <p className="text-blue-400 text-sm mt-0.5">{member.title}</p>
        </div>
      </div>
      <p className="text-zinc-400 text-sm leading-relaxed">
        {expanded ? member.bio : (hasMore ? `${preview}...` : member.bio)}
      </p>
      {hasMore && (
        <button onClick={() => setExpanded(e => !e)} className="text-blue-400 hover:text-blue-300 text-sm mt-2 transition-colors">
          {expanded ? 'Show Less' : 'Read More'}
        </button>
      )}
    </motion.div>
  );
}

export default function TeamPage() {
  return (
    <div className="bg-black min-h-screen">
      <SEO
        title="Leadership Team & HR Consultants"
        description="Meet the Clearwater HR team — 12 seasoned HR professionals with 15–25+ years of experience each, including former CHROs, HR Directors, and senior recruiters across all industries."
        canonical="/team"
      />
      <NavBar />
      <div className="pt-16">
        <section className="py-24 px-6 text-center relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-3xl" />
          </div>
          <div className="relative z-10 max-w-3xl mx-auto">
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-block mb-4 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium">
              Meet The Team
            </motion.span>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-4xl md:text-6xl font-bold text-white mb-6" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Hire A Team Of Seasoned HR Professionals
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-zinc-400 text-lg mb-6">
              Our team consists of highly-seasoned HR professionals with extensive industry experience.
            </motion.p>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-zinc-500 text-sm leading-relaxed">
              We have built HR functions from the ground up, supported high-level strategy, mitigated sensitive employee matters, reduced legal risk, and helped companies create outstanding cultures over and over again.
            </motion.p>
          </div>
        </section>

        <section className="pb-24 px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {team.map(member => <TeamCard key={member.name} member={member} />)}
          </div>
        </section>

        <section className="py-16 px-6">
          <div className="max-w-2xl mx-auto text-center bg-zinc-900 border border-zinc-800 rounded-2xl p-12">
            <h3 className="text-2xl font-bold text-white mb-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Want to work with our team?</h3>
            <p className="text-zinc-400 mb-8">Book a free consultation and we'll match you with the right HR expert for your needs.</p>
            <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors">
              Get In Touch
            </Link>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
