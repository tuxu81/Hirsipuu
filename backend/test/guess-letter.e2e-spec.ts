import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Guess a letter', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('reveals a guessed letter and keeps the other letters hidden', async () => {
    const startResponse = await request(app.getHttpServer())
      .post('/api/games')
      .expect(201);

    expect(startResponse.body.maskedWord).toBe('_____');

    const response = await request(app.getHttpServer())
      .post(`/api/games/${startResponse.body.gameId}/guesses`)
      .send({ letter: 'K' });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      gameId: startResponse.body.gameId,
      maskedWord: 'K____',
      status: 'IN_PROGRESS',
    });
    expect(response.body).not.toHaveProperty('word');
  });
});
