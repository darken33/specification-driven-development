import { Adresse, Client, SITUATIONS, SituationFamiliale } from './client.model';
import { ValidatorFn } from '@angular/forms';

export const formRule = (validate: (value: unknown) => boolean): ValidatorFn =>
  (control) => validate(control.value) ? null : { invalid: true };

export function isAlpha(value: unknown): value is string {
  return typeof value === 'string' && value.length >= 2 && value.length <= 50 &&
    /^[a-zA-Z ,.'-]+$/.test(value);
}

export function isAddressLine(value: unknown): value is string {
  return typeof value === 'string' && value.length >= 2 && value.length <= 50 &&
    /^[a-zA-Z0-9 ,.'-]+$/.test(value);
}

export function isPostalCode(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Z0-9]{5}$/.test(value);
}

export function isSituation(value: unknown): value is SituationFamiliale {
  return typeof value === 'string' && SITUATIONS.some((situation) => situation === value);
}

export function isChildCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 20;
}

export function isUsableId(value: unknown): value is string {
  return typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function prepareAddress(address: Adresse): Adresse {
  const { ligne1, ligne2, codePostal, ville } = address;
  return ligne2 === undefined || ligne2 === ''
    ? { ligne1, codePostal, ville }
    : { ligne1, ligne2, codePostal, ville };
}

export function decodeClient(value: unknown): Client | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  if (!('nom' in value) || !('prenom' in value) || !('ligne1' in value) ||
      !('codePostal' in value) || !('ville' in value) ||
      !('situationFamiliale' in value) || !('nombreEnfants' in value)) return undefined;
  if (!isAlpha(value.nom) || !isAlpha(value.prenom) || !isAddressLine(value.ligne1) ||
      !isPostalCode(value.codePostal) || !isAlpha(value.ville) ||
      !isSituation(value.situationFamiliale) || !isChildCount(value.nombreEnfants) ||
      ('ligne2' in value && value.ligne2 !== undefined && !isAddressLine(value.ligne2))) {
    return undefined;
  }
  const client: Client = {
    nom: value.nom, prenom: value.prenom, ligne1: value.ligne1,
    codePostal: value.codePostal, ville: value.ville,
    situationFamiliale: value.situationFamiliale, nombreEnfants: value.nombreEnfants,
  };
  if ('ligne2' in value && isAddressLine(value.ligne2)) client.ligne2 = value.ligne2;
  if ('id' in value && typeof value.id === 'string') client.id = value.id;
  return client;
}
