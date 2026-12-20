import { GameRepository } from '../../src/application/game-repository';
import { StartGame } from '../../src/application/start-game';
import { WordProvider } from '../../src/application/word-provider';
import { GameStatus } from '../../src/domain/game-status';
import { HangmanGame } from '../../src/domain/hangman-game';
import { Word } from '../../src/domain/word';

class FakeWordProvider implements WordProvider {
  provideWord(): Word {
    return Word.from('KISSA');
  }
}

class FakeGameRepository implements GameRepository {
  readonly savedGames: HangmanGame[] = [];

  save(game: HangmanGame): void {
    this.savedGames.push(game);
  }

  findById(id: string): HangmanGame | undefined {
    return this.savedGames.find((game) => game.id === id);
  }
}

describe('StartGame', () => {
  it('creates and saves a game without exposing the word', async () => {
    const repository = new FakeGameRepository();
    const startGame = new StartGame(new FakeWordProvider(), repository);

    const result = await startGame.execute();

    expect(result).toEqual({
      gameId: expect.any(String),
      maskedWord: '_____',
      status: GameStatus.InProgress,
      remainingGuesses: 6,
    });
    expect(result).not.toHaveProperty('word');
    expect(repository.savedGames).toHaveLength(1);
    expect(repository.savedGames[0].id).toBe(result.gameId);
    expect(repository.savedGames[0].maskedWord).toBe('_____');
  });
});
