import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { GamesController } from './api/games.controller';
import { HealthController } from './api/health.controller';
import { MakeGuess } from './application/make-guess';
import { StartGame } from './application/start-game';
import { GAME_REPOSITORY } from './application/game-repository';
import { WORD_PROVIDER } from './application/word-provider';
import { FinnishWordProvider } from './infrastructure/finnish-word-provider';
import { InMemoryGameRepository } from './infrastructure/in-memory-game-repository';
import { LoggingMiddleware } from './infrastructure/logging.middleware';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 30,
      },
    ]),
  ],
  controllers: [GamesController, HealthController],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    StartGame,
    MakeGuess,
    { provide: WORD_PROVIDER, useClass: FinnishWordProvider },
    { provide: GAME_REPOSITORY, useClass: InMemoryGameRepository },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggingMiddleware).forRoutes(GamesController);
  }
}
