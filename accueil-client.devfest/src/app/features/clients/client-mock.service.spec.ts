import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import { ClientMockService } from './client-mock.service';

describe('service simulé', () => {
  let service: ClientMockService;
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [ClientMockService] });
    service = TestBed.inject(ClientMockService);
  });

  it('exécute les six opérations et persiste les changements dans l’onglet', async () => {
    const initial = await firstValueFrom(service.list());
    expect(initial.length).toBeGreaterThan(0);
    const created = await firstValueFrom(service.create({
      nom: 'Durand', prenom: 'Anne', ligne1: '12 rue A', ligne2: 'Batiment A',
      codePostal: '01234', ville: 'Paris', situationFamiliale: 'MARIE', nombreEnfants: 0,
    }));
    expect(created.id).toBeTruthy();
    expect(initial.map((client) => client.id)).not.toContain(created.id);
    const another = await firstValueFrom(service.create({
      nom: 'Petit', prenom: 'Jean', ligne1: '13 rue A', codePostal: '01234',
      ville: 'Paris', situationFamiliale: 'VEUF', nombreEnfants: 0,
    }));
    expect(another.id).not.toBe(created.id);
    if (!created.id) throw new Error('Identifiant manquant');
    const id = created.id;
    expect(await firstValueFrom(service.get(id))).toEqual(created);
    const address = await firstValueFrom(service.updateAddress(id, {
      ligne1: '13 rue B', ligne2: '', codePostal: '01234', ville: 'Paris',
    }));
    expect(address.ligne2).toBeUndefined();
    expect(address.nom).toBe('Durand');
    const situation = await firstValueFrom(service.updateSituation(id, {
      situationFamiliale: 'PACSE', nombreEnfants: 20,
    }));
    expect(situation.ligne1).toBe('13 rue B');
    expect(situation.nombreEnfants).toBe(20);
    const reloaded = new ClientMockService();
    expect(await firstValueFrom(reloaded.get(id))).toEqual(situation);
    await firstValueFrom(service.delete(id));
    await expect(firstValueFrom(reloaded.get(id))).rejects.toMatchObject({ code: 'not-found' });
    service.reset();
    expect(await firstValueFrom(service.list())).toEqual(initial);
  });

  it('renvoie des copies distinctes du stockage', async () => {
    const clients = await firstValueFrom(service.list());
    clients[0].nom = 'Modifie';
    const again = await firstValueFrom(service.list());
    expect(again[0].nom).not.toBe('Modifie');
  });
});
