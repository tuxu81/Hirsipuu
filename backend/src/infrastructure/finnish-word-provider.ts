import { randomInt } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { WordProvider } from '../application/word-provider';
import { Word } from '../domain/word';

export const FINNISH_WORDS = [
  'KISSA',
  'KOIRA',
  'TALO',
  'PUU',
  'KALA',
  'LINTU',
  'AUTO',
  'KIRJA',
  'ÄITI',
  'ÖLJY',
];

@Injectable()
export class FinnishWordProvider implements WordProvider {
  provideWord(): Word {
    const testWord = process.env.TEST_WORD;
    if (testWord && process.env.NODE_ENV !== 'production') {
      return Word.from(testWord);
    }

    const index = randomInt(FINNISH_WORDS.length);
    return Word.from(FINNISH_WORDS[index]);
  }
}
