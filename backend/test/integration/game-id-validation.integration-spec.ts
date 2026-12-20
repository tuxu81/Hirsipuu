import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from './test-app';

describe('Game ID validation', () => {
  let app: INestApplication;

  beforeEach(async () => {
    app = await createTestApp();
  });

  afterEach(async () => {
    await app.close();
  });

  it('rejects malformed game IDs and returns 404 for unknown UUIDs', async () => {
    const malformedResponse = await request(app.getHttpServer())
      .post('/api/games/not-a-uuid/guesses')
      .send({ letter: 'K' });

    expect(malformedResponse.status).toBe(400);

    const unknownResponse = await request(app.getHttpServer())
      .post('/api/games/00000000-0000-0000-0000-000000000000/guesses')
      .send({ letter: 'K' });

    expect(unknownResponse.status).toBe(404);
  });
});
