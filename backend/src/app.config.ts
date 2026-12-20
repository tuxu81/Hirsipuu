import { INestApplication, ValidationPipe } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import type { ExpressAdapter } from '@nestjs/platform-express/adapters/express-adapter';

export function configureApp(app: INestApplication): void {
  const configuredTrustProxyHops = process.env.TRUST_PROXY_HOPS;
  const trustProxy =
    configuredTrustProxyHops === undefined
      ? process.env.NODE_ENV === 'production'
        ? 1
        : false
      : Number(configuredTrustProxyHops);

  (app.getHttpAdapter() as ExpressAdapter).set('trust proxy', trustProxy);
  app.setGlobalPrefix('api');
  app.use(
    helmet({
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (error: Error | null, allow?: boolean) => void,
    ) => {
      const allowedOrigin = process.env.FRONTEND_ORIGIN ?? 'http://localhost:3000';
      callback(null, !origin || origin === allowedOrigin);
    },
    methods: ['POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
    credentials: false,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
}
