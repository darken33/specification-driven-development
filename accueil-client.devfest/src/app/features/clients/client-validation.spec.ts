import { describe, expect, it } from 'vitest';
import {
  isAddressLine,
  isAlpha,
  isChildCount,
  isPostalCode,
  isSituation,
  prepareAddress,
} from './client-validation';

describe('validation des données client', () => {
  it('accepte les bornes et caractères autorisés, mais refuse les autres', () => {
    expect(isAlpha('Ab')).toBe(true);
    expect(isAlpha('A'.repeat(50))).toBe(true);
    expect(isAlpha("Jean-Pierre, d'Arc.")).toBe(true);
    expect(isAlpha('A')).toBe(false);
    expect(isAlpha('A'.repeat(51))).toBe(false);
    expect(isAlpha('Émile')).toBe(false);
    expect(isAlpha('Jean2')).toBe(false);
    expect(isAddressLine('2 rue A')).toBe(true);
    expect(isAddressLine('12')).toBe(true);
    expect(isAddressLine('1'.repeat(50))).toBe(true);
    expect(isAddressLine('2')).toBe(false);
    expect(isAddressLine('A'.repeat(51))).toBe(false);
    expect(isAddressLine('2 rue #')).toBe(false);
  });

  it('conserve les codes postaux textuels et vérifie leur format exact', () => {
    expect(isPostalCode('01234')).toBe(true);
    expect(isPostalCode('A1B2C')).toBe(true);
    expect(isPostalCode('1234')).toBe(false);
    expect(isPostalCode('123456')).toBe(false);
    expect(isPostalCode('a1234')).toBe(false);
  });

  it('accepte seulement les situations et nombres d’enfants définis', () => {
    for (const situation of ['CELIBATAIRE', 'MARIE', 'DIVORCE', 'VEUF', 'PACSE']) {
      expect(isSituation(situation)).toBe(true);
    }
    expect(isSituation('AUTRE')).toBe(false);
    for (const count of [0, 20]) expect(isChildCount(count)).toBe(true);
    for (const count of [-1, 21, 1.5, NaN]) expect(isChildCount(count)).toBe(false);
  });

  it('omet une deuxième ligne vide sans modifier le code postal', () => {
    expect(prepareAddress({ ligne1: '12 rue A', ligne2: '', codePostal: '01234', ville: 'Paris' }))
      .toEqual({ ligne1: '12 rue A', codePostal: '01234', ville: 'Paris' });
  });
});
