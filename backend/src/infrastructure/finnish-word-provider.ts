import { Injectable } from '@nestjs/common';
import { WordProvider } from '../application/word-provider';
import { Word } from '../domain/word';

@Injectable()
export class FinnishWordProvider implements WordProvider {
  private readonly words = ['KISSA'];

  provideWord(): Word {
    const index = Math.floor(Math.random() * this.words.length);
    return Word.from(this.words[index]);
  }
}
