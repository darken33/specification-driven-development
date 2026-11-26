import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import { API_BASE_URL, ClientError, HttpClientService } from './client.service';
import { Client } from './client.model';

const id = '8a9204f5-aa42-47bc-9f04-17caab5deeee';
const client: Client = {
  id, nom: 'Durand', prenom: 'Anne', ligne1: '12 rue A', codePostal: '01234',
  ville: 'Paris', situationFamiliale: 'MARIE', nombreEnfants: 0,
};
const base = 'http://localhost:8080/v1/connaissance-clients';

describe('service HTTP client', () => {
  let service: HttpClientService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(), provideHttpClientTesting(), HttpClientService,
        { provide: API_BASE_URL, useValue: 'http://localhost:8080' },
      ],
    });
    service = TestBed.inject(HttpClientService);
    http = TestBed.inject(HttpTestingController);
  });

  it('conserve une carte sans identifiant exploitable mais refuse une réponse mal formée', async () => {
    const result = firstValueFrom(service.list());
    http.expectOne(base).flush([client, { ...client, id: 'invalide' }, { ...client, id: undefined }]);
    expect(await result).toHaveLength(3);

    const invalid = firstValueFrom(service.list());
    http.expectOne(base).flush([{ ...client, codePostal: 1234 }]);
    await expect(invalid).rejects.toMatchObject({ code: 'invalid-response' });
    http.verify();
  });

  it('refuse un identifiant invalide sans requête', async () => {
    await expect(firstValueFrom(service.get('invalide'))).rejects.toMatchObject({ code: 'invalid-response' });
    http.expectNone(`${base}/invalide`);
    http.verify();
  });

  it('exige le statut et une fiche complète avec identifiant pour une écriture', async () => {
    const { id: _id, ...payload } = client;
    const missingId = firstValueFrom(service.create(payload));
    http.expectOne(base).flush({ ...client, id: undefined }, { status: 201, statusText: 'Created' });
    await expect(missingId).rejects.toMatchObject({ code: 'unknown-write' });

    const wrongStatus = firstValueFrom(service.create(payload));
    http.expectOne(base).flush(client, { status: 200, statusText: 'OK' });
    await expect(wrongStatus).rejects.toMatchObject({ code: 'unknown-write' });
    http.verify();
  });

  it('utilise les six opérations et leurs corps et statuts contractuels', async () => {
    const detail = firstValueFrom(service.get(id));
    http.expectOne({ method: 'GET', url: `${base}/${id}` }).flush(client);
    expect(await detail).toEqual(client);

    const { id: _id, ...payload } = client;
    const created = firstValueFrom(service.create({ ...payload, ligne2: '' }));
    const createRequest = http.expectOne({ method: 'POST', url: base });
    expect(createRequest.request.body).toEqual(payload);
    createRequest.flush(client, { status: 201, statusText: 'Created' });
    expect(await created).toEqual(client);

    const address = { ligne1: '12 rue A', ligne2: '', codePostal: '01234', ville: 'Paris' };
    const updatedAddress = firstValueFrom(service.updateAddress(id, address));
    const addressRequest = http.expectOne({ method: 'PUT', url: `${base}/${id}/adresse` });
    expect(addressRequest.request.body).toEqual({ ligne1: '12 rue A', codePostal: '01234', ville: 'Paris' });
    addressRequest.flush(client);
    expect(await updatedAddress).toEqual(client);

    const situation = { situationFamiliale: 'MARIE', nombreEnfants: 0 } as const;
    const updatedSituation = firstValueFrom(service.updateSituation(id, situation));
    const situationRequest = http.expectOne({ method: 'PUT', url: `${base}/${id}/situation` });
    expect(situationRequest.request.body).toEqual(situation);
    situationRequest.flush(client);
    expect(await updatedSituation).toEqual(client);

    const deleted = firstValueFrom(service.delete(id));
    http.expectOne({ method: 'DELETE', url: `${base}/${id}` }).flush(null, { status: 200, statusText: 'OK' });
    await expect(deleted).resolves.toBeUndefined();
    http.verify();
  });

  it('distingue une réponse illisible et un service indisponible', async () => {
    const unavailable = firstValueFrom(service.list());
    http.expectOne(base).flush({}, { status: 503, statusText: 'Unavailable' });
    await expect(unavailable).rejects.toMatchObject({ code: 'unavailable' });
    const mismatch = firstValueFrom(service.get(id));
    http.expectOne(`${base}/${id}`).flush({ ...client, id: '00000000-0000-0000-0000-000000000001' });
    await expect(mismatch).rejects.toMatchObject({ code: 'invalid-response' });
    http.verify();
  });

  it.each([
    [400, 'validation'], [401, 'access'], [403, 'access'], [404, 'not-found'],
    [409, 'conflict'], [422, 'address-rejected'],
  ])('distingue le refus HTTP %i', async (status, code) => {
    const result = firstValueFrom(service.get(id));
    http.expectOne(`${base}/${id}`).flush({}, { status, statusText: 'Error' });
    await expect(result).rejects.toMatchObject({ code });
    http.verify();
  });

  it('ne présume pas le résultat d’une écriture en erreur serveur', async () => {
    const result = firstValueFrom(service.delete(id));
    http.expectOne(`${base}/${id}`).flush({}, { status: 500, statusText: 'Error' });
    await expect(result).rejects.toBeInstanceOf(ClientError);
    await expect(result).rejects.toMatchObject({ code: 'unknown-write' });
    http.verify();
  });
});
