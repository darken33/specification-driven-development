import { Injectable } from '@angular/core';
import { defer, Observable, of } from 'rxjs';
import { Adresse, Client, ClientCreate, Situation } from './client.model';
import { decodeClient, isUsableId, prepareAddress } from './client-validation';
import { ClientError, ClientErrorCode, ClientService } from './client.service';

export type MockOperation = 'list' | 'get' | 'create' | 'updateAddress' | 'updateSituation' | 'delete';
export type MockScenario = ClientErrorCode | 'incomplete';
export const MOCK_STORAGE_KEY = 'accueil-client.mock.v1';
export const MOCK_SCENARIOS: Record<MockOperation, readonly MockScenario[]> = {
  list: ['validation', 'access', 'conflict', 'unavailable', 'incomplete'],
  get: ['validation', 'not-found', 'unavailable', 'incomplete'],
  create: ['validation', 'access', 'conflict', 'unavailable', 'incomplete', 'unknown-write'],
  updateAddress: ['validation', 'not-found', 'address-rejected', 'unavailable', 'incomplete', 'unknown-write'],
  updateSituation: ['validation', 'not-found', 'unavailable', 'incomplete', 'unknown-write'],
  delete: ['validation', 'not-found', 'unavailable', 'unknown-write'],
};

interface MockState {
  clients: Client[];
  scenario: { operation: MockOperation; error: MockScenario } | null;
}

const INITIAL_CLIENTS: Client[] = [
  { id: '00000000-0000-4000-8000-000000000001', nom: 'Durand', prenom: 'Anne',
    ligne1: '12 rue des Lilas', ligne2: 'Batiment A', codePostal: '01234', ville: 'Paris',
    situationFamiliale: 'MARIE', nombreEnfants: 2 },
  { id: '00000000-0000-4000-8000-000000000002', nom: 'Martin', prenom: 'Luc',
    ligne1: '25 rue Victor Hugo', codePostal: '33000', ville: 'Bordeaux',
    situationFamiliale: 'CELIBATAIRE', nombreEnfants: 0 },
];

@Injectable()
export class ClientMockService extends ClientService {
  list(): Observable<Client[]> {
    return this.run('list', (state) => state.clients.map((client) => ({ ...client })));
  }

  get(id: string): Observable<Client> {
    return this.run('get', (state) => ({ ...this.find(state, id) }));
  }

  create(input: ClientCreate): Observable<Client> {
    return this.run('create', (state) => {
      const { ligne2: _ligne2, ...rest } = input;
      const data = { ...rest, ...prepareAddress(input) };
      if (!decodeClient(data)) throw new ClientError('validation');
      let id = crypto.randomUUID();
      while (state.clients.some((client) => client.id === id)) id = crypto.randomUUID();
      const client: Client = { ...data, id };
      state.clients.push(client);
      this.write(state);
      return { ...client };
    });
  }

  updateAddress(id: string, address: Adresse): Observable<Client> {
    return this.run('updateAddress', (state) => {
      const current = this.find(state, id);
      const { ligne2: _ligne2, ...withoutLine2 } = current;
      const updated = { ...withoutLine2, ...prepareAddress(address) };
      if (!decodeClient(updated)) throw new ClientError('validation');
      state.clients[state.clients.indexOf(current)] = updated;
      this.write(state);
      return { ...updated };
    });
  }

  updateSituation(id: string, situation: Situation): Observable<Client> {
    return this.run('updateSituation', (state) => {
      const current = this.find(state, id);
      const updated = { ...current, ...situation };
      if (!decodeClient(updated)) throw new ClientError('validation');
      state.clients[state.clients.indexOf(current)] = updated;
      this.write(state);
      return { ...updated };
    });
  }

  delete(id: string): Observable<void> {
    return this.run('delete', (state) => {
      const client = this.find(state, id);
      state.clients.splice(state.clients.indexOf(client), 1);
      this.write(state);
    });
  }

  arm(operation: MockOperation, error: MockScenario): void {
    if (!MOCK_SCENARIOS[operation].includes(error)) throw new ClientError('validation');
    const state = this.read();
    state.scenario = { operation, error };
    this.write(state);
  }

  reset(): void {
    this.write(this.initialState());
  }

  private initialState(): MockState {
    return { clients: INITIAL_CLIENTS.map((client) => ({ ...client })), scenario: null };
  }

  private run<T>(operation: MockOperation, execute: (state: MockState) => T): Observable<T> {
    return defer(() => {
      const state = this.read();
      if (state.scenario?.operation === operation) {
        const scenario = state.scenario.error;
        state.scenario = null;
        this.write(state);
        if (scenario === 'incomplete' && operation === 'list') {
          state.clients = state.clients.map((client, index) => {
            if (index !== 0) return client;
            const { id: _id, ...withoutId } = client;
            return withoutId;
          });
          return of(execute(state));
        }
        const write = operation !== 'list' && operation !== 'get';
        const code = scenario === 'incomplete' ? (write ? 'unknown-write' : 'invalid-response') :
          scenario === 'unavailable' && write ? 'unknown-write' : scenario;
        throw new ClientError(code);
      }
      return of(execute(state));
    });
  }

  private find(state: MockState, id: string): Client {
    if (!isUsableId(id)) throw new ClientError('invalid-response');
    const client = state.clients.find((item) => item.id?.toLowerCase() === id.toLowerCase());
    if (!client) throw new ClientError('not-found');
    return client;
  }

  private read(): MockState {
    let raw: string | null;
    try {
      raw = sessionStorage.getItem(MOCK_STORAGE_KEY);
    } catch {
      throw new ClientError('storage');
    }
    if (raw === null) return this.initialState();
    let value: unknown;
    try {
      value = JSON.parse(raw);
    } catch {
      throw new ClientError('storage');
    }
    if (typeof value !== 'object' || value === null || !('clients' in value) ||
        !Array.isArray(value.clients) || !('scenario' in value)) throw new ClientError('storage');
    const clients: Client[] = [];
    for (const item of value.clients) {
      const client = decodeClient(item);
      if (!client || !isUsableId(client.id) || clients.some((existing) => existing.id === client.id)) {
        throw new ClientError('storage');
      }
      clients.push(client);
    }
    if (value.scenario === null) return { clients, scenario: null };
    const scenario = value.scenario;
    if (typeof scenario !== 'object' || scenario === null ||
        !('operation' in scenario) || !('error' in scenario) ||
        typeof scenario.operation !== 'string' || typeof scenario.error !== 'string') {
      throw new ClientError('storage');
    }
    const operations: MockOperation[] = ['list', 'get', 'create', 'updateAddress', 'updateSituation', 'delete'];
    const operation = operations.find((item) => item === scenario.operation);
    const error = operation && MOCK_SCENARIOS[operation].find((item) => item === scenario.error);
    if (!operation || !error) throw new ClientError('storage');
    return { clients, scenario: { operation, error } };
  }

  private write(state: MockState): void {
    try {
      sessionStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(state));
    } catch {
      throw new ClientError('storage');
    }
  }
}
