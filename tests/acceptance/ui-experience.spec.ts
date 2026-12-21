import { expect, test, type Page } from '@playwright/test';

// Test double of the documented public game contract. It implements the game
// rules only inside the test so the UI can be tested without any backend code,
// word lists, or configuration.
const WORD = 'KISSA';
const MAX_INCORRECT_GUESSES = 6;

type Status = 'IN_PROGRESS' | 'WON' | 'LOST';

interface FakeGame {
  gameId: string;
  guessed: Set<string>;
  incorrect: number;
  status: Status;
}

function publicState(game: FakeGame) {
  const maskedWord =
    game.status === 'IN_PROGRESS'
      ? WORD.split('')
          .map((letter) => (game.guessed.has(letter) ? letter : '_'))
          .join('')
      : WORD;

  return {
    gameId: game.gameId,
    maskedWord,
    status: game.status,
    remainingGuesses: MAX_INCORRECT_GUESSES - game.incorrect,
  };
}

async function installFakeBackend(page: Page) {
  let game: FakeGame | null = null;

  await page.route('http://localhost:3001/api/games**', async (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());

    if (request.method() === 'POST' && pathname === '/api/games') {
      game = {
        gameId: crypto.randomUUID(),
        guessed: new Set<string>(),
        incorrect: 0,
        status: 'IN_PROGRESS',
      };
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify(publicState(game)),
      });
      return;
    }

    if (request.method() === 'POST' && /\/api\/games\/[^/]+\/guesses$/.test(pathname) && game) {
      if (game.status !== 'IN_PROGRESS') {
        await route.fulfill({
          status: 409,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Game is over' }),
        });
        return;
      }

      const { letter } = request.postDataJSON() as { letter: string };
      const normalized = letter.trim().toUpperCase();

      if (!game.guessed.has(normalized)) {
        game.guessed.add(normalized);
        if (WORD.includes(normalized)) {
          if (!publicState(game).maskedWord.includes('_')) {
            game.status = 'WON';
          }
        } else {
          game.incorrect += 1;
          if (game.incorrect >= MAX_INCORRECT_GUESSES) {
            game.status = 'LOST';
          }
        }
      }

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(publicState(game)),
      });
      return;
    }

    await route.fulfill({ status: 404, body: '' });
  });
}

async function startGame(page: Page) {
  await page.getByRole('button', { name: 'Start game' }).click();
  await expect(page.getByText(`Word: ${'_'.repeat(WORD.length)}`)).toBeVisible();
}

function letterKey(page: Page, letter: string) {
  return page.getByRole('button', { name: letter, exact: true });
}

test('starts with an empty gallows, a hidden word, and the on-screen keyboard', async ({
  page,
}) => {
  await installFakeBackend(page);
  await page.goto('/');
  await startGame(page);

  await expect(page.getByText('Guesses remaining: 6')).toBeVisible();
  await expect(page.getByTestId('hangman-part')).toHaveCount(0);
  await expect(letterKey(page, 'A')).toBeVisible();
  await expect(letterKey(page, 'Ä')).toBeVisible();
  await expect(letterKey(page, 'Ö')).toBeVisible();
});

test('shows one more drawing part and the guessed letters after an incorrect guess', async ({
  page,
}) => {
  await installFakeBackend(page);
  await page.goto('/');
  await startGame(page);

  await letterKey(page, 'X').click();

  await expect(page.getByText('Word: _____')).toBeVisible();
  await expect(page.getByText('Guesses remaining: 5')).toBeVisible();
  await expect(page.getByTestId('hangman-part')).toHaveCount(1);
  await expect(page.getByText('Guessed letters: X')).toBeVisible();
});

test('reveals a correct letter selected on the on-screen keyboard', async ({
  page,
}) => {
  await installFakeBackend(page);
  await page.goto('/');
  await startGame(page);

  await letterKey(page, 'K').click();

  await expect(page.getByText('Word: K____')).toBeVisible();
  await expect(page.getByText('Guesses remaining: 6')).toBeVisible();
  await expect(page.getByTestId('hangman-part')).toHaveCount(0);
  await expect(page.getByText('Guessed letters: K')).toBeVisible();
});

test('shows the complete drawing and reveals the word when the player loses', async ({
  page,
}) => {
  await installFakeBackend(page);
  await page.goto('/');
  await startGame(page);

  for (const letter of ['X', 'Y', 'Z', 'U', 'Q', 'W']) {
    await letterKey(page, letter).click();
  }

  await expect(page.getByText('You lost!')).toBeVisible();
  await expect(page.getByTestId('hangman-part')).toHaveCount(6);
  await expect(page.getByText('Word: KISSA')).toBeVisible();
  await expect(letterKey(page, 'K')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'New game' }),
  ).toBeVisible();
});

test('reveals a letter typed on the physical keyboard', async ({ page }) => {
  await installFakeBackend(page);
  await page.goto('/');
  await startGame(page);

  await page.keyboard.press('Control+k');
  await expect(page.getByText('Word: _____')).toBeVisible();

  await page.keyboard.press('k');

  await expect(page.getByText('Word: K____')).toBeVisible();
  await expect(page.getByText('Guessed letters: K')).toBeVisible();
});

test('counts a typed letter that is not in the word', async ({ page }) => {
  await installFakeBackend(page);
  await page.goto('/');
  await startGame(page);

  await page.keyboard.press('X');

  await expect(page.getByText('Guesses remaining: 5')).toBeVisible();
  await expect(page.getByTestId('hangman-part')).toHaveCount(1);
});

test('ignores typed letters after the game is over', async ({ page }) => {
  await installFakeBackend(page);
  await page.goto('/');
  await startGame(page);

  for (const letter of ['K', 'I', 'S', 'A']) {
    await letterKey(page, letter).click();
  }
  await expect(page.getByText('You won!')).toBeVisible();

  await page.keyboard.press('X');

  await expect(page.getByText('You won!')).toBeVisible();
  await expect(page.getByText('Guessed letters: K, I, S, A')).toBeVisible();
});

test('shows the whole word and hides the keyboard when the player wins', async ({
  page,
}) => {
  await installFakeBackend(page);
  await page.goto('/');
  await startGame(page);

  for (const letter of ['K', 'I', 'S', 'A']) {
    await letterKey(page, letter).click();
  }

  await expect(page.getByText('You won!')).toBeVisible();
  await expect(page.getByText('Word: KISSA')).toBeVisible();
  await expect(letterKey(page, 'K')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'New game' }),
  ).toBeVisible();
});
