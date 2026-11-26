import { TestBed } from '@angular/core/testing';
import { firstValueFrom, Observable } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ClientMockService, MockOperation, MockScenario, MOCK_STORAGE_KEY } from './client-mock.service';

describe('scénarios et stockage simulés', () => {
  let service: ClientMockService;
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [ClientMockService] });
    service = TestBed.inject(ClientMockService);
  });

  it('consomme une erreur une seule fois avant mutation', async () => {
    const initial = await firstValueFrom(service.list());
    const id = initial[0].id;
    if (!id) throw new Error('Identifiant manquant');
    service.arm('delete', 'not-found');
    await expect(firstValueFrom(service.delete(id))).rejects.toMatchObject({ code: 'not-found' });
    expect(await firstValueFrom(service.list())).toEqual(initial);
    await firstValueFrom(service.delete(id));
    expect(await firstValueFrom(service.list())).toHaveLength(initial.length - 1);
  });

  it('signale un résultat inconnu et remet aussi le scénario à zéro', async () => {
    const initial = await firstValueFrom(service.list());
    const id = initial[0].id;
    if (!id) throw new Error('Identifiant manquant');
    service.arm('delete', 'unknown-write');
    await expect(firstValueFrom(service.delete(id))).rejects.toMatchObject({ code: 'unknown-write' });
    expect(await firstValueFrom(service.list())).toEqual(initial);
    service.arm('list', 'unavailable');
    service.reset();
    expect(await firstValueFrom(service.list())).toEqual(initial);
  });

  it('ne retire un identifiant que de la réponse incomplète à usage unique', async () => {
    const initial = await firstValueFrom(service.list());
    service.arm('list', 'incomplete');
    const incomplete = await firstValueFrom(new ClientMockService().list());
    expect(incomplete[0].id).toBeUndefined();
    expect(await firstValueFrom(service.list())).toEqual(initial);
  });

  it.each([
    ['validation'], ['access'], ['conflict'], ['unavailable'],
  ] as const)('consomme le scénario de liste %s une seule fois', async (error) => {
    service.arm('list', error);
    await expect(firstValueFrom(service.list())).rejects.toMatchObject({ code: error });
    await expect(firstValueFrom(service.list())).resolves.toHaveLength(2);
  });

  it('signale une réponse de création incomplète sans modifier les données', async () => {
    const initial = await firstValueFrom(service.list());
    service.arm('create', 'incomplete');
    await expect(firstValueFrom(service.create({
      nom: 'Durand', prenom: 'Anne', ligne1: '12 rue A', codePostal: '01234',
      ville: 'Paris', situationFamiliale: 'MARIE', nombreEnfants: 0,
    }))).rejects.toMatchObject({ code: 'unknown-write' });
    expect(await firstValueFrom(service.list())).toEqual(initial);
  });

  it.each([
    ['get', 'not-found', 'not-found'],
    ['get', 'validation', 'validation'],
    ['get', 'incomplete', 'invalid-response'],
    ['get', 'unavailable', 'unavailable'],
    ['create', 'validation', 'validation'],
    ['create', 'access', 'access'],
    ['create', 'conflict', 'conflict'],
    ['create', 'unavailable', 'unknown-write'],
    ['create', 'unknown-write', 'unknown-write'],
    ['create', 'incomplete', 'unknown-write'],
    ['updateAddress', 'validation', 'validation'],
    ['updateAddress', 'not-found', 'not-found'],
    ['updateAddress', 'address-rejected', 'address-rejected'],
    ['updateAddress', 'unavailable', 'unknown-write'],
    ['updateAddress', 'unknown-write', 'unknown-write'],
    ['updateAddress', 'incomplete', 'unknown-write'],
    ['updateSituation', 'validation', 'validation'],
    ['updateSituation', 'not-found', 'not-found'],
    ['updateSituation', 'unavailable', 'unknown-write'],
    ['updateSituation', 'incomplete', 'unknown-write'],
    ['updateSituation', 'unknown-write', 'unknown-write'],
    ['delete', 'validation', 'validation'],
    ['delete', 'not-found', 'not-found'],
    ['delete', 'unavailable', 'unknown-write'],
    ['delete', 'unknown-write', 'unknown-write'],
  ] satisfies [MockOperation, MockScenario, string][])(
    'consomme %s/%s avant toute mutation', async (operation, scenario, expected) => {
      const initial = await firstValueFrom(service.list());
      const id = initial[0].id;
      if (!id) throw new Error('Identifiant manquant');
      const calls: Record<MockOperation, () => Observable<unknown>> = {
        list: () => service.list(),
        get: () => service.get(id),
        create: () => service.create({
          nom: 'Durand', prenom: 'Anne', ligne1: '12 rue A', codePostal: '01234',
          ville: 'Paris', situationFamiliale: 'MARIE', nombreEnfants: 0,
        }),
        updateAddress: () => service.updateAddress(id, { ligne1: '13 rue B', codePostal: '01234', ville: 'Paris' }),
        updateSituation: () => service.updateSituation(id, { situationFamiliale: 'PACSE', nombreEnfants: 0 }),
        delete: () => service.delete(id),
      };
      service.arm(operation, scenario);
      expect(await firstValueFrom(service.list())).toEqual(initial);
      await expect(firstValueFrom(calls[operation]())).rejects.toMatchObject({ code: expected });
      expect(await firstValueFrom(service.list())).toEqual(initial);
      await expect(firstValueFrom(calls[operation]())).resolves.not.toBeInstanceOf(Error);
    },
  );

  it('refuse les scénarios inapplicables et signale la corruption ou une erreur de stockage', async () => {
    expect(() => service.arm('list', 'address-rejected')).toThrow();
    sessionStorage.setItem(MOCK_STORAGE_KEY, '{incorrect');
    await expect(firstValueFrom(service.list())).rejects.toMatchObject({ code: 'storage' });
    sessionStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify({ clients: [], scenario: { operation: 'delete', error: 'address-rejected' } }));
    await expect(firstValueFrom(service.list())).rejects.toMatchObject({ code: 'storage' });
    sessionStorage.clear();
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    expect(() => service.reset()).toThrow();
    spy.mockRestore();
    const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('interdit'); });
    await expect(firstValueFrom(service.list())).rejects.toMatchObject({ code: 'storage' });
    read.mockRestore();
  });
});
