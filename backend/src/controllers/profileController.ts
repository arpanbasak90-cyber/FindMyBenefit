import type { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { deriveDisplayName, deriveInitials } from '../utils/dates.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { mapFullProfileToDto, mapUserToDto } from '../utils/mappers.js';
import { computeProfileCompletionPercent } from '../utils/profileCompletion.js';
import { updateProfileSchema } from '../validators/profileValidators.js';

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }

  const userRecord = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: {
      profile: true,
      education: true,
      financialBackground: true,
      skills: true,
      careerPreference: true,
    },
  });

  if (!userRecord) {
    throw new AppError(404, 'User record not found.', 'NOT_FOUND');
  }

  res.setHeader('Cache-Control', 'no-store');
  res.json({
    user: mapUserToDto(userRecord),
    profile: mapFullProfileToDto(userRecord),
  });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required.', 'UNAUTHORIZED');
  }
  const userId = req.user.id;
  const input = updateProfileSchema.parse(req.body);

  const updatedRecord = await prisma.$transaction(async (tx) => {
    if (input.personal) {
      await tx.userProfile.upsert({
        where: { userId },
        create: {
          userId,
          userType: input.personal.userType,
          fullName: input.personal.fullName,
          dateOfBirth: input.personal.dateOfBirth,
          state: input.personal.state,
          city: input.personal.city,
          phone: input.personal.phone || null,
          gender: input.personal.gender || null,
        },
        update: {
          userType: input.personal.userType,
          fullName: input.personal.fullName,
          dateOfBirth: input.personal.dateOfBirth,
          state: input.personal.state,
          city: input.personal.city,
          phone: input.personal.phone || null,
          gender: input.personal.gender || null,
        },
      });
    }

    if (input.education) {
      await tx.education.upsert({
        where: { userId },
        create: { userId, ...input.education },
        update: { ...input.education },
      });
    }

    if (input.financial) {
      await tx.financialBackground.upsert({
        where: { userId },
        create: {
          userId,
          annualFamilyIncomeRange: input.financial.annualFamilyIncomeRange || null,
          socialCategory: input.financial.socialCategory || null,
          financialAidInterests: input.financial.financialAidInterests,
        },
        update: {
          annualFamilyIncomeRange: input.financial.annualFamilyIncomeRange || null,
          socialCategory: input.financial.socialCategory || null,
          financialAidInterests: input.financial.financialAidInterests,
        },
      });
    }

    if (input.skills) {
      await tx.userSkill.deleteMany({ where: { userId } });
      const rows = [
        ...input.skills.technical.map((name) => ({ userId, name, kind: 'TECHNICAL' as const })),
        ...input.skills.nonTechnical.map((name) => ({
          userId,
          name,
          kind: 'NON_TECHNICAL' as const,
        })),
        ...input.skills.custom.map((name) => ({ userId, name, kind: 'CUSTOM' as const })),
      ];
      if (rows.length > 0) {
        await tx.userSkill.createMany({ data: rows, skipDuplicates: true });
      }
    }

    if (input.preferences) {
      await tx.careerPreference.upsert({
        where: { userId },
        create: {
          userId,
          opportunityTypes: input.preferences.opportunityTypes,
          workModes: input.preferences.workModes,
          preferredLocations: input.preferences.preferredLocations,
          minimumStipendOrSalary: input.preferences.minimumStipendOrSalary || null,
          careerGoals: input.preferences.careerGoals || null,
        },
        update: {
          opportunityTypes: input.preferences.opportunityTypes,
          workModes: input.preferences.workModes,
          preferredLocations: input.preferences.preferredLocations,
          minimumStipendOrSalary: input.preferences.minimumStipendOrSalary || null,
          careerGoals: input.preferences.careerGoals || null,
        },
      });
    }

    const full = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      include: {
        profile: true,
        education: true,
        financialBackground: true,
        skills: true,
        careerPreference: true,
      },
    });

    const completionPercent = computeProfileCompletionPercent({
      personal: full.profile,
      education: full.education,
      financial: full.financialBackground,
      skills: full.skills,
      preferences: full.careerPreference,
    });

    const nextFullName = input.personal?.fullName?.trim() || full.fullName;
    const savedUser = await tx.user.update({
      where: { id: userId },
      data: {
        fullName: nextFullName,
        displayName: deriveDisplayName(nextFullName),
        initials: deriveInitials(nextFullName),
        profileCompletionPercent: completionPercent,
        lastActiveAt: new Date(),
        ...(typeof input.onboardingCompleted === 'boolean'
          ? { onboardingCompleted: input.onboardingCompleted }
          : {}),
      },
      include: {
        profile: true,
        education: true,
        financialBackground: true,
        skills: true,
        careerPreference: true,
      },
    });

    return savedUser;
  });

  res.setHeader('Cache-Control', 'no-store');
  res.json({
    user: mapUserToDto(updatedRecord),
    profile: mapFullProfileToDto(updatedRecord),
  });
});
