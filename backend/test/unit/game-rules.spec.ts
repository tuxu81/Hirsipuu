import { GameStatus } from '../../src/domain/game-status';
import { HangmanGame } from '../../src/domain/hangman-game';
import { Word } from '../../src/domain/word';

describe('Hangman game rules from game-over.feature', () => {
  it('starts with six remaining guesses', () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    expect(game.remainingGuesses).toBe(6);
  });

  it('reduces remaining guesses after an incorrect guess', () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    game.guessLetter('X');

    expect(game.remainingGuesses).toBe(5);
    expect(game.status).toBe(GameStatus.InProgress);
  });

  it('does not reduce remaining guesses when a letter is repeated', () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    game.guessLetter('X');
    game.guessLetter('X');

    expect(game.remainingGuesses).toBe(5);
  });

  it('loses after the sixth incorrect guess', () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    for (const letter of ['X', 'Y', 'Z', 'U', 'Q']) {
      game.guessLetter(letter);
    }

    expect(game.remainingGuesses).toBe(1);
    expect(game.status).toBe(GameStatus.InProgress);

    game.guessLetter('W');

    expect(game.remainingGuesses).toBe(0);
    expect(game.status).toBe(GameStatus.Lost);
  });

  it('wins when the last hidden letter is revealed', () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    for (const letter of ['K', 'I', 'S']) {
      game.guessLetter(letter);
    }

    expect(game.status).toBe(GameStatus.InProgress);

    game.guessLetter('A');

    expect(game.maskedWord).toBe('KISSA');
    expect(game.status).toBe(GameStatus.Won);
  });

  it('rejects another letter after winning without changing the game', () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    for (const letter of ['K', 'I', 'S', 'A']) {
      game.guessLetter(letter);
    }
    expect(() => game.guessLetter('X')).toThrow('Game is over');

    expect(game.status).toBe(GameStatus.Won);
    expect(game.maskedWord).toBe('KISSA');
    expect(game.remainingGuesses).toBe(6);
  });

  it('rejects another letter after losing without changing the game', () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    for (const letter of ['X', 'Y', 'Z', 'U', 'Q', 'W']) {
      game.guessLetter(letter);
    }
    expect(() => game.guessLetter('K')).toThrow('Game is over');

    expect(game.status).toBe(GameStatus.Lost);
    expect(game.maskedWord).toBe('_____');
    expect(game.remainingGuesses).toBe(0);
  });
});
