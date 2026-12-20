import { Word } from '../domain/word';

export const WORD_PROVIDER = Symbol('WORD_PROVIDER');

export interface WordProvider {
  provideWord(): Promise<Word> | Word;
}
