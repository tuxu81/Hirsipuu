interface HangmanDrawingProps {
  incorrectGuesses: number;
}

export function HangmanDrawing({ incorrectGuesses }: HangmanDrawingProps) {
  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label="Hangman drawing"
      className="hangman-drawing"
    >
      <line x1="20" y1="190" x2="180" y2="190" />
      <line x1="50" y1="190" x2="50" y2="20" />
      <line x1="50" y1="20" x2="130" y2="20" />
      <line x1="130" y1="20" x2="130" y2="40" />
      {incorrectGuesses >= 1 && (
        <circle data-testid="hangman-part" cx="130" cy="55" r="15" />
      )}
      {incorrectGuesses >= 2 && (
        <line data-testid="hangman-part" x1="130" y1="70" x2="130" y2="120" />
      )}
      {incorrectGuesses >= 3 && (
        <line data-testid="hangman-part" x1="130" y1="85" x2="105" y2="110" />
      )}
      {incorrectGuesses >= 4 && (
        <line data-testid="hangman-part" x1="130" y1="85" x2="155" y2="110" />
      )}
      {incorrectGuesses >= 5 && (
        <line data-testid="hangman-part" x1="130" y1="120" x2="105" y2="150" />
      )}
      {incorrectGuesses >= 6 && (
        <line data-testid="hangman-part" x1="130" y1="120" x2="155" y2="150" />
      )}
    </svg>
  );
}
