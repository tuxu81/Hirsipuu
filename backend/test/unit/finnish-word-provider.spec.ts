import { randomInt } from 'node:crypto';
import { Word } from '../../src/domain/word';
import {
  FINNISH_WORDS,
  FinnishWordProvider,
} from '../../src/infrastructure/finnish-word-provider';

jest.mock('node:crypto', () => ({ randomInt: jest.fn(() => 1) }));

describe('FinnishWordProvider', () => {
  it('selects a word with a cryptographic random index', () => {
    delete process.env.TEST_WORD;
    const provider = new FinnishWordProvider();

    const word = provider.provideWord();

    expect(randomInt).toHaveBeenCalledWith(FINNISH_WORDS.length);
    expect(word.length).toBe(FINNISH_WORDS[1].length);
  });

  it('contains multiple valid Finnish words', () => {
    expect(FINNISH_WORDS.length).toBeGreaterThan(1);

    for (const value of FINNISH_WORDS) {
      expect(() => Word.from(value)).not.toThrow();
    }
  });
});
