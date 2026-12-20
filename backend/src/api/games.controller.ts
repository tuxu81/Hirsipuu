import {
  Body,
  ConflictException,
  Controller,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { MakeGuess } from '../application/make-guess';
import { PublicGameState } from '../application/public-game-state';
import { StartGame } from '../application/start-game';
import { GameOverError } from '../domain/hangman-game';
import { GuessLetterDto } from './guess-letter.dto';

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
    @Param('gameId', new ParseUUIDPipe()) gameId: string,
    @Body() dto: GuessLetterDto,
  ): Promise<PublicGameState> {
    let state: PublicGameState | undefined;

    try {
      state = await this.makeGuess.execute(gameId, dto.letter);
    } catch (error) {
      if (error instanceof GameOverError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }

    if (!state) {
      throw new NotFoundException(`Game ${gameId} not found`);
    }

    return state;
  }
}
