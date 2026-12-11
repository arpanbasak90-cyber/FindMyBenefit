import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicHeader } from '@/components/layout';
import { MaterialIcon } from '@/components/ui';
import { OPPORTUNITY_CATEGORY_LIST } from '@/config/taxonomy';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';

type PersonaKey = 'stem' | 'skills' | 'interests' | 'eligibility';

interface PersonaPreview {
  key: PersonaKey;
  label: string;
  icon: string;
  subcopy: string;
  title: string;
  tags: string[];
  oppType: string;
  oppTitle: string;
  oppScore: string;
  oppDesc: string;
}

const PERSONA_PREVIEWS: PersonaPreview[] = [
  {
    key: 'stem',
    label: 'Education',
    icon: 'school',
    subcopy: 'B.Tech, B.Com, Diploma & Postgraduate tracks',
    title: 'Education-Matched Results',
    tags: ['B.Tech Undergraduate', 'CGPA 8.5+', 'Full-Time Degree'],
    oppType: 'Scholarship • Illustrative Example',
    oppTitle: 'Engineering Excellence Merit Award',
    oppScore: '95% Match',
    oppDesc:
      'Matched because your undergraduate engineering status and academic standing meet all core criteria.',
  },
  {
    key: 'skills',
    label: 'Skills',
    icon: 'code',
    subcopy: 'Python, Data Analysis, UI Design, Finance',
    title: 'Skills-Matched Results',
    tags: ['Python', 'Data Analysis', 'React'],
    oppType: 'Paid Internship • Illustrative Example',
    oppTitle: 'Product Analytics Summer Intern',
    oppScore: '93% Match',
    oppDesc:
      'Matched because your verified Python and data visualization skills align with the team requirements.',
  },
  {
    key: 'interests',
    label: 'Interests',
    icon: 'interests',
    subcopy: 'Research, Startups, Public Policy, Green Tech',
    title: 'Interests-Matched Results',
    tags: ['Green Tech', 'Research', 'Startups'],
    oppType: 'Skill Program • Illustrative Example',
    oppTitle: 'Clean Energy Innovation Fellowship',
    oppScore: '90% Match',
    oppDesc:
      'Matched because your interest in sustainability and early-stage ventures fits this funded cohort.',
  },
  {
    key: 'eligibility',
    label: 'Eligibility',
    icon: 'verified',
    subcopy: 'Domicile state, merit score & income bracket',
    title: 'Eligibility-Verified Results',
    tags: ['Karnataka Domicile', 'Income < ₹6L/yr', 'First-Gen Student'],
    oppType: 'Government Scheme • Illustrative Example',
    oppTitle: 'State Higher Education Tuition Waiver',
    oppScore: '98% Match',
    oppDesc:
      'Matched because your state domicile and household income bracket satisfy the official scheme rules.',
  },
];

type FooterTopic = 'contact' | 'privacy' | 'terms' | 'disclaimer' | null;

const FOOTER_MODAL_COPY: Record<Exclude<FooterTopic, null>, { title: string; body: string }> = {
  contact: {
    title: 'Contact FindMyBenefit (Prototype)',
    body: 'FindMyBenefit is currently running as an interactive frontend prototype. For support inquiries in production, contact support@findmybenefit.example.',
  },
  privacy: {
    title: 'Privacy Policy Summary',
    body: 'FindMyBenefit collects only profile details needed to match opportunities. Financial income ranges are strictly optional, and sensitive documents (Aadhaar, PAN, bank details) are never requested during onboarding.',
  },
  terms: {
    title: 'Terms of Use',
    body: 'All opportunity listings and match scores in this prototype are illustrative examples. Always verify official deadlines, rules, and eligibility requirements on the issuing organization website before applying.',
  },
  disclaimer: {
    title: 'Independent Platform Disclaimer',
    body: 'FindMyBenefit is an independent AI-powered discovery platform and is not affiliated with any government agency, university, or private employer.',
  },
};

export function LandingPage() {
  const [selectedPersona, setSelectedPersona] = useState<PersonaKey>('stem');
  const [footerTopic, setFooterTopic] = useState<FooterTopic>(null);
  const { isAuthenticated, user } = useAuth();
  const { lastStepPath } = useOnboarding();

  const activePersona =
    PERSONA_PREVIEWS.find((p) => p.key === selectedPersona) ?? PERSONA_PREVIEWS[0];
  const primaryCtaTarget = isAuthenticated
    ? user?.onboardingCompleted
      ? '/dashboard'
      : lastStepPath || '/onboarding/personal'
    : '/register';

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section
          id="home"
          className="bg-gradient-to-b from-light-surface-container-lowest via-light-surface to-light-surface-container-low py-section-sm md:py-section-lg border-b border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-page-margin">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
              {/* Left Column: Copy & Actions */}
              <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
                <div className="flex flex-col gap-gutter-md">
                  <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full bg-primary-95 border border-primary-90">
                    <MaterialIcon name="auto_awesome" filled className="text-label-md text-light-primary" />
                    <span className="font-label text-label-md text-light-primary">
                      Opportunities shouldn&apos;t be difficult to find.
                    </span>
                  </div>

                  <h1 className="font-display text-display-lg-mobile md:text-display-lg text-brand-navy text-balance">
                    Discover Opportunities Meant for You
                  </h1>

                  <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
                    FindMyBenefit uses AI to match Indian students, fresh graduates, and job seekers
                    with relevant scholarships, paid internships, government schemes, and career
                    programs based on your real eligibility.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md">
                  <Link
                    to={primaryCtaTarget}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-DEFAULT bg-light-primary text-light-on-primary hover:bg-primary-40 active:bg-primary-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change shadow-sm"
                  >
                    <MaterialIcon name="auto_awesome" className="text-title-md" />
                    <span className="font-label text-label-lg">Find My Benefits</span>
                  </Link>

                  <a
                    href="#explore"
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-DEFAULT bg-light-surface-container-lowest text-brand-navy border border-light-outline-variant hover:bg-primary-95 hover:border-brand-violet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                  >
                    <span className="font-label text-label-lg">Explore Opportunities</span>
                  </a>
                </div>

                {/* Illustrative Quick Signals */}
                <div className="flex flex-wrap items-center gap-gutter-lg pt-gutter-sm text-light-on-surface-variant">
                  <div className="inline-flex items-center gap-2">
                    <MaterialIcon name="check_circle" className="text-title-md text-light-success" />
                    <span className="font-body text-body-sm">Plain-language eligibility checks</span>
                  </div>
                  <div className="inline-flex items-center gap-2">
                    <MaterialIcon name="notifications_active" className="text-title-md text-light-primary" />
                    <span className="font-body text-body-sm">Smart deadline alerts</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Polished Product Dashboard Preview */}
              <div className="lg:col-span-6">
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-lg overflow-hidden">
                  {/* App Window Header */}
                  <div className="bg-brand-navy text-brand-white px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-8 h-8 rounded-DEFAULT bg-secondary-20 flex items-center justify-center text-primary-80 shrink-0">
                        <MaterialIcon name="person" className="text-title-md" />
                      </span>
                      <div>
                        <p className="font-label text-label-md text-brand-white">
                          Aarav Sharma • B.Tech CSE (3rd Year)
                        </p>
                        <p className="font-body text-label-sm text-secondary-90">
                          Bengaluru, Karnataka • Illustrative Profile
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-20 text-primary-80 font-mono text-mono-sm shrink-0">
                      <MaterialIcon name="auto_awesome" className="text-label-sm" />
                      <span>AI Feed</span>
                    </span>
                  </div>

                  {/* Dashboard Body */}
                  <div className="p-gutter-md sm:p-gutter-lg bg-light-surface-container-low flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-label text-label-md text-brand-navy">
                        Top Matched Opportunities
                      </span>
                      <span className="font-mono text-mono-sm text-light-primary">
                        Sorted by Eligibility
                      </span>
                    </div>

                    {/* Sample Opportunity Card 1 */}
                    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
                      <header className="flex items-start justify-between gap-gutter-sm">
                        <div>
                          <span className="font-label text-label-sm text-light-primary">
                            Scholarship • Illustrative
                          </span>
                          <h2 className="font-title text-title-md text-brand-navy">
                            National Merit STEM Scholarship
                          </h2>
                          <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                            Up to ₹75,000 / year • Tuition &amp; Stipend
                          </p>
                        </div>
                        <span
                          role="status"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-success-container text-light-on-success-container font-mono text-mono-sm tabular-nums shrink-0"
                        >
                          <MaterialIcon name="check_circle" className="text-label-sm" />
                          <span>96% Match</span>
                        </span>
                      </header>
                      <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
                        <span className="font-body text-label-sm text-light-on-surface-variant">
                          Why you qualify: B.Tech enrollment &amp; 8.5+ CGPA
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          Due 28 Dec
                        </span>
                      </div>
                    </article>

                    {/* Sample Opportunity Card 2 */}
                    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
                      <header className="flex items-start justify-between gap-gutter-sm">
                        <div>
                          <span className="font-label text-label-sm text-light-primary">
                            Paid Internship • Illustrative
                          </span>
                          <h2 className="font-title text-title-md text-brand-navy">
                            FinTech Product Engineering Intern
                          </h2>
                          <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                            Bengaluru / Hybrid • ₹35,000 / month
                          </p>
                        </div>
                        <span
                          role="status"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-warning-container text-light-on-warning-container font-mono text-mono-sm tabular-nums shrink-0"
                        >
                          <MaterialIcon name="schedule" className="text-label-sm" />
                          <span>Closes in 5d</span>
                        </span>
                      </header>
                      <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
                        <span className="font-body text-label-sm text-light-on-surface-variant">
                          Why you qualify: React, Python &amp; 2027 grad
                        </span>
                        <span className="font-mono text-mono-sm text-light-success tabular-nums">
                          91% Match
                        </span>
                      </div>
                    </article>

                    {/* Sample Opportunity Card 3 */}
                    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
                      <header className="flex items-start justify-between gap-gutter-sm">
                        <div>
                          <span className="font-label text-label-sm text-light-primary">
                            Skill Program • Illustrative
                          </span>
                          <h2 className="font-title text-title-md text-brand-navy">
                            Yuva Cloud &amp; AI Fellowship
                          </h2>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            100% Fee Waiver • Industry Certification
                          </p>
                        </div>
                        <span
                          role="status"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-95 text-light-primary font-mono text-mono-sm tabular-nums shrink-0"
                        >
                          <span>89% Match</span>
                        </span>
                      </header>
                      <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
                        <span className="font-body text-label-sm text-light-on-surface-variant">
                          Why you qualify: Karnataka domicile &amp; STEM track
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          Open Now
                        </span>
                      </div>
                    </article>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Value Propositions Section */}
        <section className="py-section-sm md:py-section-lg bg-light-surface-container-lowest">
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-page-margin">
            <div className="max-w-2xl mb-gutter-xl">
              <h2 className="font-headline text-display-md-mobile md:text-display-md text-brand-navy text-balance mb-gutter-sm">
                Built to cut through the noise
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                Stop scrolling through dozens of scattered portals and dense PDFs. Get clear answers
                on what fits you and when to apply.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {/* Value Prop 1 */}
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-lg h-full">
                <div className="flex flex-col gap-gutter-sm">
                  <div className="w-11 h-11 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center">
                    <MaterialIcon name="auto_awesome" />
                  </div>
                  <h3 className="font-headline text-headline-sm text-brand-navy">
                    Personalized opportunity matching
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Our AI maps your academic background, skills, location, and career interests to
                    surface opportunities you actually qualify for.
                  </p>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-md text-brand-navy">Profile Fit Score</span>
                  <span className="font-mono text-mono-sm text-light-success bg-light-success-container px-2.5 py-0.5 rounded-full tabular-nums">
                    96% Match
                  </span>
                </div>
              </div>

              {/* Value Prop 2 */}
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-lg h-full">
                <div className="flex flex-col gap-gutter-sm">
                  <div className="w-11 h-11 rounded-md bg-brand-navy text-brand-white flex items-center justify-center">
                    <MaterialIcon name="fact_check" />
                  </div>
                  <h3 className="font-headline text-headline-sm text-brand-navy">
                    Clear eligibility explanations
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Every listing translates complex official rules into a simple checklist—showing
                    exactly why you match and what documents to keep ready.
                  </p>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 text-light-success">
                    <MaterialIcon name="check_circle" className="text-label-md" />
                    <span className="font-label text-label-sm text-brand-navy">
                      Enrolled in recognized Indian university
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-light-success">
                    <MaterialIcon name="check_circle" className="text-label-md" />
                    <span className="font-label text-label-sm text-brand-navy">
                      Meets annual family income threshold
                    </span>
                  </div>
                </div>
              </div>

              {/* Value Prop 3 */}
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-lg h-full">
                <div className="flex flex-col gap-gutter-sm">
                  <div className="w-11 h-11 rounded-md bg-primary-90 text-light-primary flex items-center justify-center">
                    <MaterialIcon name="notifications_active" />
                  </div>
                  <h3 className="font-headline text-headline-sm text-brand-navy">
                    Deadline reminders
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Save opportunities to your tracker and receive timely reminders before
                    application windows close, so high-value deadlines never slip by.
                  </p>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-md text-brand-navy">
                    Application Window
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-warning-container bg-light-warning-container px-2.5 py-0.5 rounded-full tabular-nums">
                    Closes in 5d
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Opportunity Category Cards Section */}
        <section
          id="explore"
          className="py-section-sm md:py-section-lg bg-light-surface border-y border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-page-margin">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl">
              <div className="max-w-2xl">
                <h2 className="font-headline text-display-md-mobile md:text-display-md text-brand-navy text-balance mb-gutter-sm">
                  Explore Opportunities Across Six Categories
                </h2>
                <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                  From funding your degree to landing your first paid role, browse curated pathways
                  built for Indian students and graduates.
                </p>
              </div>
              <Link
                to={isAuthenticated && user?.onboardingCompleted ? '/discover' : '/register'}
                className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:text-primary-30 shrink-0"
              >
                <span>Browse all categories</span>
                <MaterialIcon name="arrow_forward" className="text-title-md" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {OPPORTUNITY_CATEGORY_LIST.map((cat) => (
                <Link
                  key={cat.id}
                  to={
                    isAuthenticated && user?.onboardingCompleted
                      ? `/discover?category=${cat.id}`
                      : '/register'
                  }
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg hover:border-brand-violet hover:shadow-md transition-colors duration-state-change ease-state-change flex flex-col justify-between gap-gutter-md h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="w-11 h-11 rounded-md bg-primary-95 text-light-primary flex items-center justify-center">
                      <MaterialIcon name={cat.icon} />
                    </div>
                    <h3 className="font-title text-title-md text-brand-navy">{cat.label}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {cat.description}
                    </p>
                  </div>
                  <span className="font-label text-label-sm text-light-primary">
                    {cat.tagline} →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="how-it-works"
          className="py-section-sm md:py-section-lg bg-light-surface-container-lowest"
        >
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-page-margin">
            <div className="max-w-2xl mb-gutter-xl">
              <h2 className="font-headline text-display-md-mobile md:text-display-md text-brand-navy text-balance mb-gutter-sm">
                How FindMyBenefit Works
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                Go from an overwhelming search to a personalized shortlist in three straightforward
                steps.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              <div className="bg-light-surface border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md h-full">
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 rounded-full bg-primary-95 text-light-primary flex items-center justify-center">
                    <MaterialIcon name="person_add" />
                  </span>
                  <span className="font-mono text-mono-sm text-light-primary">Step 1</span>
                </div>
                <h3 className="font-headline text-headline-sm text-brand-navy">
                  Create your profile
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Share your current degree, skills, state of residence, interests, and basic
                  eligibility details once.
                </p>
              </div>

              <div className="bg-light-surface border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md h-full">
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 rounded-full bg-primary-95 text-light-primary flex items-center justify-center">
                    <MaterialIcon name="manage_search" />
                  </span>
                  <span className="font-mono text-mono-sm text-light-primary">Step 2</span>
                </div>
                <h3 className="font-headline text-headline-sm text-brand-navy">
                  Discover matching opportunities
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Review an AI-ranked feed of scholarships, internships, jobs, and schemes with
                  transparent match scores.
                </p>
              </div>

              <div className="bg-light-surface border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md h-full">
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 rounded-full bg-primary-95 text-light-primary flex items-center justify-center">
                    <MaterialIcon name="event_available" />
                  </span>
                  <span className="font-mono text-mono-sm text-light-primary">Step 3</span>
                </div>
                <h3 className="font-headline text-headline-sm text-brand-navy">
                  Track applications and deadlines
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Bookmark top picks, check off required documents, and get reminded well before
                  submission dates.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Personalization Section */}
        <section
          id="personalization"
          className="py-section-sm md:py-section-lg bg-light-surface-container-low border-t border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-page-margin">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
              {/* Left Column: Interactive Signal Controls */}
              <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
                <div>
                  <h2 className="font-headline text-display-md-mobile md:text-display-md text-brand-navy text-balance mb-gutter-sm">
                    Powered by Who You Are, Not Keyword Guesswork
                  </h2>
                  <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                    Select a profile focus below to see how your education, skills, interests, and
                    eligibility shape your recommendations.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  {PERSONA_PREVIEWS.map((persona) => {
                    const isSelected = persona.key === selectedPersona;
                    return (
                      <button
                        key={persona.key}
                        type="button"
                        onClick={() => setSelectedPersona(persona.key)}
                        className={`text-left p-gutter-md rounded-lg border bg-light-surface-container-lowest transition-colors duration-state-change ${
                          isSelected
                            ? 'border-brand-violet shadow-sm'
                            : 'border-light-outline-variant hover:border-brand-violet'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <MaterialIcon
                            name={persona.icon}
                            className="text-title-md text-light-primary"
                          />
                          <span className="font-title text-title-md text-brand-navy">
                            {persona.label}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {persona.subcopy}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Live Matching Preview */}
              <div className="lg:col-span-6">
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg shadow-md flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
                    <div>
                      <span className="font-label text-label-sm text-light-primary">
                        Recommendation Signal
                      </span>
                      <h3 className="font-headline text-headline-sm text-brand-navy">
                        {activePersona.title}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-95 text-light-primary font-mono text-mono-sm">
                      Live Preview
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {activePersona.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-full bg-secondary-95 text-brand-navy font-label text-label-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <div>
                        <span className="font-label text-label-sm text-light-primary">
                          {activePersona.oppType}
                        </span>
                        <h4 className="font-title text-title-md text-brand-navy">
                          {activePersona.oppTitle}
                        </h4>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-light-success-container text-light-on-success-container font-mono text-mono-sm tabular-nums shrink-0">
                        {activePersona.oppScore}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {activePersona.oppDesc}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section id="cta" className="py-section-sm md:py-section-lg bg-brand-navy text-brand-white">
          <div className="max-w-4xl mx-auto px-gutter-md sm:px-page-margin text-center flex flex-col items-center gap-gutter-lg">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-20 text-primary-80">
              <MaterialIcon name="auto_awesome" filled className="text-label-md" />
              <span className="font-label text-label-md">Free for students and job seekers</span>
            </div>

            <h2 className="font-display text-display-md-mobile md:text-display-md text-brand-white text-balance">
              Your next opportunity starts here.
            </h2>
            <p className="font-body text-body-lg text-secondary-90 max-w-prose text-pretty">
              Create your profile in a few minutes and discover scholarships, paid internships,
              government schemes, and career programs tailored to you.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-gutter-md">
              <Link
                to={primaryCtaTarget}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-DEFAULT bg-brand-white text-brand-navy hover:bg-primary-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-80 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy transition-colors duration-state-change ease-state-change shadow-sm"
              >
                <span className="font-label text-label-lg">
                  {isAuthenticated ? 'Continue to Your Profile' : 'Create Your Free Account'}
                </span>
                <MaterialIcon name="arrow_forward" className="text-title-md" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        id="about"
        className="bg-light-surface-container-lowest border-t border-light-outline-variant py-gutter-xl"
      >
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-page-margin">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg pb-gutter-lg border-b border-light-outline-variant">
            <div className="flex flex-col gap-1.5">
              <div className="inline-flex items-center gap-2">
                <span className="w-7 h-7 rounded-sm bg-brand-navy text-brand-white flex items-center justify-center">
                  <MaterialIcon name="auto_awesome" filled className="text-body-md text-primary-80" />
                </span>
                <span className="font-headline text-title-md text-brand-navy">FindMyBenefit</span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Opportunities shouldn&apos;t be difficult to find.
              </p>
            </div>

            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-gutter-lg">
              <a
                href="#about"
                className="font-label text-label-md text-light-on-surface-variant hover:text-brand-navy"
              >
                About
              </a>
              <button
                type="button"
                onClick={() => setFooterTopic('contact')}
                className="font-label text-label-md text-light-on-surface-variant hover:text-brand-navy"
              >
                Contact
              </button>
              <button
                type="button"
                onClick={() => setFooterTopic('privacy')}
                className="font-label text-label-md text-light-on-surface-variant hover:text-brand-navy"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setFooterTopic('terms')}
                className="font-label text-label-md text-light-on-surface-variant hover:text-brand-navy"
              >
                Terms
              </button>
              <button
                type="button"
                onClick={() => setFooterTopic('disclaimer')}
                className="font-label text-label-md text-light-on-surface-variant hover:text-brand-navy"
              >
                Disclaimer
              </button>
            </nav>
          </div>

          <div className="pt-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm">
            <p className="font-body text-label-sm text-light-on-surface-variant">
              FindMyBenefit is an independent AI-powered discovery platform and is not affiliated
              with any government agency.
            </p>
            <p className="font-body text-label-sm text-light-on-surface-variant">
              © 2026 FindMyBenefit. Sample opportunities shown are illustrative.
            </p>
          </div>
        </div>
      </footer>

      {/* Footer Information Dialog */}
      {footerTopic && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-modal-title"
          className="fixed inset-0 z-50 bg-brand-navy/50 flex items-center justify-center p-gutter-md"
          onClick={() => setFooterTopic(null)}
        >
          <div
            className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg shadow-lg flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 id="footer-modal-title" className="font-headline text-headline-sm text-brand-navy">
                {FOOTER_MODAL_COPY[footerTopic].title}
              </h3>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setFooterTopic(null)}
                className="p-1 rounded-DEFAULT text-light-on-surface-variant hover:bg-primary-95"
              >
                <MaterialIcon name="close" className="text-title-md" />
              </button>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {FOOTER_MODAL_COPY[footerTopic].body}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setFooterTopic(null)}
                className="px-gutter-md py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-primary-40"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
