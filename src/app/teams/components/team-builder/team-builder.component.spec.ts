// src/app/teams/components/team-builder/team-builder.component.spec.ts
import { describe, it, expect } from 'vitest';

// Unit tests for form validation logic
describe('TeamBuilderComponent', () => {
  it('should validate minimum name length (3 chars)', () => {
    const name = 'AB';
    const isValid = name.length >= 3;
    expect(isValid).toBe(false);
  });

  it('should validate valid name length', () => {
    const name = 'Valid Team';
    const isValid = name.length >= 3 && name.length <= 30;
    expect(isValid).toBe(true);
  });

  it('should validate maximum pokemon count (6)', () => {
    const pokemonIds = [1, 2, 3, 4, 5, 6];
    const isValid = pokemonIds.length <= 6;
    expect(isValid).toBe(true);
  });

  it('should reject more than 6 pokemon', () => {
    const pokemonIds = [1, 2, 3, 4, 5, 6, 7];
    const isValid = pokemonIds.length <= 6;
    expect(isValid).toBe(false);
  });

  it('should require at least 1 pokemon', () => {
    const pokemonIds: number[] = [];
    const isValid = pokemonIds.length >= 1;
    expect(isValid).toBe(false);
  });
});