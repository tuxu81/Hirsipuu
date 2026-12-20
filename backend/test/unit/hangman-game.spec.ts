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
});
