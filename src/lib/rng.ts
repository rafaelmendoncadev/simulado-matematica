/**
 * Gerador pseudoaleatório determinístico (mulberry32) com utilitários.
 * Determinístico para que testes reproducible e para que a "assinatura"
 * de uma questão possa ser reconstruída a partir de uma semente.
 */
export class Rng {
  private state: number;

  readonly seed: number;

  constructor(seed: number = Math.floor(Math.random() * 2 ** 31)) {
    this.seed = seed >>> 0;
    this.state = this.seed || 1;
  }

  /** Número em [0, 1). */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Inteiro entre min e max, inclusive. */
  int(min: number, max: number): number {
    if (max < min) [min, max] = [max, min];
    return min + Math.floor(this.next() * (max - min + 1));
  }

  /** Flutuante entre min e max arredondado em `dec` casas. */
  float(min: number, max: number, dec = 1): number {
    const v = min + this.next() * (max - min);
    const f = 10 ** dec;
    return Math.round(v * f) / f;
  }

  /** Escolhe um item. */
  pick<T>(items: readonly T[]): T {
    return items[this.int(0, items.length - 1)];
  }

  /** Escolhe um item com pesos. */
  weighted<T>(items: readonly { value: T; weight: number }[]): T {
    const total = items.reduce((s, i) => s + Math.max(0, i.weight), 0);
    let r = this.next() * total;
    for (const item of items) {
      r -= Math.max(0, item.weight);
      if (r <= 0) return item.value;
    }
    return items[items.length - 1].value;
  }

  /** Sorteia `k` itens distintos (Fisher-Yates parcial). */
  sample<T>(items: readonly T[], k: number): T[] {
    return this.shuffle(items.slice()).slice(0, Math.min(k, items.length));
  }

  /** Embaralha (Fisher-Yates) uma cópia. */
  shuffle<T>(items: readonly T[]): T[] {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = this.int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  /** Verdadeiro com probabilidade p. */
  chance(p: number): boolean {
    return this.next() < p;
  }
}

/** Hash simples e estável de string (FNV-1a) usado nas assinaturas. */
export function hashString(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}
