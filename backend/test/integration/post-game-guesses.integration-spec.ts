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

    for (const letter of ['K', 'I', 'S', 'A']) {
      const response = await guess(wonGameId, letter);
      expect(response.status).toBe(200);
    }

    const rejectedAfterWin = await guess(wonGameId, 'X');

    expect(rejectedAfterWin.status).toBe(409);
    expect(rejectedAfterWin.body).toMatchObject({ message: 'Game is over' });

    const lostGameId = await startGame();

    for (const letter of ['X', 'Y', 'Z', 'U', 'Q', 'W']) {
      const response = await guess(lostGameId, letter);
      expect(response.status).toBe(200);
    }

    const rejectedAfterLoss = await guess(lostGameId, 'K');

    expect(rejectedAfterLoss.status).toBe(409);
    expect(rejectedAfterLoss.body).toMatchObject({ message: 'Game is over' });
  });
});
