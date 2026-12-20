import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from './test-app';

describe('CORS', () => {
  let app: INestApplication;

  beforeEach(async () => {
    app = await createTestApp();
  });

  afterEach(async () => {
    await app.close();
  });

  it('allows only the configured frontend origin', async () => {
    const allowedResponse = await request(app.getHttpServer())
      .options('/api/games')
      .set('Origin', 'http://localhost:3000')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type');

    expect(allowedResponse.status).toBe(204);
    expect(allowedResponse.headers['access-control-allow-origin']).toBe(
      'http://localhost:3000',
    );

    const disallowedResponse = await request(app.getHttpServer())
      .options('/api/games')
      .set('Origin', 'https://example.com')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type');

    expect(
      disallowedResponse.headers['access-control-allow-origin'],
    ).toBeUndefined();
  });
});
