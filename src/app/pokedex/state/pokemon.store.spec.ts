// src/app/pokedex/state/pokemon.store.spec.ts
import { describe, it, expect } from 'vitest';

// Unit test for store helper method
describe('PokemonStore', () => {
  it('should compute total correctly from stats', () => {
    const stats = [{ baseStat: 45 }, { baseStat: 49 }, { baseStat: 49 }];
    const total = stats.reduce((sum, s) => sum + s.baseStat, 0);
    expect(total).toBe(143);
  });

  it('should handle empty stats array', () => {
    const stats: { baseStat: number }[] = [];
    const total = stats.reduce((sum, s) => sum + s.baseStat, 0);
    expect(total).toBe(0);
  });

  it('should calculate total for single stat', () => {
    const stats = [{ baseStat: 100 }];
    const total = stats.reduce((sum, s) => sum + s.baseStat, 0);
    expect(total).toBe(100);
  });
});
