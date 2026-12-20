import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from './test-app';

describe('Game flow', () => {
  let app: INestApplication;

  beforeEach(async () => {
    app = await createTestApp();
  });

  afterEach(async () => {
    await app.close();
  });

  it('supports starting a game and guessing letters with validation and security headers', async () => {
    const healthResponse = await request(app.getHttpServer()).get('/api/health');

    expect(healthResponse.status).toBe(200);
    expect(healthResponse.body).toEqual({ status: 'ok' });

    const startResponse = await request(app.getHttpServer()).post('/api/games');

    expect(startResponse.status).toBe(201);
    expect(startResponse.body).toMatchObject({
      gameId: expect.any(String),
      maskedWord: '_____',
      remainingGuesses: 6,
    });
    expect(startResponse.body).not.toHaveProperty('word');
    expect(startResponse.headers['x-content-type-options']).toBe('nosniff');
    expect(startResponse.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(startResponse.headers['cache-control']).toBe('no-store');
    expect(startResponse.headers['cross-origin-embedder-policy']).toBe(
      'require-corp',
    );
    expect(startResponse.headers['cross-origin-resource-policy']).toBe(
      'same-origin',
    );

    const gameId = startResponse.body.gameId;
    const guessResponse = await request(app.getHttpServer())
      .post(`/api/games/${gameId}/guesses`)
      .send({ letter: 'K' });

    expect(guessResponse.status).toBe(200);
    expect(guessResponse.body).toMatchObject({
      gameId,
      maskedWord: 'K____',
      status: 'IN_PROGRESS',
      remainingGuesses: 6,
    });
    expect(guessResponse.body).not.toHaveProperty('word');

    const incorrectGuessResponse = await request(app.getHttpServer())
      .post(`/api/games/${gameId}/guesses`)
      .send({ letter: 'X' });

    expect(incorrectGuessResponse.status).toBe(200);
    expect(incorrectGuessResponse.body).toMatchObject({
      gameId,
      maskedWord: 'K____',
      status: 'IN_PROGRESS',
      remainingGuesses: 5,
    });
    expect(incorrectGuessResponse.body).not.toHaveProperty('word');

    for (const body of [
      { letter: 'KK' },
      { letter: 1 },
      {},
      { letter: 'K', extra: 'unexpected' },
    ]) {
      const response = await request(app.getHttpServer())
        .post(`/api/games/${gameId}/guesses`)
        .send(body);

      expect(response.status).toBe(400);
    }
  });
});
