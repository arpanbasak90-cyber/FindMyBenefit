import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import { createApp } from '../app.js';
import { prisma } from '../config/prisma.js';
import { signAuthToken, verifyAuthToken } from '../utils/jwt.js';
import { computeProfileCompletionPercent } from '../utils/profileCompletion.js';
import { registerSchema } from '../validators/authValidators.js';

function startTestServer() {
  const app = createApp();
  return new Promise<{ server: http.Server; baseUrl: string }>((resolve) => {
    const server = app.listen(0, () => {
      const addr = server.address();
      if (!addr || typeof addr === 'string') {
        throw new Error('Failed to bind ephemeral port');
      }
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

test('registerSchema rejects extra role escalation fields and weak passwords', () => {
  const withRole = registerSchema.safeParse({
    fullName: 'Test Student',
    email: 'test@student.in',
    password: 'Password123',
    role: 'ADMIN',
  });
  assert.equal(withRole.success, false, 'Public registration must reject role property');

  const weakPw = registerSchema.safeParse({
    fullName: 'Test Student',
    email: 'test@student.in',
    password: 'password',
  });
  assert.equal(weakPw.success, false, 'Password without digit should fail');

  const valid = registerSchema.safeParse({
    fullName: 'Test Student',
    email: 'TEST@Student.in',
    password: 'Password123',
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.email, 'test@student.in');
  }
});

test('JWT signing and verification preserve sub and role', () => {
  const token = signAuthToken({ sub: 'user-123', role: 'USER' }, false);
  const decoded = verifyAuthToken(token);
  assert.equal(decoded.sub, 'user-123');
  assert.equal(decoded.role, 'USER');
  assert.equal(decoded.rememberMe, false);
});

test('bcrypt hashes and verifies password securely without storing plaintext', async () => {
  const hash = await bcrypt.hash('DemoPass123', 10);
  assert.notEqual(hash, 'DemoPass123');
  assert.equal(await bcrypt.compare('DemoPass123', hash), true);
  assert.equal(await bcrypt.compare('WrongPass123', hash), false);
});

test('computeProfileCompletionPercent calculates deterministic sections accurately', () => {
  assert.equal(computeProfileCompletionPercent({}), 0);
  assert.equal(
    computeProfileCompletionPercent({
      personal: {
        fullName: 'Student One',
        dateOfBirth: '2004-01-01',
        state: 'Maharashtra',
        city: 'Pune',
      },
      education: {
        educationLevel: "Undergraduate (Bachelor's)",
        institution: 'College',
        course: 'B.Tech',
        branch: 'CSE',
        scoreValue: '8.5',
      },
      financial: { annualFamilyIncomeRange: '', socialCategory: '', financialAidInterests: [] },
      skills: [{ name: 'Python' }],
      preferences: {
        opportunityTypes: ['Scholarships'],
        workModes: ['Remote'],
        preferredLocations: 'Pune',
      },
    }),
    80
  );
});

test('Express HTTP security: health check works and protected/admin endpoints reject unauthenticated or non-admin requests', async () => {
  const { server, baseUrl } = await startTestServer();
  const originalFindUnique = prisma.user.findUnique;

  try {
    // 1. Health endpoint
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as { status: string; service: string };
    assert.equal(healthJson.status, 'ok');
    assert.equal(healthJson.service, 'findmybenefit-api');

    // 2. Unauthenticated requests rejected with 401
    for (const path of ['/api/auth/me', '/api/profile', '/api/saved', '/api/applications', '/api/admin/overview']) {
      const res = await fetch(`${baseUrl}${path}`);
      assert.equal(res.status, 401, `${path} must return 401 without session cookie`);
    }

    // 3. Authenticated USER rejected from ADMIN route with 403
    (prisma.user as unknown as { findUnique: unknown }).findUnique = async () => ({
      id: 'usr-test-1',
      email: 'student@demo.in',
      role: 'USER',
      fullName: 'Student One',
      displayName: 'Student',
      initials: 'SO',
      isDemo: false,
      onboardingCompleted: true,
      profileCompletionPercent: 80,
      accountStatus: 'ACTIVE',
      createdAt: new Date(),
      lastActiveAt: new Date(),
    });

    const userToken = signAuthToken({ sub: 'usr-test-1', role: 'USER' }, true);
    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: `fmb_session=${userToken}` },
    });
    assert.equal(meRes.status, 200);
    const meJson = (await meRes.json()) as { user: { role: string } };
    assert.equal(meJson.user.role, 'user');

    const adminForbiddenRes = await fetch(`${baseUrl}/api/admin/overview`, {
      headers: { Cookie: `fmb_session=${userToken}` },
    });
    assert.equal(adminForbiddenRes.status, 403, 'USER role must receive 403 Forbidden on /api/admin/overview');

    // 4. Zod validation catches malformed registration before DB write
    const badRegRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'A',
        email: 'not-an-email',
        password: '123',
        role: 'ADMIN',
      }),
    });
    assert.equal(badRegRes.status, 400);

    // 5. ADMIN token gains access to /api/admin/users and never leaks passwordHash or financial data
    (prisma.user as unknown as { findUnique: unknown }).findUnique = async () => ({
      id: 'adm-test-1',
      email: 'admin@findmybenefit.local',
      role: 'ADMIN',
      fullName: 'Admin User',
      displayName: 'Admin',
      initials: 'AU',
      isDemo: true,
      onboardingCompleted: true,
      profileCompletionPercent: 100,
      accountStatus: 'ACTIVE',
      createdAt: new Date(),
      lastActiveAt: new Date(),
    });
    const originalTransaction = prisma.$transaction;
    (prisma as unknown as { $transaction: unknown }).$transaction = async () => [
      1,
      [
        {
          id: 'usr-test-1',
          fullName: 'Student One',
          displayName: 'Student',
          initials: 'SO',
          email: 'student@demo.in',
          role: 'USER',
          isDemo: true,
          onboardingCompleted: true,
          profileCompletionPercent: 80,
          accountStatus: 'ACTIVE',
          createdAt: new Date(),
          lastActiveAt: new Date(),
        },
      ],
    ];

    const adminToken = signAuthToken({ sub: 'adm-test-1', role: 'ADMIN' }, true);
    const adminUsersRes = await fetch(`${baseUrl}/api/admin/users`, {
      headers: { Cookie: `fmb_session=${adminToken}` },
    });
    assert.equal(adminUsersRes.status, 200);
    const adminUsersJson = (await adminUsersRes.json()) as {
      items: Array<Record<string, unknown>>;
    };
    assert.equal(adminUsersJson.items.length, 1);
    assert.equal('passwordHash' in adminUsersJson.items[0], false);
    assert.equal('financialBackground' in adminUsersJson.items[0], false);

    // 6. Zod rejects malformed admin opportunity creation with 400
    const badAdminOppRes = await fetch(`${baseUrl}/api/admin/opportunities`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `fmb_session=${adminToken}`,
      },
      body: JSON.stringify({
        title: 'X',
        organization: '',
        officialUrl: 'not-a-url',
      }),
    });
    assert.equal(badAdminOppRes.status, 400);

    (prisma as unknown as { $transaction: unknown }).$transaction = originalTransaction;
  } finally {
    (prisma.user as unknown as { findUnique: unknown }).findUnique = originalFindUnique;
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
