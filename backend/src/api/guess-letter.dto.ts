import { IsString, Matches } from 'class-validator';

export class GuessLetterDto {
  @IsString()
  @Matches(/^[A-Za-zÅÄÖåäö]$/, {
    message: 'letter must be a single letter',
  })
  letter!: string;
}
