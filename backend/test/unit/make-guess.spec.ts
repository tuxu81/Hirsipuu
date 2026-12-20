import { GameRepository } from '../../src/application/game-repository';
import { MakeGuess } from '../../src/application/make-guess';
import { GameStatus } from '../../src/domain/game-status';
import { HangmanGame } from '../../src/domain/hangman-game';
import { Word } from '../../src/domain/word';

class FakeGameRepository implements GameRepository {
  readonly savedGames: HangmanGame[] = [];

  constructor(private readonly game: HangmanGame) {}

  findById(id: string): HangmanGame | undefined {
    return this.game.id === id ? this.game : undefined;
  }

  save(game: HangmanGame): void {
    this.savedGames.push(game);
  }
}

describe('MakeGuess', () => {
  it('loads the game, applies the guess, and saves the result', async () => {
    const game = HangmanGame.create('game-1', Word.from('KISSA'));
    const repository = new FakeGameRepository(game);
    const makeGuess = new MakeGuess(repository);

    const result = await makeGuess.execute('game-1', 'K');

    expect(result).toEqual({
      gameId: 'game-1',
      maskedWord: 'K____',
      status: GameStatus.InProgress,
      remainingGuesses: 6,
    });
    expect(result).not.toHaveProperty('word');
    expect(repository.savedGames).toEqual([game]);
  });
});
