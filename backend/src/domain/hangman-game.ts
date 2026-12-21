import { GameStatus } from './game-status';
import { Word } from './word';

export class GameOverError extends Error {
  constructor() {
    super('Game is over');
    this.name = 'GameOverError';
  }
}

export class HangmanGame {
  private static readonly maxIncorrectGuesses = 6;

  private readonly guessedLetters = new Set<string>();
  private incorrectGuesses = 0;
  private currentStatus: GameStatus;

  private constructor(
    readonly id: string,
    private readonly word: Word,
    status: GameStatus,
  ) {
    this.currentStatus = status;
  }

  static create(id: string, word: Word): HangmanGame {
    return new HangmanGame(id, word, GameStatus.InProgress);
  }

  guessLetter(letter: string): void {
    const normalized = letter.trim().toUpperCase();

    if (!/^[A-ZÅÄÖ]$/.test(normalized)) {
      throw new Error('Guess must be a single letter');
    }

    if (this.currentStatus !== GameStatus.InProgress) {
      throw new GameOverError();
    }

    if (this.guessedLetters.has(normalized)) {
      return;
    }

    this.guessedLetters.add(normalized);

    if (this.word.contains(normalized)) {
      if (!this.maskedWord.includes('_')) {
        this.currentStatus = GameStatus.Won;
      }
      return;
    }

    this.incorrectGuesses += 1;

    if (this.incorrectGuesses >= HangmanGame.maxIncorrectGuesses) {
      this.currentStatus = GameStatus.Lost;
    }
  }

  get status(): GameStatus {
    return this.currentStatus;
  }

  get remainingGuesses(): number {
    return Math.max(
      0,
      HangmanGame.maxIncorrectGuesses - this.incorrectGuesses,
    );
  }

  get maskedWord(): string {
    return this.word.mask(this.guessedLetters);
  }

  get visibleWord(): string {
    return this.currentStatus === GameStatus.InProgress
      ? this.maskedWord
      : this.word.reveal();
  }
}
