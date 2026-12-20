import { GameStatus } from './game-status';
import { Word } from './word';

export class HangmanGame {
  private readonly guessedLetters = new Set<string>();

  private constructor(
    readonly id: string,
    private readonly word: Word,
    readonly status: GameStatus,
  ) {}

  static create(id: string, word: Word): HangmanGame {
    return new HangmanGame(id, word, GameStatus.InProgress);
  }

  guessLetter(letter: string): void {
    const normalized = letter.trim().toUpperCase();

    if (!/^[A-ZÅÄÖ]$/.test(normalized)) {
      throw new Error('Guess must be a single letter');
    }

    this.guessedLetters.add(normalized);
  }

  get maskedWord(): string {
    return this.word.mask(this.guessedLetters);
  }
}
