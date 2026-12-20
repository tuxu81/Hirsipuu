import { randomUUID } from 'crypto';
import { Inject, Injectable } from '@nestjs/common';
import { HangmanGame } from '../domain/hangman-game';
import { GAME_REPOSITORY, GameRepository } from './game-repository';
import { PublicGameState, toPublicGameState } from './public-game-state';
import { WORD_PROVIDER, WordProvider } from './word-provider';

@Injectable()
export class StartGame {
  constructor(
    @Inject(WORD_PROVIDER)
    private readonly wordProvider: WordProvider,
    @Inject(GAME_REPOSITORY)
    private readonly gameRepository: GameRepository,
  ) {}

  async execute(): Promise<PublicGameState> {
    const word = await this.wordProvider.provideWord();
    const game = HangmanGame.create(randomUUID(), word);
    await this.gameRepository.save(game);

    return toPublicGameState(game);
  }
}
