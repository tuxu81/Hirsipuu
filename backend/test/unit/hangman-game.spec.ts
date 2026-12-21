import { GameStatus } from '../../src/domain/game-status';
import { HangmanGame } from '../../src/domain/hangman-game';
import { Word } from '../../src/domain/word';

describe('HangmanGame', () => {
  it('starts with a hidden word and in-progress status', () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    expect(game.id).toBe('game-1');
    expect(game.status).toBe(GameStatus.InProgress);
    expect(game.maskedWord).toBe('_____');
  });

  it('reveals a guessed letter and keeps the other letters hidden', () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    game.guessLetter('k');

    expect(game.maskedWord).toBe('K____');
  });

  it('reveals all occurrences of a guessed letter', () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    game.guessLetter('S');

    expect(game.maskedWord).toBe('__SS_');
  });

  it('does not change the hidden word for a letter not in the word', () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    game.guessLetter('K');
    game.guessLetter('X');

    expect(game.maskedWord).toBe('K____');
  });

  it('rejects guesses that are not a single letter', () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    expect(() => game.guessLetter('KK')).toThrow('Guess must be a single letter');
  });

  it('keeps the word hidden while the game is in progress', () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    game.guessLetter('K');
    game.guessLetter('X');

    expect(game.visibleWord).toBe('K____');
  });

  it('reveals the whole word when the player wins', () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    for (const letter of ['K', 'I', 'S', 'A']) {
      game.guessLetter(letter);
    }

    expect(game.status).toBe(GameStatus.Won);
    expect(game.visibleWord).toBe('KISSA');
  });

  it('reveals the whole word when the player loses', () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    for (const letter of ['X', 'Y', 'Z', 'U', 'Q', 'W']) {
      game.guessLetter(letter);
    }

    expect(game.status).toBe(GameStatus.Lost);
    expect(game.maskedWord).toBe('_____');
    expect(game.visibleWord).toBe('KISSA');
  });
});
