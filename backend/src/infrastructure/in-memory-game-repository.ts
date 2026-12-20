import { Injectable } from '@nestjs/common';
import { GameRepository } from '../application/game-repository';
import { HangmanGame } from '../domain/hangman-game';

interface GameEntry {
  game: HangmanGame;
  expiresAt: number;
}

@Injectable()
export class InMemoryGameRepository implements GameRepository {
  private readonly games = new Map<string, GameEntry>();
  private readonly ttlMs = 24 * 60 * 60 * 1000;
  private readonly maxGames = 1000;

  save(game: HangmanGame): void {
    this.evictExpired();

    if (!this.games.has(game.id) && this.games.size >= this.maxGames) {
      const oldestId = this.games.keys().next().value;
      if (oldestId) {
        this.games.delete(oldestId);
      }
    }

    this.games.delete(game.id);
    this.games.set(game.id, {
      game,
      expiresAt: Date.now() + this.ttlMs,
    });
  }

  findById(id: string): HangmanGame | undefined {
    const entry = this.games.get(id);

    if (!entry) {
      return undefined;
    }

    if (entry.expiresAt <= Date.now()) {
      this.games.delete(id);
      return undefined;
    }

    return entry.game;
  }

  private evictExpired(): void {
    const now = Date.now();

    for (const [id, entry] of this.games) {
      if (entry.expiresAt <= now) {
        this.games.delete(id);
      }
    }
  }
}
