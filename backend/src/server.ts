import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`FindMyBenefit API listening on http://localhost:${env.PORT}`);
  if (!env.hasDatabaseUrl) {
    console.warn(
      '[Warning] DATABASE_URL is not configured in backend/.env. Database-backed routes will return 503 until Neon PostgreSQL credentials are set.'
    );
  }
});

async function shutdown(signal: string) {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
