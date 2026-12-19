import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { serverConfig } from './server/config/env.ts';
import { getDatabase } from './server/db/sqlite.ts';
import { corsMiddleware, securityHeadersMiddleware } from './server/middleware/security.ts';
import { buildHealthPayload, createApiRouter } from './server/routes/api.ts';

async function startServer(): Promise<void> {
  getDatabase();

  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(securityHeadersMiddleware);
  app.use(corsMiddleware);
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (_req, res) => {
    res.json(buildHealthPayload());
  });

  app.use('/api', createApiRouter());

  if (serverConfig.nodeEnv !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(serverConfig.port, '0.0.0.0', () => {
    console.log(`RUKO server listening on http://0.0.0.0:${serverConfig.port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start RUKO server:', err);
  process.exit(1);
});
