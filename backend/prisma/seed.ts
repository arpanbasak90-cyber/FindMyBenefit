import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const prisma = new PrismaClient();

const DEMO_OPPORTUNITIES_SEED = [
  {
    id: 'national-stem-merit-scholarship',
    title: 'National STEM Merit & Means Scholarship',
    organization: 'Bharati Science Foundation (Illustrative Org)',
    organizationDescription:
      'Bharati Science Foundation is a fictional illustrative non-profit trust used here to demonstrate how FindMyBenefit structures scholarship details without implying any real partnership.',
    category: 'scholarship',
    shortDescription:
      'Annual tuition and research stipend for undergraduate engineering students with strong academic standing.',
    fullDescription:
      'The National STEM Merit & Means Scholarship (illustrative sample program) supports talented undergraduate students pursuing engineering, computer science, and natural sciences across recognized Indian institutions.',
    benefitLabel: 'Benefit',
    benefitValue: 'Up to ₹75,000 / yr',
    benefitsList: [
      'Up to ₹75,000 per academic year',
      'Direct tuition & lab fee reimbursement',
      'Mentorship workshops (optional)',
    ],
    isPaid: true,
    annualBenefitInr: 75000,
    educationLevels: ["Undergraduate (Bachelor's)"],
    fieldsOfStudy: ['Computer Science & IT', 'All Engineering'],
    skillsTags: ['Python', 'Research', 'STEM'],
    deadlineDate: '2026-12-28',
    deadlineLabel: '28 Dec 2026',
    opensDate: '01 Nov 2026',
    publishedOrder: 1,
    location: 'Pan-India • Online',
    workMode: 'Online',
    availabilityNote: 'Pan-India • Online Application',
    sourceLabel: 'Public Portal (Demo)',
    officialUrl: 'https://bharati-demo.org/scholarships',
    sourceUrl: 'bharati-demo.org',
    publicationStatus: 'published',
    verificationStatus: 'verified',
    updatedLabel: '09 Dec',
    reliabilityNote: 'Domain verified against illustrative seed registry',
    criteriaSummaryEducation:
      'Enrolled in a full-time undergraduate STEM degree (B.Tech, B.E., B.Sc) at a recognized Indian university.',
    criteriaSummaryAcademic:
      'Minimum 7.5 CGPA or 75% aggregate marks in the most recent completed academic year.',
    criteriaSummaryIncome: 'Annual household income below ₹8,00,000 for need-cum-merit consideration.',
    criteriaSummaryLocationAndAge:
      'Indian resident across any state/UT. Age cap: Not available in source.',
    mandatoryDocuments: [
      'Latest semester academic marksheets',
      'Valid college bonafide / enrollment letter',
      'Family income certificate (from competent authority)',
      'Aadhaar (only if required by official portal for identity/DBT verification)',
    ],
    optionalDocuments: [
      'Updated Resume / CV (for research mentorship track)',
      'Caste / Category certificate (only if applying under reserved quota)',
      'Tuition fee receipt for current academic year',
    ],
    applicationSteps: [
      {
        step: 1,
        title: 'Verify criteria on the official website',
        description:
          "Confirm the latest guidelines, age rules, and document formats directly on the provider's portal.",
      },
      {
        step: 2,
        title: 'Register and upload scanned PDFs',
        description:
          'Create an applicant account on the official portal and upload clear copies of marksheets and income proof.',
      },
      {
        step: 3,
        title: 'Submit before 28 Dec 2026 and save receipt',
        description:
          'Download your application acknowledgement number and mark the status in FindMyBenefit My Applications.',
      },
    ],
    rule: {
      educationLevels: ['Undergraduate'],
      coursesOrBranches: ['B.Tech', 'B.E.', 'B.Sc', 'Computer Science', 'Engineering'],
      minCgpa: 7.5,
      minPercentage: 75,
      maxAnnualIncomeInr: 800000,
      requiredStates: [],
      requiresCurrentStudent: true,
    },
  },
  {
    id: 'software-engineering-summer-intern',
    title: 'Software Engineering Summer Intern',
    organization: 'Kaveri FinTech Labs (Illustrative Org)',
    organizationDescription:
      'Kaveri FinTech Labs is an illustrative product engineering organization used for demo listings.',
    category: 'internship',
    shortDescription:
      'Build React and Python microservices with mentorship from senior engineers in Bengaluru.',
    fullDescription:
      '10-week paid summer product engineering internship working on React frontend modules and Python backend services.',
    benefitLabel: 'Stipend',
    benefitValue: '₹35,000 / month',
    benefitsList: ['₹35,000 monthly stipend', 'Hybrid flexibility in Bengaluru', 'PPO consideration'],
    isPaid: true,
    monthlyStipendInr: 35000,
    educationLevels: ["Undergraduate (Bachelor's)"],
    fieldsOfStudy: ['Computer Science & IT', 'All Engineering'],
    skillsTags: ['React', 'Python', 'JavaScript'],
    deadlineDate: '2026-12-15',
    deadlineLabel: '15 Dec (5d left)',
    isClosingSoon: true,
    opensDate: '20 Nov 2026',
    publishedOrder: 2,
    location: 'Bengaluru • Hybrid',
    workMode: 'Hybrid',
    availabilityNote: 'Bengaluru • Hybrid / Remote',
    sourceLabel: 'Company Careers (Demo)',
    officialUrl: 'https://kaverifintech-demo.in/careers',
    sourceUrl: 'kaverifintech-demo.in',
    publicationStatus: 'published',
    verificationStatus: 'verified',
    updatedLabel: '09 Dec',
    reliabilityNote: 'Domain verified against illustrative seed registry',
    criteriaSummaryEducation: 'Pre-final or final year B.Tech / B.E. CSE or IT students.',
    criteriaSummaryAcademic: 'Minimum 7.0 CGPA with no active backlogs.',
    criteriaSummaryIncome: 'Not applicable.',
    criteriaSummaryLocationAndAge: 'Available for Bengaluru hybrid work mode.',
    mandatoryDocuments: ['1-page technical resume (PDF)', 'Latest semester transcript'],
    optionalDocuments: ['GitHub portfolio links'],
    applicationSteps: [
      {
        step: 1,
        title: 'Prepare updated technical resume',
        description: 'Highlight React and Python projects with links to live repositories.',
      },
      {
        step: 2,
        title: 'Submit via Careers Portal',
        description: 'Complete the short engineering assessment before 15 Dec 2026.',
      },
    ],
    rule: {
      educationLevels: ['Undergraduate'],
      coursesOrBranches: ['B.Tech', 'B.E.', 'Computer Science', 'IT'],
      minCgpa: 7.0,
      requiredSkills: ['React', 'Python'],
      requiresCurrentStudent: true,
    },
  },
  {
    id: 'state-higher-ed-fee-reimbursement',
    title: 'State Higher Education Fee Reimbursement',
    organization: 'Illustrative State Welfare Dept.',
    organizationDescription:
      'Illustrative state welfare department entry demonstrating domicile and income-gated scheme checks.',
    category: 'government-scheme',
    shortDescription:
      'Partial tuition reimbursement for Maharashtra-domiciled students. Requires family income verification.',
    fullDescription:
      'State-level tuition fee reimbursement initiative for eligible students domiciled in Maharashtra.',
    benefitLabel: 'Benefit',
    benefitValue: 'Up to 50% Tuition',
    benefitsList: ['Up to 50% tuition fee reimbursement', 'Direct benefit transfer to institution'],
    isPaid: true,
    annualBenefitInr: 60000,
    educationLevels: ["Undergraduate (Bachelor's)", 'Diploma / Polytechnic', "Postgraduate (Master's)"],
    fieldsOfStudy: ['Computer Science & IT', 'All Engineering', 'Commerce & Management'],
    skillsTags: ['Maharashtra', 'Tuition Aid'],
    deadlineDate: '2027-01-18',
    deadlineLabel: '18 Jan 2027',
    opensDate: '01 Dec 2026',
    publishedOrder: 3,
    location: 'Maharashtra • Online',
    workMode: 'Online',
    availabilityNote: 'Maharashtra • Needs income info',
    sourceLabel: 'State Portal (Demo)',
    officialUrl: 'https://welfare-demo.in/schemes',
    sourceUrl: 'welfare-demo.in',
    publicationStatus: 'published',
    verificationStatus: 'pending-review',
    updatedLabel: '10 Dec',
    reliabilityNote: 'Pending human domain verification check',
    criteriaSummaryEducation: 'Enrolled in accredited degree/diploma institution in Maharashtra.',
    criteriaSummaryAcademic: 'Minimum 60% in previous qualifying examination.',
    criteriaSummaryIncome: 'Annual family income below ₹8,00,000.',
    criteriaSummaryLocationAndAge: 'Maharashtra domicile mandatory.',
    mandatoryDocuments: ['Domicile certificate', 'Income certificate', 'Fee receipt'],
    optionalDocuments: ['Bonafide certificate'],
    applicationSteps: [
      {
        step: 1,
        title: 'Confirm family income bracket',
        description: 'Verify household income eligibility against the ₹8L threshold.',
      },
      {
        step: 2,
        title: 'Apply on State Portal',
        description: 'Upload Maharashtra domicile and fee receipts before 18 Jan 2027.',
      },
    ],
    rule: {
      educationLevels: ['Undergraduate', 'Diploma', 'Postgraduate'],
      minPercentage: 60,
      maxAnnualIncomeInr: 800000,
      requiredStates: ['Maharashtra'],
      requiresCurrentStudent: true,
    },
  },
  {
    id: 'yuva-cloud-ai-fellowship',
    title: 'Yuva Cloud & Applied AI Fellowship',
    organization: 'Deccan Digital Skills Trust (Illustrative Org)',
    organizationDescription:
      'Illustrative skill-building non-profit offering funded cloud and AI cohorts.',
    category: 'skill-development',
    shortDescription:
      '12-week instructor-led cloud architecture and AI engineering cohort with exam voucher.',
    fullDescription:
      '100% fee-waiver fellowship providing cloud fundamentals, applied LLM engineering labs, and certification support.',
    benefitLabel: 'Benefit',
    benefitValue: '100% Fee Waiver',
    benefitsList: ['100% tuition fee waiver', 'Industry certification voucher', 'Live mentor clinics'],
    isPaid: false,
    educationLevels: ["Undergraduate (Bachelor's)", "Postgraduate (Master's)"],
    fieldsOfStudy: ['Computer Science & IT', 'All Engineering'],
    skillsTags: ['Python', 'AI/ML', 'Cloud'],
    deadlineDate: '2027-02-15',
    deadlineLabel: 'Rolling Cohort',
    isRolling: true,
    publishedOrder: 4,
    location: 'Remote • Online',
    workMode: 'Remote',
    availabilityNote: 'Remote • Fee waiver cohort',
    sourceLabel: 'Trust Portal (Demo)',
    officialUrl: 'https://deccan-demo.org/fellowship',
    sourceUrl: 'deccan-demo.org',
    publicationStatus: 'published',
    verificationStatus: 'unverified',
    updatedLabel: '08 Dec',
    reliabilityNote: 'Awaiting initial verification review',
    criteriaSummaryEducation: 'Undergraduate or recent graduate in STEM disciplines.',
    criteriaSummaryAcademic: 'Basic programming proficiency in Python.',
    criteriaSummaryIncome: 'Fee waiver prioritized for families below ₹6,00,000 / year.',
    criteriaSummaryLocationAndAge: 'Remote across India.',
    mandatoryDocuments: ['College ID / Enrollment proof'],
    optionalDocuments: ['GitHub / Resume'],
    applicationSteps: [
      {
        step: 1,
        title: 'Submit cohort interest form',
        description: 'Complete Python baseline quiz and upload student ID.',
      },
    ],
    rule: {
      educationLevels: ['Undergraduate', 'Postgraduate'],
      coursesOrBranches: ['B.Tech', 'B.E.', 'Computer Science', 'IT', 'Engineering'],
      requiredSkills: ['Python', 'AI/ML'],
      maxAnnualIncomeInr: 600000,
    },
  },
  {
    id: 'graduate-systems-engineer-trainee',
    title: 'Graduate Systems Engineer Trainee',
    organization: 'Indus InfraTech Systems (Illustrative Org)',
    organizationDescription:
      'Illustrative enterprise technology employer demonstrating listings with undisclosed compensation or unknown cutoffs.',
    category: 'job',
    shortDescription:
      'Entry-level systems engineering track. Official cutoff criteria not yet published in source.',
    fullDescription:
      'Full-time trainee cohort in Pune focused on backend reliability, cloud infrastructure, and enterprise automation.',
    benefitLabel: 'Salary',
    benefitValue: 'Not disclosed',
    benefitsList: ['Structured 6-month rotational training', 'Pune on-site campus'],
    isPaid: true,
    educationLevels: ["Undergraduate (Bachelor's)"],
    fieldsOfStudy: ['Computer Science & IT', 'All Engineering'],
    skillsTags: ['Linux', 'Systems', 'Python'],
    deadlineDate: '2027-01-22',
    deadlineLabel: '22 Jan 2027',
    publishedOrder: 5,
    location: 'Pune • On-site',
    workMode: 'On-site',
    availabilityNote: 'Pune • On-site (Verify final-year CGPA)',
    sourceLabel: 'Careers Page (Demo)',
    officialUrl: 'https://indusinfra-demo.in/trainee',
    sourceUrl: 'indusinfra-demo.in',
    publicationStatus: 'published',
    verificationStatus: 'verified',
    updatedLabel: '08 Dec',
    reliabilityNote: 'Domain verified against illustrative seed registry',
    criteriaSummaryEducation: 'Final-year B.Tech / B.E. or recent graduate.',
    criteriaSummaryAcademic: 'Official CGPA cutoff not published in source.',
    criteriaSummaryIncome: 'Not applicable.',
    criteriaSummaryLocationAndAge: 'Pune on-site.',
    mandatoryDocuments: ['Resume / CV', 'Consolidated marksheets'],
    optionalDocuments: [],
    applicationSteps: [
      {
        step: 1,
        title: 'Check batch eligibility on Careers Page',
        description: 'Verify whether 2027 graduates are eligible for this trainee cycle.',
      },
    ],
    rule: {
      criteriaUnpublished: true,
    },
  },
  {
    id: 'data-analytics-research-intern',
    title: 'Data Analytics Research Intern',
    organization: 'Narmada Civic Data Lab (Illustrative Org)',
    organizationDescription:
      'Illustrative public-policy research lab offering paid remote analytics sprints.',
    category: 'internship',
    shortDescription:
      'Work with Python and SQL on public education datasets in a remote 10-week research sprint.',
    fullDescription:
      'Remote research internship analyzing open Indian education and skilling datasets using Python and SQL.',
    benefitLabel: 'Stipend',
    benefitValue: '₹22,000 / month',
    benefitsList: ['₹22,000 monthly stipend', '100% remote (India)', 'Co-authored public brief'],
    isPaid: true,
    monthlyStipendInr: 22000,
    educationLevels: ["Undergraduate (Bachelor's)", "Postgraduate (Master's)"],
    fieldsOfStudy: ['Computer Science & IT', 'Commerce & Management', 'Arts & Public Policy'],
    skillsTags: ['Python', 'SQL', 'Data Science'],
    deadlineDate: '2027-01-05',
    deadlineLabel: '05 Jan 2027',
    publishedOrder: 6,
    location: 'Remote (India)',
    workMode: 'Remote',
    availabilityNote: 'Remote • India',
    sourceLabel: 'Lab Portal (Demo)',
    officialUrl: 'https://narmadalab-demo.org/internships',
    sourceUrl: 'narmadalab-demo.org',
    publicationStatus: 'published',
    verificationStatus: 'verified',
    updatedLabel: '09 Dec',
    reliabilityNote: 'Domain verified against illustrative seed registry',
    criteriaSummaryEducation: 'Open to 2nd, 3rd, and final-year undergraduates.',
    criteriaSummaryAcademic: 'Demonstrated SQL and Python data analysis skills.',
    criteriaSummaryIncome: 'Not applicable.',
    criteriaSummaryLocationAndAge: 'Remote anywhere in India.',
    mandatoryDocuments: ['Resume', 'Sample SQL/Python notebook link'],
    optionalDocuments: [],
    applicationSteps: [
      {
        step: 1,
        title: 'Submit portfolio notebook & resume',
        description: 'Upload resume and GitHub notebook link before 05 Jan 2027.',
      },
    ],
    rule: {
      educationLevels: ['Undergraduate', 'Postgraduate'],
      requiredSkills: ['Python', 'SQL'],
      requiresCurrentStudent: true,
    },
  },
  {
    id: 'student-laptop-exam-fee-aid',
    title: 'Digital Learning & Exam Fee Assistance Grant',
    organization: 'Sahyadri Education Aid Council (Illustrative Org)',
    organizationDescription:
      'Illustrative student aid trust offering exam fee waivers and learning hardware subsidies.',
    category: 'education-benefit',
    shortDescription:
      'One-time ₹20,000 learning device subsidy and national exam fee reimbursement for STEM undergraduates.',
    fullDescription:
      'Helps undergraduate students cover competitive certification exam fees and essential computing tools.',
    benefitLabel: 'Benefit',
    benefitValue: 'Up to ₹20,000 Aid',
    benefitsList: ['Up to ₹20,000 hardware/exam aid', 'Direct reimbursement via receipt'],
    isPaid: true,
    annualBenefitInr: 20000,
    educationLevels: ["Undergraduate (Bachelor's)", 'Diploma / Polytechnic'],
    fieldsOfStudy: ['Computer Science & IT', 'All Engineering'],
    skillsTags: ['Student Aid', 'Fee Waiver'],
    deadlineDate: '2026-12-16',
    deadlineLabel: '16 Dec (6d left)',
    isClosingSoon: true,
    publishedOrder: 7,
    location: 'Pan-India • Online',
    workMode: 'Online',
    availabilityNote: 'Pan-India • Exam & device aid',
    sourceLabel: 'Aid Council (Demo)',
    officialUrl: 'https://sahyadriaid-demo.org/grants',
    sourceUrl: 'sahyadriaid-demo.org',
    publicationStatus: 'published',
    verificationStatus: 'verified',
    updatedLabel: '10 Dec',
    reliabilityNote: 'Domain verified against illustrative seed registry',
    criteriaSummaryEducation: 'Full-time Undergraduate or Diploma student in India.',
    criteriaSummaryAcademic: 'Minimum 7.0 CGPA or 70% aggregate.',
    criteriaSummaryIncome: 'Not specified in source.',
    criteriaSummaryLocationAndAge: 'Pan-India • Maximum age 25 years.',
    mandatoryDocuments: ['College bonafide certificate', 'Fee receipt / exam registration slip'],
    optionalDocuments: ['Marksheet copy'],
    applicationSteps: [
      {
        step: 1,
        title: 'Submit bonafide & fee receipt',
        description: 'Upload enrollment proof and receipt on the illustrative portal before 16 Dec 2026.',
      },
    ],
    rule: {
      educationLevels: ['Undergraduate', 'Diploma'],
      minCgpa: 7.0,
      requiresCurrentStudent: true,
      maxAge: 25,
    },
  },
  // Additional admin lifecycle demo records (not returned by public /api/opportunities)
  {
    id: 'regional-innovation-micro-grant',
    title: 'Regional Innovation Micro-Grant',
    organization: 'Western Tech Trust (Demo)',
    organizationDescription: 'Illustrative closed micro-grant listing for admin archive lifecycle demonstration.',
    category: 'scholarship',
    shortDescription: 'Student prototype grant; cycle closed on 08 Dec 2026.',
    fullDescription: 'Illustrative archived micro-grant record for regional student prototypes.',
    benefitLabel: 'Grant',
    benefitValue: '₹25,000 Grant',
    benefitsList: ['₹25,000 prototype grant'],
    isPaid: true,
    educationLevels: ["Undergraduate (Bachelor's)"],
    fieldsOfStudy: ['All Engineering'],
    skillsTags: ['Innovation'],
    deadlineDate: '2026-12-08',
    deadlineLabel: '08 Dec 2026',
    publishedOrder: 8,
    location: 'Maharashtra • Online',
    workMode: 'Online',
    availabilityNote: 'Cycle closed',
    sourceLabel: 'Trust Portal (Demo)',
    officialUrl: 'https://wtech-demo.org/grant',
    sourceUrl: 'wtech-demo.org',
    publicationStatus: 'expired',
    verificationStatus: 'verified',
    updatedLabel: '08 Dec',
    reliabilityNote: 'Domain verified',
    criteriaSummaryEducation: 'Student prototype grant.',
    criteriaSummaryAcademic: 'Cycle closed on 08 Dec 2026.',
    criteriaSummaryIncome: 'Not applicable.',
    criteriaSummaryLocationAndAge: 'Maharashtra.',
    mandatoryDocuments: ['Prototype summary'],
    optionalDocuments: [],
    applicationSteps: [],
    rule: { criteriaUnpublished: false },
  },
  {
    id: 'unverified-cash-grant-listing',
    title: 'Unverified Cash Grant Listing',
    organization: 'External Submission (Demo)',
    organizationDescription: 'Illustrative rejected listing flagged during source verification review.',
    category: 'education-benefit',
    shortDescription: 'Flagged during manual source verification review.',
    fullDescription: 'Sample rejected listing demonstrating source authenticity moderation.',
    benefitLabel: 'Benefit',
    benefitValue: 'Not verified',
    benefitsList: [],
    isPaid: false,
    educationLevels: [],
    fieldsOfStudy: [],
    skillsTags: [],
    deadlineDate: '2026-12-30',
    deadlineLabel: 'Not available',
    publishedOrder: 9,
    location: 'Online',
    workMode: 'Online',
    availabilityNote: 'Rejected in source check',
    sourceLabel: 'External Submission (Demo)',
    officialUrl: 'https://untrusted-demo.net/apply',
    sourceUrl: 'untrusted-demo.net',
    publicationStatus: 'rejected',
    verificationStatus: 'rejected',
    updatedLabel: '07 Dec',
    reliabilityNote: 'Failed domain authenticity check',
    criteriaSummaryEducation: 'Flagged during manual source review.',
    criteriaSummaryAcademic: 'Unverified domain.',
    criteriaSummaryIncome: 'Unverified.',
    criteriaSummaryLocationAndAge: 'Unknown.',
    mandatoryDocuments: [],
    optionalDocuments: [],
    applicationSteps: [],
    rule: { criteriaUnpublished: true },
  },
];

async function main() {
  console.log('Seeding FindMyBenefit illustrative opportunities...');

  for (const item of DEMO_OPPORTUNITIES_SEED) {
    const { rule, ...oppData } = item;
    await prisma.opportunity.upsert({
      where: { id: oppData.id },
      create: {
        ...oppData,
        eligibilityRule: {
          create: {
            criteriaUnpublished: rule.criteriaUnpublished ?? false,
            educationLevels: rule.educationLevels ?? [],
            coursesOrBranches: rule.coursesOrBranches ?? [],
            minCgpa: rule.minCgpa ?? null,
            minPercentage: rule.minPercentage ?? null,
            maxAnnualIncomeInr: rule.maxAnnualIncomeInr ?? null,
            requiredStates: rule.requiredStates ?? [],
            maxAge: rule.maxAge ?? null,
            requiredSkills: rule.requiredSkills ?? [],
            requiresCurrentStudent: rule.requiresCurrentStudent ?? false,
          },
        },
      },
      update: {
        ...oppData,
        eligibilityRule: {
          upsert: {
            create: {
              criteriaUnpublished: rule.criteriaUnpublished ?? false,
              educationLevels: rule.educationLevels ?? [],
              coursesOrBranches: rule.coursesOrBranches ?? [],
              minCgpa: rule.minCgpa ?? null,
              minPercentage: rule.minPercentage ?? null,
              maxAnnualIncomeInr: rule.maxAnnualIncomeInr ?? null,
              requiredStates: rule.requiredStates ?? [],
              maxAge: rule.maxAge ?? null,
              requiredSkills: rule.requiredSkills ?? [],
              requiresCurrentStudent: rule.requiresCurrentStudent ?? false,
            },
            update: {
              criteriaUnpublished: rule.criteriaUnpublished ?? false,
              educationLevels: rule.educationLevels ?? [],
              coursesOrBranches: rule.coursesOrBranches ?? [],
              minCgpa: rule.minCgpa ?? null,
              minPercentage: rule.minPercentage ?? null,
              maxAnnualIncomeInr: rule.maxAnnualIncomeInr ?? null,
              requiredStates: rule.requiredStates ?? [],
              maxAge: rule.maxAge ?? null,
              requiredSkills: rule.requiredSkills ?? [],
              requiresCurrentStudent: rule.requiresCurrentStudent ?? false,
            },
          },
        },
      },
    });
  }

  // Secure Admin Bootstrap ONLY via environment variables (no hardcoded passwords in source code)
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim();
  let adminUserId: string | null = null;

  if (adminEmail && adminPassword && adminPassword.length >= 8) {
    const adminHash = await bcrypt.hash(adminPassword, 10);
    const adminUser = await prisma.user.upsert({
      where: { email: adminEmail },
      create: {
        email: adminEmail,
        passwordHash: adminHash,
        fullName: 'Priya Nair (Admin)',
        displayName: 'Priya Nair',
        initials: 'PN',
        role: 'ADMIN',
        isDemo: true,
        onboardingCompleted: true,
        profileCompletionPercent: 100,
        accountStatus: 'ACTIVE',
      },
      update: {
        passwordHash: adminHash,
        role: 'ADMIN',
      },
    });
    adminUserId = adminUser.id;
    console.log('Bootstrapped ADMIN account from SEED_ADMIN_EMAIL.');
  } else {
    console.log(
      'Skipped ADMIN account bootstrap: set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (8+ chars) in backend/.env to seed an admin.'
    );
  }

  // Optional Demo Student User ONLY when password is provided via environment variable
  const demoUserEmail = process.env.SEED_DEMO_USER_EMAIL?.trim().toLowerCase();
  const demoUserPassword = process.env.SEED_DEMO_USER_PASSWORD?.trim();

  if (demoUserEmail && demoUserPassword && demoUserPassword.length >= 8) {
    const demoHash = await bcrypt.hash(demoUserPassword, 10);
    const demoUser = await prisma.user.upsert({
      where: { email: demoUserEmail },
      create: {
        email: demoUserEmail,
        passwordHash: demoHash,
        fullName: 'Aarav Mehta (Demo)',
        displayName: 'Aarav',
        initials: 'AM',
        role: 'USER',
        isDemo: true,
        onboardingCompleted: true,
        profileCompletionPercent: 80,
        accountStatus: 'ACTIVE',
      },
      update: {
        passwordHash: demoHash,
      },
    });

    await prisma.userProfile.upsert({
      where: { userId: demoUser.id },
      create: {
        userId: demoUser.id,
        userType: 'student',
        fullName: 'Aarav Mehta (Demo)',
        dateOfBirth: '2004-08-14',
        state: 'Maharashtra',
        city: 'Pune',
      },
      update: {},
    });

    await prisma.education.upsert({
      where: { userId: demoUser.id },
      create: {
        userId: demoUser.id,
        academicStatus: 'current_student',
        educationLevel: "Undergraduate (Bachelor's)",
        institution: 'Pune Institute of Engineering (Demo)',
        course: 'B.Tech',
        branch: 'Computer Science & Engineering',
        academicOrGraduationYear: '3rd Year (Expected 2027)',
        scoreScale: 'cgpa',
        scoreValue: '8.7',
      },
      update: {},
    });

    await prisma.financialBackground.upsert({
      where: { userId: demoUser.id },
      create: {
        userId: demoUser.id,
        annualFamilyIncomeRange: '',
        socialCategory: 'General',
        financialAidInterests: ['Merit-cum-Means Scholarships', 'Tuition & Exam Fee Waivers'],
      },
      update: {},
    });

    await prisma.userSkill.deleteMany({ where: { userId: demoUser.id } });
    await prisma.userSkill.createMany({
      data: [
        { userId: demoUser.id, name: 'Python', kind: 'TECHNICAL' },
        { userId: demoUser.id, name: 'React', kind: 'TECHNICAL' },
        { userId: demoUser.id, name: 'JavaScript', kind: 'TECHNICAL' },
        { userId: demoUser.id, name: 'SQL', kind: 'TECHNICAL' },
        { userId: demoUser.id, name: 'AI/ML', kind: 'TECHNICAL' },
        { userId: demoUser.id, name: 'Communication', kind: 'NON_TECHNICAL' },
      ],
      skipDuplicates: true,
    });

    await prisma.careerPreference.upsert({
      where: { userId: demoUser.id },
      create: {
        userId: demoUser.id,
        opportunityTypes: ['Scholarships', 'Paid Internships', 'Skill Development'],
        workModes: ['Remote', 'Hybrid'],
        preferredLocations: 'Pune, Bengaluru, Mumbai',
        minimumStipendOrSalary: '₹25,000+ / month (Internships)',
        careerGoals:
          'Looking for a summer product engineering or AI/ML internship and merit scholarships for my final year.',
      },
      update: {},
    });

    await prisma.userNotificationPreference.upsert({
      where: { userId: demoUser.id },
      create: { userId: demoUser.id },
      update: {},
    });

    for (const oppId of [
      'national-stem-merit-scholarship',
      'software-engineering-summer-intern',
      'state-higher-ed-fee-reimbursement',
      'yuva-cloud-ai-fellowship',
    ]) {
      await prisma.savedOpportunity.upsert({
        where: { userId_opportunityId: { userId: demoUser.id, opportunityId: oppId } },
        create: { userId: demoUser.id, opportunityId: oppId },
        update: {},
      });
    }

    console.log('Bootstrapped Demo USER account from SEED_DEMO_USER_EMAIL.');
  } else {
    console.log(
      'Skipped Demo USER account bootstrap: set SEED_DEMO_USER_EMAIL and SEED_DEMO_USER_PASSWORD (8+ chars) in backend/.env if needed.'
    );
  }

  const existingLogs = await prisma.adminAuditLog.count();
  if (existingLogs === 0) {
    await prisma.adminAuditLog.createMany({
      data: [
        {
          actorUserId: adminUserId,
          action: 'VERIFY_SOURCE',
          entityType: 'Opportunity',
          entityId: 'national-stem-merit-scholarship',
          summary: 'Verified National STEM Merit & Means Scholarship (Seed)',
        },
        {
          actorUserId: adminUserId,
          action: 'ARCHIVE_OPPORTUNITY',
          entityType: 'Opportunity',
          entityId: 'regional-innovation-micro-grant',
          summary: 'Archived Regional Innovation Micro-Grant (Seed)',
        },
      ],
    });
  }

  console.log('Seed completed cleanly.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
