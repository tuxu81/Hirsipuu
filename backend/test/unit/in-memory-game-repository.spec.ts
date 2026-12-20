import { HangmanGame } from '../../src/domain/hangman-game';
import { Word } from '../../src/domain/word';
import { InMemoryGameRepository } from '../../src/infrastructure/in-memory-game-repository';

describe('InMemoryGameRepository', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns a saved game', () => {
    const repository = new InMemoryGameRepository();
    const game = HangmanGame.create('game-1', Word.from('KISSA'));

    repository.save(game);

    expect(repository.findById('game-1')).toBe(game);
  });

  it('expires games after the TTL', () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const repository = new InMemoryGameRepository();
    repository.save(HangmanGame.create('game-1', Word.from('KISSA')));

    jest.setSystemTime(new Date('2026-01-02T00:00:00Z'));

    expect(repository.findById('game-1')).toBeUndefined();
  });

  it('evicts the oldest game when the cap is reached', () => {
    const repository = new InMemoryGameRepository();

    for (let index = 0; index < 1001; index += 1) {
      repository.save(HangmanGame.create(`game-${index}`, Word.from('KISSA')));
    }

    expect(repository.findById('game-0')).toBeUndefined();
    expect(repository.findById('game-1000')).toBeDefined();
  });
});
