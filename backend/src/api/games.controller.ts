import { Controller, Post } from '@nestjs/common';
import { PublicGameState, StartGame } from '../application/start-game';

@Controller('games')
export class GamesController {
  constructor(private readonly startGame: StartGame) {}

  @Post()
  start(): Promise<PublicGameState> {
    return this.startGame.execute();
  }
}
