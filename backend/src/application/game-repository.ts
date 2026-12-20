import { HangmanGame } from '../domain/hangman-game';

export const GAME_REPOSITORY = Symbol('GAME_REPOSITORY');

export interface GameRepository {
  save(game: HangmanGame): Promise<void> | void;
  findById(
    id: string,
  ): HangmanGame | undefined | Promise<HangmanGame | undefined>;
}
