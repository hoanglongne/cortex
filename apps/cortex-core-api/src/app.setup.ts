import type { NestExpressApplication } from '@nestjs/platform-express';
import { JSON_BODY_LIMIT } from './modules/sync/sync.service';

/** Body parsing, timing stamp and CORS: shared by main.ts and the end-to-end harness. */
export function configureApp(app: NestExpressApplication): void {
  // Sync backups exceed express's 100kb default (see MAX_BACKUP_BYTES). Bodies sent with
  // Content-Encoding: gzip are inflated by body-parser; the limit counts the inflated size.
  app.useBodyParser('json', { limit: JSON_BODY_LIMIT });
  // Stamp the arrival time so Studio's TimingInterceptor can report guard time.
  app.use((req: { startedAtMs?: number }, _res: unknown, next: () => void) => {
    req.startedAtMs = Date.now();
    next();
  });
  app.enableCors({
    exposedHeaders: ['X-Studio-Ms', 'X-Studio-Guard-Ms'],
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      const allowedOrigins = [
        'http://localhost:3000',
        'http://localhost:3002',
        'http://localhost:3005',
        'http://localhost:3012', // Lexica Studio
        /\.vercel\.app$/,
        // Lexica capture extension (POST /capture with a capture token)
        /^chrome-extension:\/\/[a-p]{32}$/,
        // The packaged Lexica app (Capacitor: iOS, Android)
        'capacitor://localhost',
        'https://localhost',
        /^moz-extension:\/\//,
        /^safari-web-extension:\/\//,
        // Extra origins (e.g. a custom Studio domain), comma-separated
        ...(process.env.CORS_ORIGINS ?? '')
          .split(',')
          .map((o) => o.trim())
          .filter(Boolean),
      ];

      if (!origin) {
        callback(null, true);
        return;
      }

      const isAllowed = allowedOrigins.some((pattern) => {
        if (typeof pattern === 'string') {
          return pattern === origin;
        }
        return pattern.test(origin);
      });

      if (isAllowed) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  });
}
