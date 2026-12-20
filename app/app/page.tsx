'use client';

import { useState, type FormEvent } from 'react';

type GameStatus = 'IN_PROGRESS' | 'WON' | 'LOST';

interface PublicGameState {
  gameId: string;
  maskedWord: string;
  status: GameStatus;
  remainingGuesses: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

function gameStatusMessage(status: GameStatus): string {
  if (status === 'WON') return 'You won!';
  if (status === 'LOST') return 'You lost!';
  return 'Game in progress';
}

export default function Home() {
  const [game, setGame] = useState<PublicGameState | null>(null);
  const [letter, setLetter] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function startGame() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/games`, { method: 'POST' });
      if (!response.ok) {
        throw new Error(`Start game failed: ${response.status}`);
      }
      setGame((await response.json()) as PublicGameState);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start game');
    } finally {
      setLoading(false);
    }
  }

  async function guessLetter(event: FormEvent) {
    event.preventDefault();
    if (!game || !letter || game.status !== 'IN_PROGRESS') return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/games/${game.gameId}/guesses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ letter }),
      });
      if (!response.ok) {
        throw new Error(`Guess failed: ${response.status}`);
      }
      setGame((await response.json()) as PublicGameState);
      setLetter('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to guess letter');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>Hirsipuu</h1>
      {!game ? (
        <button onClick={() => void startGame()} disabled={loading}>
          Start game
        </button>
      ) : (
        <section>
          <p>Word: {game.maskedWord}</p>
          <p>Guesses remaining: {game.remainingGuesses}</p>
          <p>{gameStatusMessage(game.status)}</p>
          {game.status === 'IN_PROGRESS' && (
            <form onSubmit={(event) => void guessLetter(event)}>
              <input
                value={letter}
                onChange={(event) => setLetter(event.target.value)}
                maxLength={1}
                placeholder="Letter"
                aria-label="Letter"
              />
              <button type="submit" disabled={loading || !letter}>
                Guess
              </button>
            </form>
          )}
          <button onClick={() => void startGame()} disabled={loading}>
            New game
          </button>
        </section>
      )}
      {error && <p role="alert">{error}</p>}
    </main>
  );
}
