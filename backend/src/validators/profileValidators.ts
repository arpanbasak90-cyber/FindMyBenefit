import { z } from 'zod';

export const updateProfileSchema = z.object({
  onboardingCompleted: z.boolean().optional(),
  personal: z
    .object({
      userType: z.enum(['student', 'graduate', 'job_seeker']),
      fullName: z.string().trim().max(120),
      dateOfBirth: z.string().trim().max(32),
      state: z.string().trim().max(80),
      city: z.string().trim().max(80),
      phone: z.string().trim().max(24).optional().default(''),
      gender: z.string().trim().max(40).optional().default(''),
    })
    .optional(),
  education: z
    .object({
      academicStatus: z.enum(['current_student', 'graduate_alumni']),
      educationLevel: z.string().trim().max(100),
      institution: z.string().trim().max(160),
      course: z.string().trim().max(100),
      branch: z.string().trim().max(120),
      academicOrGraduationYear: z.string().trim().max(80),
      scoreScale: z.enum(['cgpa', 'percentage']),
      scoreValue: z.string().trim().max(20),
    })
    .optional(),
  financial: z
    .object({
      annualFamilyIncomeRange: z.string().trim().max(80).optional().default(''),
      socialCategory: z.string().trim().max(80).optional().default(''),
      financialAidInterests: z.array(z.string().trim().max(100)).max(20).default([]),
    })
    .optional(),
  skills: z
    .object({
      technical: z.array(z.string().trim().max(60)).max(40).default([]),
      nonTechnical: z.array(z.string().trim().max(60)).max(40).default([]),
      custom: z.array(z.string().trim().max(60)).max(40).default([]),
    })
    .optional(),
  preferences: z
    .object({
      opportunityTypes: z.array(z.string().trim().max(80)).max(20).default([]),
      workModes: z.array(z.string().trim().max(40)).max(10).default([]),
      preferredLocations: z.string().trim().max(200),
      minimumStipendOrSalary: z.string().trim().max(80).optional().default(''),
      careerGoals: z.string().trim().max(1000).optional().default(''),
    })
    .optional(),
});
