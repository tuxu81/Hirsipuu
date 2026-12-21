export class Word {
  private constructor(private readonly value: string) {}

  static from(value: string): Word {
    const normalized = value.trim().toUpperCase();

    if (!/^[A-ZÅÄÖ]+$/.test(normalized)) {
      throw new Error('Word must contain only letters');
    }

    return new Word(normalized);
  }

  get length(): number {
    return this.value.length;
  }

  contains(letter: string): boolean {
    return this.value.includes(letter);
  }

  reveal(): string {
    return this.value;
  }

  mask(guessedLetters: ReadonlySet<string> = new Set<string>()): string {
    return this.value
      .split('')
      .map((letter) => (guessedLetters.has(letter) ? letter : '_'))
      .join('');
  }
}
