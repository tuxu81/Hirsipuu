import { Inject, Injectable } from '@nestjs/common';
import { GAME_REPOSITORY, GameRepository } from './game-repository';
import { PublicGameState, toPublicGameState } from './public-game-state';

@Injectable()
export class MakeGuess {
  constructor(
    @Inject(GAME_REPOSITORY)
    private readonly gameRepository: GameRepository,
  ) {}

  async execute(
    gameId: string,
    letter: string,
  ): Promise<PublicGameState | undefined> {
    const game = await this.gameRepository.findById(gameId);

    if (!game) {
      return undefined;
    }

    game.guessLetter(letter);
    await this.gameRepository.save(game);

    return toPublicGameState(game);
  }
}
