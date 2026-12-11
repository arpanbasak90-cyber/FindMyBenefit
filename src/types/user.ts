export type UserRole = 'user' | 'admin';

export type UserPersonaType = 'student' | 'graduate' | 'job_seeker';

export type AcademicStatus = 'current_student' | 'graduate_alumni';

export type ScoreScale = 'cgpa' | 'percentage';

export interface User {
  id: string;
  fullName: string;
  displayName: string;
  initials: string;
  email: string;
  role: UserRole;
  isDemo: boolean;
  onboardingCompleted: boolean;
  profileCompletionPercent: number;
  registeredAt: string;
  lastActiveLabel: string;
  accountStatus: 'active' | 'pending';
}

export interface OnboardingProfile {
  personal: {
    userType: UserPersonaType;
    fullName: string;
    dateOfBirth: string;
    state: string;
    city: string;
    phone?: string;
    gender?: string;
  };
  education: {
    academicStatus: AcademicStatus;
    educationLevel: string;
    institution: string;
    course: string;
    branch: string;
    academicOrGraduationYear: string;
    scoreScale: ScoreScale;
    scoreValue: string;
  };
  financial: {
    annualFamilyIncomeRange?: string;
    socialCategory?: string;
    financialAidInterests: string[];
  };
  skills: {
    technical: string[];
    nonTechnical: string[];
    custom: string[];
  };
  preferences: {
    opportunityTypes: string[];
    workModes: string[];
    preferredLocations: string;
    minimumStipendOrSalary?: string;
    careerGoals?: string;
  };
}
