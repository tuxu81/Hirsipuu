import { expect, test, type APIRequestContext, type Page } from '@playwright/test';

async function waitForBackend(request: APIRequestContext) {
  await expect
    .poll(
      async () => {
        try {
          return (await request.get('http://localhost:3001/api/health')).ok();
        } catch {
          return false;
        }
      },
      { timeout: 30000 },
    )
    .toBeTruthy();
}

async function startGame(
  page: Page,
  buttonName: 'Start game' | 'New game',
): Promise<string> {
  const response = page.waitForResponse(
    (candidate) =>
      candidate.url().endsWith('/games') &&
      candidate.request().method() === 'POST',
  );

  await page.getByRole('button', { name: buttonName }).click();
  const startResponse = await response;
  await expect(page.getByText('Word: _____')).toBeVisible();
  return (await startResponse.json()).gameId as string;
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
  await expect
    .poll(async () => {
      const input = page.getByLabel('Letter');
      return (await input.count()) === 0 || (await input.inputValue()) === '';
    })
    .toBeTruthy();
}

test('shows game progress and blocks guesses after game over', async ({
  page,
  request,
}) => {
  await waitForBackend(request);

  const response = await page.goto('/');
  expect(response?.headers()['content-security-policy']).toContain(
    "frame-ancestors 'none'",
  );
  expect(response?.headers()['x-frame-options']).toBe('DENY');
  expect(response?.headers()['referrer-policy']).toBe('no-referrer');
  expect(response?.headers()['permissions-policy']).toContain('camera=()');
  await startGame(page, 'Start game');
  await expect(page.getByText('Guesses remaining: 6')).toBeVisible();

  await guessLetter(page, 'X');
  await expect(page.getByText('Guesses remaining: 5')).toBeVisible();

  await startGame(page, 'New game');
  for (const letter of ['K', 'I', 'S', 'A']) {
    await guessLetter(page, letter);
  }
  await expect(page.getByText('You won!')).toBeVisible();
  await expect(page.getByLabel('Letter')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'New game' })).toBeVisible();

  await startGame(page, 'New game');
  for (const letter of ['X', 'Y', 'Z', 'U', 'Q', 'W']) {
    await guessLetter(page, letter);
  }
  await expect(page.getByText('You lost!')).toBeVisible();
  await expect(page.getByLabel('Letter')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'New game' })).toBeVisible();
});

test('keeps games independent across browser windows', async ({
  browser,
  request,
}) => {
  await waitForBackend(request);

  const contextA = await browser.newContext({
    baseURL: 'http://localhost:3000',
  });
  const contextB = await browser.newContext({
    baseURL: 'http://localhost:3000',
  });
  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();

  try {
    await pageA.goto('/');
    await pageB.goto('/');

    const gameAId = await startGame(pageA, 'Start game');
    const gameBId = await startGame(pageB, 'Start game');
    expect(gameAId).not.toBe(gameBId);

    await guessLetter(pageA, 'K');
    await expect(pageA.getByText('Word: K____')).toBeVisible();
    await expect(pageB.getByText('Word: _____')).toBeVisible();

    await guessLetter(pageB, 'X');
    await expect(pageB.getByText('Guesses remaining: 5')).toBeVisible();
    await expect(pageA.getByText('Guesses remaining: 6')).toBeVisible();
    await expect(pageA.getByText('Word: K____')).toBeVisible();
  } finally {
    await contextA.close();
    await contextB.close();
  }
});
