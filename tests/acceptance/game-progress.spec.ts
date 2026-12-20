import { expect, test, type Page } from '@playwright/test';

async function startGame(page: Page, buttonName: 'Start game' | 'New game') {
  const response = page.waitForResponse(
    (candidate) =>
      candidate.url().endsWith('/games') &&
      candidate.request().method() === 'POST',
  );

  await page.getByRole('button', { name: buttonName }).click();
  await response;
  await expect(page.getByText('Word: _____')).toBeVisible();
}

async function guessLetter(page: Page, letter: string) {
  const response = page.waitForResponse(
    (candidate) =>
      candidate.url().includes('/guesses') &&
      candidate.request().method() === 'POST',
  );

  await page.getByLabel('Letter').fill(letter);
  await expect(page.getByRole('button', { name: 'Guess' })).toBeEnabled();
  await page.getByRole('button', { name: 'Guess' }).click();
  await response;
  await expect(page.getByLabel('Letter')).toHaveValue('');
}

test('shows remaining guesses and game results', async ({ page, request }) => {
  await expect
    .poll(
      async () =>
        (await request.get('http://localhost:3001/api/health')).ok(),
      { timeout: 30000 },
    )
    .toBeTruthy();

  await page.goto('/');
  await startGame(page, 'Start game');
  await expect(page.getByText('Guesses remaining: 6')).toBeVisible();

  await guessLetter(page, 'X');
  await expect(page.getByText('Guesses remaining: 5')).toBeVisible();

  await startGame(page, 'New game');
  for (const letter of ['K', 'I', 'S', 'A']) {
    await guessLetter(page, letter);
  }
  await expect(page.getByText('You won!')).toBeVisible();

  await startGame(page, 'New game');
  for (const letter of ['X', 'Y', 'Z', 'U', 'Q', 'W']) {
    await guessLetter(page, letter);
  }
  await expect(page.getByText('You lost!')).toBeVisible();
});
