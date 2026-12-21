import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from './test-app';

describe('Post-game guesses', () => {
  let app: INestApplication;

  beforeEach(async () => {
    app = await createTestApp();
  });

  afterEach(async () => {
    await app.close();
  });

  async function startGame(): Promise<string> {
    const response = await request(app.getHttpServer()).post('/api/games');

    expect(response.status).toBe(201);
    return response.body.gameId;
  }

  async function guess(gameId: string, letter: string) {
    return request(app.getHttpServer())
      .post(`/api/games/${gameId}/guesses`)
      .send({ letter });
  }

  it('rejects guesses after winning and losing', async () => {
    const wonGameId = await startGame();

    for (const letter of ['K', 'I', 'S']) {
      const response = await guess(wonGameId, letter);
      expect(response.status).toBe(200);
    }

    const winResponse = await guess(wonGameId, 'A');

    expect(winResponse.status).toBe(200);
    expect(winResponse.body).toMatchObject({
      maskedWord: 'KISSA',
      status: 'WON',
    });
    expect(winResponse.body).not.toHaveProperty('word');

    const rejectedAfterWin = await guess(wonGameId, 'X');

    expect(rejectedAfterWin.status).toBe(409);
    expect(rejectedAfterWin.body).toMatchObject({ message: 'Game is over' });

    const lostGameId = await startGame();

    for (const letter of ['X', 'Y', 'Z', 'U', 'Q']) {
      const response = await guess(lostGameId, letter);
      expect(response.status).toBe(200);
    }

    const lossResponse = await guess(lostGameId, 'W');

    expect(lossResponse.status).toBe(200);
    expect(lossResponse.body).toMatchObject({
      maskedWord: 'KISSA',
      status: 'LOST',
    });
    expect(lossResponse.body).not.toHaveProperty('word');

    const rejectedAfterLoss = await guess(lostGameId, 'K');

    expect(rejectedAfterLoss.status).toBe(409);
    expect(rejectedAfterLoss.body).toMatchObject({ message: 'Game is over' });
  });
});
