import './server/config/loadEnv.ts';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getAppBaseUrl,
  getPayPalConfig,
  isAiConfigured,
  isSupabaseConfigured,
} from './server/config/env.ts';
import { adminRouter } from './server/routes/admin.ts';
import { aiRouter } from './server/routes/ai.ts';
import { assetsRouter } from './server/routes/assets.ts';
import { authRouter } from './server/routes/auth.ts';
import { downloadsRouter } from './server/routes/downloads.ts';
import {
  handlePayPalCancelRedirect,
  handlePayPalSuccessRedirect,
  paymentsRouter,
} from './server/routes/payments.ts';
import { postsRouter } from './server/routes/posts.ts';
import { searchRouter } from './server/routes/search.ts';
import { ttsRouter } from './server/routes/tts.ts';
import { repository } from './server/db/repository.ts';
import { supportsAssetsTable } from './server/services/assets.ts';
import { requestLoggerMiddleware } from './server/services/logger.ts';
import type { SystemStatus } from './src/types/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function buildAllowedCorsOrigins(): Set<string> {
  const origins = new Set<string>([
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'tauri://localhost',
    'http://tauri.localhost',
    'https://tauri.localhost',
  ]);

  const appUrl = getAppBaseUrl();
  try {
    origins.add(new URL(appUrl).origin);
  } catch {
    // Ignore malformed APP_URL
  }

  const extra = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  for (const origin of extra) {
    origins.add(origin);
  }
  return origins;
}

async function startServer() {
  const app = express();
  const envPort = Number(process.env.PORT);
  const PORT = Number.isInteger(envPort) && envPort > 0 && envPort < 65536 ? envPort : 3000;
  const allowedOrigins = buildAllowedCorsOrigins();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '6mb' }));
  app.use(requestLoggerMiddleware);

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    const origin = req.headers.origin;
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Max-Age', '86400');
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Lightweight health probe for Docker / Render / Railway / uptime monitors
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      uptimeSec: Math.round(process.uptime()),
      databaseMode: isSupabaseConfigured() ? 'supabase' : 'local-preview',
      timestamp: new Date().toISOString(),
    });
  });

  // Read-only integration capability status (never exposes secrets or admin account presence)
  // Minimal public liveness probe (exposes zero internal infrastructure details)
  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true });
  });

  // Minimal runtime status (strips internal provider names and handles from public responses)
  app.get('/api/system/status', async (_req, res) => {
    try {
      const pp = getPayPalConfig();
      const usingEdgeAi = isAiConfigured();
      const status: SystemStatus = {
        databaseMode: isSupabaseConfigured() ? 'supabase' : 'local-preview',
        paypalMode: pp.configured ? pp.mode : 'preview',
        paypalMeHandle: '',
        aiConfigured: usingEdgeAi,
        aiProvider: usingEdgeAi ? 'configured' : 'unconfigured',
        productModelReady: await repository.productModelReady(),
        assetsModelReady: await supportsAssetsTable(),
      };
      res.json(status);
    } catch {
      res.status(500).json({ error: 'Unable to check system status.' });
    }
  });

  // Domain API Routes
  app.use('/api/auth', authRouter);
  app.use('/api', postsRouter);
  app.use('/api', assetsRouter);
  app.use('/api/payments', paymentsRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api/search', searchRouter);
  app.use('/api/tts', ttsRouter);
  app.use('/api/downloads', downloadsRouter);

  // PayPal QR / Browser return pages (auto-captures approved QR orders on phone)
  app.get('/payment/success', handlePayPalSuccessRedirect);
  app.get('/payment/cancel', handlePayPalCancelRedirect);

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
    // Works both from source (tsx server.ts) and from the bundled root server.js.
    const distCandidates = [path.resolve(__dirname, 'dist'), path.resolve(__dirname, '..', 'dist')];
    const distDir =
      distCandidates.find((dir) => fs.existsSync(path.join(dir, 'index.html'))) ?? distCandidates[0];
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Companion web server listening on http://localhost:${PORT}`);
    console.log(
      isSupabaseConfigured()
        ? 'Supabase: connected via server env'
        : 'Supabase: NOT configured — running in local-preview mode'
    );
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
