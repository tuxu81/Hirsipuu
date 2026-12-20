import {
  Body,
  Controller,
  HttpCode,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { MakeGuess } from '../application/make-guess';
import { PublicGameState } from '../application/public-game-state';
import { StartGame } from '../application/start-game';

@Controller('games')
export class GamesController {
  constructor(
    private readonly startGame: StartGame,
    private readonly makeGuess: MakeGuess,
  ) {}

  @Post()
  start(): Promise<PublicGameState> {
    return this.startGame.execute();
  }

  @Post(':gameId/guesses')
  @HttpCode(200)
  async guess(
    @Param('gameId') gameId: string,
    @Body('letter') letter: string,
  ): Promise<PublicGameState> {
    const state = await this.makeGuess.execute(gameId, letter);

    if (!state) {
      throw new NotFoundException(`Game ${gameId} not found`);
    }

    return state;
  }
}
