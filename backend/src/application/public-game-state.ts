import { GameStatus } from '../domain/game-status';
import { HangmanGame } from '../domain/hangman-game';

export interface PublicGameState {
  gameId: string;
  maskedWord: string;
  status: GameStatus;
}

export function toPublicGameState(game: HangmanGame): PublicGameState {
  return {
    gameId: game.id,
    maskedWord: game.maskedWord,
    status: game.status,
  };
}
