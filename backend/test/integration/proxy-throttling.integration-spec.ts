import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from './test-app';

describe('Proxy-aware throttling', () => {
  let app: INestApplication;
  let originalTrustProxyHops: string | undefined;

  beforeEach(async () => {
    originalTrustProxyHops = process.env.TRUST_PROXY_HOPS;
    process.env.TRUST_PROXY_HOPS = '1';
    app = await createTestApp();
  });

  afterEach(async () => {
    await app?.close();
    if (originalTrustProxyHops === undefined) {
      delete process.env.TRUST_PROXY_HOPS;
    } else {
      process.env.TRUST_PROXY_HOPS = originalTrustProxyHops;
    }
  });

  it('uses forwarded client IPs for separate rate-limit buckets', async () => {
    const getHealthFrom = (ip: string) =>
      request(app.getHttpServer())
        .get('/api/health')
        .set('X-Forwarded-For', ip);

    for (let attempt = 0; attempt < 30; attempt += 1) {
      const response = await getHealthFrom('203.0.113.10');
      expect(response.status).toBe(200);
    }

    const limitedResponse = await getHealthFrom('203.0.113.10');
    expect(limitedResponse.status).toBe(429);

    const otherClientResponse = await getHealthFrom('203.0.113.11');
    expect(otherClientResponse.status).toBe(200);
  });
});
