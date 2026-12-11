export interface ComboboxOption {
  value: string;
  label: string;
  group?: string;
  keywords?: string[];
}

export const EDUCATION_LEVEL_OPTIONS: readonly string[] = [
  "Undergraduate (Bachelor's)",
  "Postgraduate (Master's)",
  'Diploma / Polytechnic',
  'Class 12 / Higher Secondary',
  'PhD / Doctoral',
];

export const INDIAN_INSTITUTIONS: readonly ComboboxOption[] = [
  // Featured & Private / Autonomous Engineering Colleges
  {
    value: 'Narula Institute of Technology',
    label: 'Narula Institute of Technology',
    group: 'Engineering & Technical Institutes',
    keywords: ['NIT', 'Kolkata', 'Agarpara', 'JIS', 'MAKAUT', 'West Bengal'],
  },
  {
    value: 'Jadavpur University',
    label: 'Jadavpur University',
    group: 'State & Autonomous Universities',
    keywords: ['JU', 'Kolkata', 'West Bengal'],
  },
  {
    value: 'Maulana Abul Kalam Azad University of Technology (MAKAUT)',
    label: 'Maulana Abul Kalam Azad University of Technology (MAKAUT)',
    group: 'State & Autonomous Universities',
    keywords: ['WBUT', 'West Bengal', 'Kolkata'],
  },
  {
    value: 'Institute of Engineering and Management (IEM), Kolkata',
    label: 'Institute of Engineering and Management (IEM), Kolkata',
    group: 'Private & Autonomous Colleges',
    keywords: ['IEM', 'Salt Lake', 'West Bengal'],
  },
  {
    value: 'Heritage Institute of Technology, Kolkata',
    label: 'Heritage Institute of Technology, Kolkata',
    group: 'Private & Autonomous Colleges',
    keywords: ['HITK', 'West Bengal'],
  },
  {
    value: 'Techno India University, Kolkata',
    label: 'Techno India University, Kolkata',
    group: 'Private & Autonomous Colleges',
    keywords: ['TIU', 'West Bengal'],
  },

  // IITs
  {
    value: 'IIT Bombay (Indian Institute of Technology Bombay)',
    label: 'IIT Bombay (Indian Institute of Technology Bombay)',
    group: 'IITs',
    keywords: ['IITB', 'Mumbai', 'Maharashtra'],
  },
  {
    value: 'IIT Delhi (Indian Institute of Technology Delhi)',
    label: 'IIT Delhi (Indian Institute of Technology Delhi)',
    group: 'IITs',
    keywords: ['IITD', 'New Delhi'],
  },
  {
    value: 'IIT Madras (Indian Institute of Technology Madras)',
    label: 'IIT Madras (Indian Institute of Technology Madras)',
    group: 'IITs',
    keywords: ['IITM', 'Chennai', 'Tamil Nadu'],
  },
  {
    value: 'IIT Kanpur (Indian Institute of Technology Kanpur)',
    label: 'IIT Kanpur (Indian Institute of Technology Kanpur)',
    group: 'IITs',
    keywords: ['IITK', 'Uttar Pradesh'],
  },
  {
    value: 'IIT Kharagpur (Indian Institute of Technology Kharagpur)',
    label: 'IIT Kharagpur (Indian Institute of Technology Kharagpur)',
    group: 'IITs',
    keywords: ['IITKGP', 'West Bengal'],
  },
  {
    value: 'IIT Roorkee (Indian Institute of Technology Roorkee)',
    label: 'IIT Roorkee (Indian Institute of Technology Roorkee)',
    group: 'IITs',
    keywords: ['IITR', 'Uttarakhand'],
  },
  {
    value: 'IIT Guwahati (Indian Institute of Technology Guwahati)',
    label: 'IIT Guwahati (Indian Institute of Technology Guwahati)',
    group: 'IITs',
    keywords: ['IITG', 'Assam'],
  },
  {
    value: 'IIT Hyderabad (Indian Institute of Technology Hyderabad)',
    label: 'IIT Hyderabad (Indian Institute of Technology Hyderabad)',
    group: 'IITs',
    keywords: ['IITH', 'Telangana'],
  },
  {
    value: 'IIT (BHU) Varanasi',
    label: 'IIT (BHU) Varanasi',
    group: 'IITs',
    keywords: ['IIT BHU', 'Uttar Pradesh'],
  },
  {
    value: 'IIT Indore (Indian Institute of Technology Indore)',
    label: 'IIT Indore (Indian Institute of Technology Indore)',
    group: 'IITs',
    keywords: ['IITI', 'Madhya Pradesh'],
  },

  // NITs
  {
    value: 'NIT Trichy (National Institute of Technology Tiruchirappalli)',
    label: 'NIT Trichy (National Institute of Technology Tiruchirappalli)',
    group: 'NITs',
    keywords: ['NITT', 'Tamil Nadu'],
  },
  {
    value: 'NIT Surathkal (National Institute of Technology Karnataka)',
    label: 'NIT Surathkal (National Institute of Technology Karnataka)',
    group: 'NITs',
    keywords: ['NITK', 'Mangalore', 'Karnataka'],
  },
  {
    value: 'NIT Warangal (National Institute of Technology Warangal)',
    label: 'NIT Warangal (National Institute of Technology Warangal)',
    group: 'NITs',
    keywords: ['NITW', 'Telangana'],
  },
  {
    value: 'NIT Rourkela (National Institute of Technology Rourkela)',
    label: 'NIT Rourkela (National Institute of Technology Rourkela)',
    group: 'NITs',
    keywords: ['NITR', 'Odisha'],
  },
  {
    value: 'NIT Durgapur (National Institute of Technology Durgapur)',
    label: 'NIT Durgapur (National Institute of Technology Durgapur)',
    group: 'NITs',
    keywords: ['NITDGP', 'West Bengal'],
  },
  {
    value: 'NIT Calicut (National Institute of Technology Calicut)',
    label: 'NIT Calicut (National Institute of Technology Calicut)',
    group: 'NITs',
    keywords: ['NITC', 'Kerala'],
  },
  {
    value: 'MNNIT Allahabad (Motilal Nehru National Institute of Technology)',
    label: 'MNNIT Allahabad (Motilal Nehru National Institute of Technology)',
    group: 'NITs',
    keywords: ['Prayagraj', 'Uttar Pradesh'],
  },
  {
    value: 'MNIT Jaipur (Malaviya National Institute of Technology)',
    label: 'MNIT Jaipur (Malaviya National Institute of Technology)',
    group: 'NITs',
    keywords: ['Rajasthan'],
  },
  {
    value: 'VNIT Nagpur (Visvesvaraya National Institute of Technology)',
    label: 'VNIT Nagpur (Visvesvaraya National Institute of Technology)',
    group: 'NITs',
    keywords: ['Maharashtra'],
  },
  {
    value: 'SVNIT Surat (Sardar Vallabhbhai National Institute of Technology)',
    label: 'SVNIT Surat (Sardar Vallabhbhai National Institute of Technology)',
    group: 'NITs',
    keywords: ['Gujarat'],
  },

  // IIITs & Central Universities
  {
    value: 'IIIT Hyderabad (International Institute of Information Technology)',
    label: 'IIIT Hyderabad (International Institute of Information Technology)',
    group: 'IIITs & Central Institutes',
    keywords: ['IIITH', 'Telangana'],
  },
  {
    value: 'IIIT Delhi (Indraprastha Institute of Information Technology)',
    label: 'IIIT Delhi (Indraprastha Institute of Information Technology)',
    group: 'IIITs & Central Institutes',
    keywords: ['IIITD', 'New Delhi'],
  },
  {
    value: 'IIIT Bangalore (International Institute of Information Technology)',
    label: 'IIIT Bangalore (International Institute of Information Technology)',
    group: 'IIITs & Central Institutes',
    keywords: ['IIITB', 'Karnataka'],
  },
  {
    value: 'IIIT Allahabad (Indian Institute of Information Technology)',
    label: 'IIIT Allahabad (Indian Institute of Information Technology)',
    group: 'IIITs & Central Institutes',
    keywords: ['IIITA', 'Prayagraj', 'Uttar Pradesh'],
  },
  {
    value: 'IISc Bengaluru (Indian Institute of Science)',
    label: 'IISc Bengaluru (Indian Institute of Science)',
    group: 'IIITs & Central Institutes',
    keywords: ['IISc', 'Bangalore', 'Karnataka'],
  },
  {
    value: 'University of Delhi (DU)',
    label: 'University of Delhi (DU)',
    group: 'Central & State Universities',
    keywords: ['DU', 'Delhi', 'North Campus', 'South Campus'],
  },
  {
    value: 'Banaras Hindu University (BHU)',
    label: 'Banaras Hindu University (BHU)',
    group: 'Central & State Universities',
    keywords: ['Varanasi', 'Uttar Pradesh'],
  },
  {
    value: 'Delhi Technological University (DTU)',
    label: 'Delhi Technological University (DTU)',
    group: 'Central & State Universities',
    keywords: ['DCE', 'Delhi'],
  },
  {
    value: 'Netaji Subhas University of Technology (NSUT)',
    label: 'Netaji Subhas University of Technology (NSUT)',
    group: 'Central & State Universities',
    keywords: ['NSIT', 'Delhi'],
  },
  {
    value: 'Anna University, Chennai',
    label: 'Anna University, Chennai',
    group: 'Central & State Universities',
    keywords: ['CEG', 'Tamil Nadu'],
  },
  {
    value: 'Savitribai Phule Pune University (SPPU)',
    label: 'Savitribai Phule Pune University (SPPU)',
    group: 'Central & State Universities',
    keywords: ['Pune University', 'Maharashtra'],
  },
  {
    value: 'COEP Technological University, Pune',
    label: 'COEP Technological University, Pune',
    group: 'Central & State Universities',
    keywords: ['COEP', 'Maharashtra'],
  },
  {
    value: 'VJTI Mumbai (Veermata Jijabai Technological Institute)',
    label: 'VJTI Mumbai (Veermata Jijabai Technological Institute)',
    group: 'Central & State Universities',
    keywords: ['Maharashtra'],
  },
  {
    value: 'University of Mumbai',
    label: 'University of Mumbai',
    group: 'Central & State Universities',
    keywords: ['MU', 'Maharashtra'],
  },
  {
    value: 'University of Calcutta',
    label: 'University of Calcutta',
    group: 'Central & State Universities',
    keywords: ['CU', 'Kolkata', 'West Bengal'],
  },
  {
    value: 'Presidency University, Kolkata',
    label: 'Presidency University, Kolkata',
    group: 'Central & State Universities',
    keywords: ['West Bengal'],
  },

  // Private Universities & Colleges
  {
    value: 'BITS Pilani (Birla Institute of Technology and Science)',
    label: 'BITS Pilani (Birla Institute of Technology and Science)',
    group: 'Private & Deemed Universities',
    keywords: ['BITS', 'Goa', 'Hyderabad', 'Rajasthan'],
  },
  {
    value: 'VIT Vellore (Vellore Institute of Technology)',
    label: 'VIT Vellore (Vellore Institute of Technology)',
    group: 'Private & Deemed Universities',
    keywords: ['VIT', 'Tamil Nadu'],
  },
  {
    value: 'SRM Institute of Science and Technology (SRMIST)',
    label: 'SRM Institute of Science and Technology (SRMIST)',
    group: 'Private & Deemed Universities',
    keywords: ['SRM', 'Chennai', 'Tamil Nadu'],
  },
  {
    value: 'Manipal Institute of Technology (MIT), Manipal',
    label: 'Manipal Institute of Technology (MIT), Manipal',
    group: 'Private & Deemed Universities',
    keywords: ['MAHE', 'Karnataka'],
  },
  {
    value: 'Thapar Institute of Engineering and Technology',
    label: 'Thapar Institute of Engineering and Technology',
    group: 'Private & Deemed Universities',
    keywords: ['TIET', 'Patiala', 'Punjab'],
  },
  {
    value: 'Amrita Vishwa Vidyapeetham',
    label: 'Amrita Vishwa Vidyapeetham',
    group: 'Private & Deemed Universities',
    keywords: ['Coimbatore', 'Kerala', 'Tamil Nadu'],
  },
  {
    value: 'RV College of Engineering (RVCE), Bengaluru',
    label: 'RV College of Engineering (RVCE), Bengaluru',
    group: 'Private & Autonomous Colleges',
    keywords: ['VTU', 'Karnataka'],
  },
  {
    value: 'PSG College of Technology, Coimbatore',
    label: 'PSG College of Technology, Coimbatore',
    group: 'Private & Autonomous Colleges',
    keywords: ['Tamil Nadu'],
  },
  {
    value: 'KIIT University (Kalinga Institute of Industrial Technology)',
    label: 'KIIT University (Kalinga Institute of Industrial Technology)',
    group: 'Private & Deemed Universities',
    keywords: ['Bhubaneswar', 'Odisha'],
  },
  {
    value: 'Symbiosis International University, Pune',
    label: 'Symbiosis International University, Pune',
    group: 'Private & Deemed Universities',
    keywords: ['SIU', 'SIT', 'Maharashtra'],
  },
  {
    value: 'Christ University, Bengaluru',
    label: 'Christ University, Bengaluru',
    group: 'Private & Deemed Universities',
    keywords: ['Karnataka'],
  },
  {
    value: 'Amity University',
    label: 'Amity University',
    group: 'Private & Deemed Universities',
    keywords: ['Noida', 'Kolkata', 'Mumbai'],
  },
  {
    value: 'Lovely Professional University (LPU)',
    label: 'Lovely Professional University (LPU)',
    group: 'Private & Deemed Universities',
    keywords: ['Punjab'],
  },
];

export const DEGREE_COURSES: readonly ComboboxOption[] = [
  { value: 'B.Tech / B.E.', label: 'B.Tech / B.E.', group: 'Undergraduate', keywords: ['Bachelor of Technology', 'Engineering', 'BE', 'BTech'] },
  { value: 'B.Sc.', label: 'B.Sc.', group: 'Undergraduate', keywords: ['Bachelor of Science', 'BSc'] },
  { value: 'BCA', label: 'BCA', group: 'Undergraduate', keywords: ['Bachelor of Computer Applications'] },
  { value: 'BBA', label: 'BBA', group: 'Undergraduate', keywords: ['Bachelor of Business Administration'] },
  { value: 'B.Com', label: 'B.Com', group: 'Undergraduate', keywords: ['Bachelor of Commerce', 'BCom'] },
  { value: 'B.A.', label: 'B.A.', group: 'Undergraduate', keywords: ['Bachelor of Arts', 'BA'] },
  { value: 'B.Pharm', label: 'B.Pharm', group: 'Undergraduate', keywords: ['Bachelor of Pharmacy', 'Pharmacy'] },
  { value: 'M.Tech / M.E.', label: 'M.Tech / M.E.', group: 'Postgraduate', keywords: ['Master of Technology', 'ME', 'MTech'] },
  { value: 'M.Sc.', label: 'M.Sc.', group: 'Postgraduate', keywords: ['Master of Science', 'MSc'] },
  { value: 'MCA', label: 'MCA', group: 'Postgraduate', keywords: ['Master of Computer Applications'] },
  { value: 'MBA', label: 'MBA', group: 'Postgraduate', keywords: ['Master of Business Administration', 'PGDM'] },
  { value: 'M.Com', label: 'M.Com', group: 'Postgraduate', keywords: ['Master of Commerce', 'MCom'] },
  { value: 'Diploma', label: 'Diploma', group: 'Polytechnic & Diploma', keywords: ['Polytechnic', 'Engineering Diploma'] },
  { value: 'Ph.D.', label: 'Ph.D.', group: 'Doctoral', keywords: ['PhD', 'Doctorate', 'Research'] },
];

type BranchTrack = 'engineering' | 'computing' | 'business' | 'science' | 'arts' | 'pharmacy';

interface TaggedBranch extends ComboboxOption {
  tracks: BranchTrack[];
}

const ALL_BRANCH_SPECS: readonly TaggedBranch[] = [
  // Requested core Engineering & Computing branches
  {
    value: 'Computer Science and Engineering',
    label: 'Computer Science and Engineering',
    keywords: ['CSE', 'CS', 'Software', 'Computing'],
    tracks: ['engineering', 'computing', 'science'],
  },
  {
    value: 'Information Technology',
    label: 'Information Technology',
    keywords: ['IT', 'Software', 'Systems'],
    tracks: ['engineering', 'computing'],
  },
  {
    value: 'Artificial Intelligence and Machine Learning',
    label: 'Artificial Intelligence and Machine Learning',
    keywords: ['AI', 'ML', 'AI/ML', 'Deep Learning'],
    tracks: ['engineering', 'computing', 'science'],
  },
  {
    value: 'Data Science',
    label: 'Data Science',
    keywords: ['Analytics', 'Statistics', 'Big Data', 'DS'],
    tracks: ['engineering', 'computing', 'science', 'business'],
  },
  {
    value: 'Cyber Security',
    label: 'Cyber Security',
    keywords: ['InfoSec', 'Network Security', 'Security'],
    tracks: ['engineering', 'computing'],
  },
  {
    value: 'Electronics and Communication Engineering',
    label: 'Electronics and Communication Engineering',
    keywords: ['ECE', 'VLSI', 'Embedded Systems', 'Telecom'],
    tracks: ['engineering'],
  },
  {
    value: 'Electrical Engineering',
    label: 'Electrical Engineering',
    keywords: ['EE', 'EEE', 'Power Systems'],
    tracks: ['engineering'],
  },
  {
    value: 'Mechanical Engineering',
    label: 'Mechanical Engineering',
    keywords: ['ME', 'Robotics', 'Manufacturing'],
    tracks: ['engineering'],
  },
  {
    value: 'Civil Engineering',
    label: 'Civil Engineering',
    keywords: ['CE', 'Structural', 'Infrastructure'],
    tracks: ['engineering'],
  },
  {
    value: 'Biotechnology',
    label: 'Biotechnology',
    keywords: ['BioTech', 'Bioengineering', 'Life Sciences'],
    tracks: ['engineering', 'science', 'pharmacy'],
  },
  {
    value: 'Chemical Engineering',
    label: 'Chemical Engineering',
    keywords: ['ChemE', 'Process Engineering'],
    tracks: ['engineering'],
  },
  // Computing / Applications extras
  {
    value: 'Computer Applications',
    label: 'Computer Applications',
    keywords: ['Software Development', 'Full Stack'],
    tracks: ['computing'],
  },
  {
    value: 'Cloud Computing and DevOps',
    label: 'Cloud Computing and DevOps',
    keywords: ['Cloud', 'AWS', 'Kubernetes'],
    tracks: ['computing', 'engineering'],
  },
  // Science extras
  {
    value: 'Physics',
    label: 'Physics',
    keywords: ['Applied Physics'],
    tracks: ['science'],
  },
  {
    value: 'Chemistry',
    label: 'Chemistry',
    keywords: ['Organic', 'Analytical Chemistry'],
    tracks: ['science', 'pharmacy'],
  },
  {
    value: 'Mathematics',
    label: 'Mathematics',
    keywords: ['Applied Math', 'Statistics'],
    tracks: ['science'],
  },
  {
    value: 'Microbiology & Life Sciences',
    label: 'Microbiology & Life Sciences',
    keywords: ['Biology', 'Botany', 'Zoology'],
    tracks: ['science'],
  },
  // Business / Commerce extras
  {
    value: 'Finance & Accounting',
    label: 'Finance & Accounting',
    keywords: ['FinTech', 'Banking', 'Taxation', 'CFA'],
    tracks: ['business'],
  },
  {
    value: 'Marketing & Strategy',
    label: 'Marketing & Strategy',
    keywords: ['Digital Marketing', 'Brand', 'Sales'],
    tracks: ['business'],
  },
  {
    value: 'Business Analytics',
    label: 'Business Analytics',
    keywords: ['Operations', 'Consulting'],
    tracks: ['business'],
  },
  {
    value: 'Human Resource Management',
    label: 'Human Resource Management',
    keywords: ['HR', 'People Operations'],
    tracks: ['business'],
  },
  {
    value: 'General Commerce & Management',
    label: 'General Commerce & Management',
    keywords: ['Entrepreneurship', 'International Business'],
    tracks: ['business'],
  },
  // Arts & Humanities extras
  {
    value: 'Economics & Public Policy',
    label: 'Economics & Public Policy',
    keywords: ['Econometrics', 'Development'],
    tracks: ['arts', 'business'],
  },
  {
    value: 'Psychology & Social Sciences',
    label: 'Psychology & Social Sciences',
    keywords: ['Sociology', 'Political Science'],
    tracks: ['arts'],
  },
  {
    value: 'English Literature & Journalism',
    label: 'English Literature & Journalism',
    keywords: ['Media', 'Communication', 'Mass Comm'],
    tracks: ['arts'],
  },
  // Pharmacy extras
  {
    value: 'Pharmaceutics & Pharmacology',
    label: 'Pharmaceutics & Pharmacology',
    keywords: ['Clinical Research', 'Pharmaceutical Chemistry'],
    tracks: ['pharmacy'],
  },
];

function detectTrackForCourse(course: string): BranchTrack | null {
  const c = course.trim().toLowerCase();
  if (!c) return null;
  if (c.includes('b.tech') || c.includes('m.tech') || c.includes('b.e') || c.includes('m.e') || c.includes('diploma')) {
    return 'engineering';
  }
  if (c.includes('bca') || c.includes('mca')) {
    return 'computing';
  }
  if (c.includes('bba') || c.includes('mba') || c.includes('b.com') || c.includes('m.com')) {
    return 'business';
  }
  if (c.includes('b.sc') || c.includes('m.sc')) {
    return 'science';
  }
  if (c.includes('b.a')) {
    return 'arts';
  }
  if (c.includes('pharm')) {
    return 'pharmacy';
  }
  return null;
}

/**
 * Returns branch options ordered by relevance to the selected Degree / Course,
 * while retaining access to all other specializations cleanly below.
 */
export function getBranchesForCourse(course: string): ComboboxOption[] {
  const track = detectTrackForCourse(course);
  if (!track) {
    return ALL_BRANCH_SPECS.map((b) => ({
      value: b.value,
      label: b.label,
      keywords: b.keywords,
    }));
  }

  const relevant = ALL_BRANCH_SPECS.filter((b) => b.tracks.includes(track)).map((b) => ({
    value: b.value,
    label: b.label,
    group: `Recommended for ${course}`,
    keywords: b.keywords,
  }));

  const others = ALL_BRANCH_SPECS.filter((b) => !b.tracks.includes(track)).map((b) => ({
    value: b.value,
    label: b.label,
    group: 'Other Specializations',
    keywords: b.keywords,
  }));

  return [...relevant, ...others];
}
