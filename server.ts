import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getCompanionAiEdgeFunctionName,
  getPayPalConfig,
  isGeminiConfigured,
  isSupabaseConfigured,
  useSupabaseEdgeFunctions,
} from './server/config/env.ts';
import { adminRouter } from './server/routes/admin.ts';
import { aiRouter } from './server/routes/ai.ts';
import { authRouter } from './server/routes/auth.ts';
import { paymentsRouter } from './server/routes/payments.ts';
import { postsRouter } from './server/routes/posts.ts';
import { searchRouter } from './server/routes/search.ts';
import type { SystemStatus } from './src/types/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));

  // Read-only integration capability status (never exposes secrets or admin account presence)
  app.get('/api/system/status', async (_req, res) => {
    try {
      const pp = getPayPalConfig();
      const usingEdgeAi = isSupabaseConfigured() && useSupabaseEdgeFunctions();
      const status: SystemStatus = {
        databaseMode: isSupabaseConfigured() ? 'supabase' : 'local-preview',
        paypalMode: pp.configured ? pp.mode : 'preview',
        paypalMeHandle: pp.meHandle,
        aiConfigured: usingEdgeAi || isGeminiConfigured(),
        aiProvider: usingEdgeAi
          ? `supabase-edge:${getCompanionAiEdgeFunctionName()}`
          : isGeminiConfigured()
          ? 'gemini-server'
          : 'unconfigured',
      };
      res.json(status);
    } catch {
      res.status(500).json({ error: 'Unable to check system status.' });
    }
  });

  // Domain API Routes
  app.use('/api/auth', authRouter);
  app.use('/api', postsRouter);
  app.use('/api/payments', paymentsRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api/search', searchRouter);

  // Unknown API routes return clean JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Companion server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
