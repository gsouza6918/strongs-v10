import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';

const FIREBASE_RTDB_BASE =
  process.env.FIREBASE_DATABASE_URL || 'https://strongs-v2-51d43-default-rtdb.firebaseio.com';

// --- SECURITY HELPERS ---

const escapeHtml = (input: unknown): string => {
  const str = String(input ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

const safeHttpUrl = (input: unknown, fallback = 'https://i.imgur.com/zAy9Smg.png'): string => {
  try {
    const raw = String(input ?? '').trim();
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
};

const safeCompare = (a: string, b: string): boolean => {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

// Sliding-window in-memory rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

const createRateLimiter = (maxRequests: number, windowMs: number) => {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const forwarded = req.headers['x-forwarded-for'];
    const ip =
      (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0]?.trim()) ||
      req.socket.remoteAddress ||
      'unknown';
    const key = `${req.path}:${ip}`;
    const now = Date.now();

    if (rateBuckets.size > 5000) {
      for (const [k, v] of rateBuckets.entries()) {
        if (v.resetAt <= now) rateBuckets.delete(k);
      }
    }

    const bucket = rateBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    bucket.count += 1;
    if (bucket.count > maxRequests) {
      res.setHeader('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
      return res.status(429).json({
        error: 'Muitas tentativas em pouco tempo. Aguarde alguns instantes e tente novamente.',
      });
    }
    return next();
  };
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '128kb' }));

  // Global Security Headers (iframe-safe & Google popup-safe)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    next();
  });

  // Health Check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  // Rate-limited server-side legacy credential verification (for seamless migration to Email/Google Auth)
  const legacyLimiter = createRateLimiter(10, 5 * 60 * 1000); // 10 attempts per 5 minutes
  app.post('/api/auth/verify-legacy', legacyLimiter, async (req, res) => {
    try {
      const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!username || !password || username.length > 60 || password.length > 128) {
        return res.status(400).json({ error: 'Informe usuário e senha válidos.' });
      }

      const dbRes = await fetch(`${FIREBASE_RTDB_BASE}/strongs_db/users.json`);
      if (!dbRes.ok) {
        return res.status(502).json({ error: 'Não foi possível validar credenciais no momento.' });
      }

      const rawUsers = await dbRes.json();
      const usersList: any[] = Array.isArray(rawUsers)
        ? rawUsers.filter(Boolean)
        : Object.values(rawUsers || {}).filter(Boolean);

      const matched = usersList.find(
        (u) =>
          typeof u.username === 'string' &&
          typeof u.password === 'string' &&
          u.username.trim().toLowerCase() === username.toLowerCase() &&
          safeCompare(u.password, password)
      );

      if (!matched) {
        return res.status(401).json({ error: 'Usuário ou senha legados incorretos.' });
      }

      // Return sanitized user object WITHOUT password
      const { password: _removed, ...safeUser } = matched;
      const alreadyLinked = Boolean(safeUser.firebaseUid && safeUser.emailVerified && safeUser.email);
      return res.json({ user: safeUser, alreadyLinked });
    } catch (err) {
      console.error('Legacy auth check failed:', err);
      return res.status(500).json({ error: 'Erro interno na validação.' });
    }
  });

  // Bot Open Graph Renderer (XSS-hardened)
  app.use(async (req, res, next) => {
    const userAgent = (req.headers['user-agent'] || '').toLowerCase();
    const botUserAgents = [
      'facebookexternalhit',
      'twitterbot',
      'whatsapp',
      'linkedinbot',
      'telegrambot',
      'discordbot',
    ];

    const isBot = botUserAgents.some((bot) => userAgent.includes(bot));
    const newsId = typeof req.query.id === 'string' ? req.query.id.trim() : '';

    if (isBot && newsId && /^[a-zA-Z0-9_-]{1,120}$/.test(newsId)) {
      try {
        const dbRes = await fetch(`${FIREBASE_RTDB_BASE}/strongs_db/news.json`);
        if (dbRes.ok) {
          const newsData = await dbRes.json();
          const newsItems: any[] = Array.isArray(newsData)
            ? newsData.filter(Boolean)
            : Object.values(newsData || {}).filter(Boolean);
          const post = newsItems.find((n) => n && (n.slug === newsId || n.id === newsId));

          if (post) {
            const safeTitle = escapeHtml(post.title || 'Strongs Brazil');
            const safeDesc = escapeHtml(post.subject || post.title || 'Strongs Brazil');
            const safeSlug = encodeURIComponent(String(post.slug || post.id));
            const safeImg = escapeHtml(safeHttpUrl(post.coverImage));

            const botHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>${safeTitle} | Strongs Brazil</title>
  <meta name="description" content="${safeDesc}" />
  <meta property="og:title" content="${safeTitle} | Strongs Brazil" />
  <meta property="og:description" content="${safeDesc}" />
  <meta property="og:url" content="https://strongsbrazil.com/noticia?id=${safeSlug}" />
  <meta property="og:image" content="${safeImg}" />
  <meta property="og:image:secure_url" content="${safeImg}" />
  <meta property="og:type" content="article" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safeTitle} | Strongs Brazil" />
  <meta name="twitter:description" content="${safeDesc}" />
  <meta name="twitter:image" content="${safeImg}" />
</head>
<body>
  <p>${safeTitle}</p>
</body>
</html>`;
            return res.status(200).type('html').send(botHtml);
          }
        }
      } catch (e) {
        console.error('Erro ao buscar notícia para bot OG:', e);
      }
    }
    next();
  });

  // Vite middleware for dev or static dist for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(
      express.static(distPath, {
        maxAge: '7d',
        etag: true,
      })
    );
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
