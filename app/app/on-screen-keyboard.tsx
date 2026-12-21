const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ'.split('');

interface OnScreenKeyboardProps {
  disabled: boolean;
  onGuess: (letter: string) => void;
}

export function OnScreenKeyboard({
  disabled,
  onGuess,
}: OnScreenKeyboardProps) {
  return (
    <div className="keyboard" role="group" aria-label="On-screen keyboard">
      {LETTERS.map((letter) => (
        <button
          key={letter}
          type="button"
          disabled={disabled}
          onClick={() => onGuess(letter)}
        >
          {letter}
        </button>
      ))}
    </div>
  );
}
