import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.config';

describe('Guess a letter', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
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

  it('rejects invalid or missing letters with 400', async () => {
    const startResponse = await request(app.getHttpServer())
      .post('/api/games')
      .expect(201);

    const invalidResponse = await request(app.getHttpServer())
      .post(`/api/games/${startResponse.body.gameId}/guesses`)
      .send({ letter: 'KK' });

    expect(invalidResponse.status).toBe(400);

    const numericResponse = await request(app.getHttpServer())
      .post(`/api/games/${startResponse.body.gameId}/guesses`)
      .send({ letter: 1 });

    expect(numericResponse.status).toBe(400);

    const missingResponse = await request(app.getHttpServer())
      .post(`/api/games/${startResponse.body.gameId}/guesses`)
      .send({});

    expect(missingResponse.status).toBe(400);
  });
});
