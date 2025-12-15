import { buildApp } from './app';
import { env } from './config/env';

export async function startServer() {
  const app = buildApp();

  await app.listen({
    port: env.port,
    host: '0.0.0.0',
  });

  app.log.info(`Server running on port ${env.port}`);
}
