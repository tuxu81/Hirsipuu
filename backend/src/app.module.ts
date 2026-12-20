import { Module } from '@nestjs/common';
import { GamesController } from './api/games.controller';
import { MakeGuess } from './application/make-guess';
import { StartGame } from './application/start-game';
import { GAME_REPOSITORY } from './application/game-repository';
import { WORD_PROVIDER } from './application/word-provider';
import { FinnishWordProvider } from './infrastructure/finnish-word-provider';
import { InMemoryGameRepository } from './infrastructure/in-memory-game-repository';

@Module({
  controllers: [GamesController],
  providers: [
    StartGame,
    MakeGuess,
    { provide: WORD_PROVIDER, useClass: FinnishWordProvider },
    { provide: GAME_REPOSITORY, useClass: InMemoryGameRepository },
  ],
})
export class AppModule {}
