import { Injectable } from '@nestjs/common';
import { GameRepository } from '../application/game-repository';
import { HangmanGame } from '../domain/hangman-game';

@Injectable()
export class InMemoryGameRepository implements GameRepository {
  private readonly games = new Map<string, HangmanGame>();

  save(game: HangmanGame): void {
    this.games.set(game.id, game);
  }

  findById(id: string): HangmanGame | undefined {
    return this.games.get(id);
  }
}
