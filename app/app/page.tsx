'use client';

import { useCallback, useEffect, useState } from 'react';
import { HangmanDrawing } from './hangman-drawing';
import { OnScreenKeyboard } from './on-screen-keyboard';

type GameStatus = 'IN_PROGRESS' | 'WON' | 'LOST';

interface PublicGameState {
  gameId: string;
  maskedWord: string;
  status: GameStatus;
  remainingGuesses: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
const MAX_INCORRECT_GUESSES = 6;

function gameStatusMessage(status: GameStatus): string {
  if (status === 'WON') return 'You won!';
  if (status === 'LOST') return 'You lost!';
  return 'Game in progress';
}

export default function Home() {
  const [game, setGame] = useState<PublicGameState | null>(null);
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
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
      setGuessedLetters([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start game');
    } finally {
      setLoading(false);
    }
  }

  const guessLetter = useCallback(
    async (letter: string) => {
      if (!game || game.status !== 'IN_PROGRESS' || loading) return;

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
        setGuessedLetters((previous) =>
          previous.includes(letter) ? previous : [...previous, letter],
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to guess letter',
        );
      } finally {
        setLoading(false);
      }
    },
    [game, loading],
  );

  useEffect(() => {
    if (!game || game.status !== 'IN_PROGRESS') return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) {
        return;
      }
      const letter = event.key.toUpperCase();
      if (!/^[A-ZÅÄÖ]$/.test(letter)) return;
      void guessLetter(letter);
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [game, guessLetter]);

  const incorrectGuesses = game
    ? MAX_INCORRECT_GUESSES - game.remainingGuesses
    : 0;

  return (
    <main>
      <h1>Hirsipuu</h1>
      {!game ? (
        <button onClick={() => void startGame()} disabled={loading}>
          Start game
        </button>
      ) : (
        <section>
          <HangmanDrawing incorrectGuesses={incorrectGuesses} />
          <p>Word: {game.maskedWord}</p>
          <p>Guesses remaining: {game.remainingGuesses}</p>
          <p>{gameStatusMessage(game.status)}</p>
          {guessedLetters.length > 0 && (
            <p>Guessed letters: {guessedLetters.join(', ')}</p>
          )}
          {game.status === 'IN_PROGRESS' && (
            <OnScreenKeyboard
              disabled={loading}
              onGuess={(letter) => void guessLetter(letter)}
            />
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
