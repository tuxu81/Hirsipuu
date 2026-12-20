import { GameStatus } from './game-status';
import { Word } from './word';

export class HangmanGame {
  private constructor(
    readonly id: string,
    private readonly word: Word,
    readonly status: GameStatus,
  ) {}

  static create(id: string, word: Word): HangmanGame {
    return new HangmanGame(id, word, GameStatus.InProgress);
  }

  get maskedWord(): string {
    return this.word.mask();
  }
}
