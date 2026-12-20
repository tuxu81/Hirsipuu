import { Word } from '../../src/domain/word';

describe('Word', () => {
  it('normalizes a word and masks one blank per letter', () => {
    const word = Word.from('kissa');

    expect(word.length).toBe(5);
    expect(word.mask()).toBe('_____');
  });

  it('supports Finnish letters', () => {
    expect(Word.from('PÄIVÄ').mask()).toBe('_____');
  });

  it('rejects words with non-letter characters', () => {
    expect(() => Word.from('KISSA1')).toThrow('Word must contain only letters');
  });
});
