import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Start a Hangman game', () => {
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

  it('displays a new game with a hidden word and one blank per letter', async () => {
    const response = await request(app.getHttpServer()).post('/api/games');

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      gameId: expect.any(String),
      maskedWord: expect.stringMatching(/^_+$/),
    });
    expect(response.body).not.toHaveProperty('word');
  });
});
