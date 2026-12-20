import { validate } from 'class-validator';
import { GuessLetterDto } from '../../src/api/guess-letter.dto';

describe('GuessLetterDto', () => {
  it('accepts a single letter', async () => {
    const dto = new GuessLetterDto();
    dto.letter = 'K';

    expect(await validate(dto)).toHaveLength(0);
  });

  it('rejects multiple letters', async () => {
    const dto = new GuessLetterDto();
    dto.letter = 'KK';

    expect(await validate(dto)).not.toHaveLength(0);
  });

  it('rejects a missing letter', async () => {
    const dto = new GuessLetterDto();

    expect(await validate(dto)).not.toHaveLength(0);
  });
});
