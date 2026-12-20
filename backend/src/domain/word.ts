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

  mask(): string {
    return '_'.repeat(this.length);
  }
}
