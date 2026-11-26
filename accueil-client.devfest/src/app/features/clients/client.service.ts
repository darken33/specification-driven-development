import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { inject, Injectable, InjectionToken } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { Adresse, Client, ClientCreate, Situation } from './client.model';
import { decodeClient, isUsableId, prepareAddress } from './client-validation';

export type ClientErrorCode =
  | 'validation' | 'access' | 'not-found' | 'conflict' | 'address-rejected'
  | 'unavailable' | 'invalid-response' | 'unknown-write' | 'storage';

export class ClientError extends Error {
  constructor(readonly code: ClientErrorCode) {
    super(code);
    this.name = 'ClientError';
  }
}

export abstract class ClientService {
  abstract list(): Observable<Client[]>;
  abstract get(id: string): Observable<Client>;
  abstract create(client: ClientCreate): Observable<Client>;
  abstract updateAddress(id: string, address: Adresse): Observable<Client>;
  abstract updateSituation(id: string, situation: Situation): Observable<Client>;
  abstract delete(id: string): Observable<void>;
}

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL');

@Injectable()
export class HttpClientService extends ClientService {
  private readonly http = inject(HttpClient);
  private readonly root = `${inject(API_BASE_URL).replace(/\/+$/, '')}/v1/connaissance-clients`;

  list(): Observable<Client[]> {
    return this.http.get<unknown>(this.root, { observe: 'response' }).pipe(
      map((response) => {
        if (response.status !== 200 || !Array.isArray(response.body)) {
          throw new ClientError('invalid-response');
        }
        return response.body.map((item: unknown) => {
          const client = decodeClient(item);
          if (!client) throw new ClientError('invalid-response');
          return client;
        });
      }),
      catchError((error: unknown) => this.handleError(error, false)),
    );
  }

  get(id: string): Observable<Client> {
    if (!isUsableId(id)) return throwError(() => new ClientError('invalid-response'));
    return this.http.get<unknown>(`${this.root}/${id}`, { observe: 'response' }).pipe(
      map((response) => this.decodeResponse(response, 200, false, id)),
      catchError((error: unknown) => this.handleError(error, false)),
    );
  }

  create(client: ClientCreate): Observable<Client> {
    const body = { ...client, ...prepareAddress(client) };
    if (body.ligne2 === '') delete body.ligne2;
    return this.http.post<unknown>(this.root, body, { observe: 'response' }).pipe(
      map((response) => this.decodeResponse(response, 201, true)),
      catchError((error: unknown) => this.handleError(error, true)),
    );
  }

  updateAddress(id: string, address: Adresse): Observable<Client> {
    if (!isUsableId(id)) return throwError(() => new ClientError('invalid-response'));
    return this.http.put<unknown>(`${this.root}/${id}/adresse`, prepareAddress(address), { observe: 'response' }).pipe(
      map((response) => this.decodeResponse(response, 200, true, id)),
      catchError((error: unknown) => this.handleError(error, true)),
    );
  }

  updateSituation(id: string, situation: Situation): Observable<Client> {
    if (!isUsableId(id)) return throwError(() => new ClientError('invalid-response'));
    return this.http.put<unknown>(`${this.root}/${id}/situation`, situation, { observe: 'response' }).pipe(
      map((response) => this.decodeResponse(response, 200, true, id)),
      catchError((error: unknown) => this.handleError(error, true)),
    );
  }

  delete(id: string): Observable<void> {
    if (!isUsableId(id)) return throwError(() => new ClientError('invalid-response'));
    return this.http.delete<unknown>(`${this.root}/${id}`, { observe: 'response' }).pipe(
      map((response) => {
        if (response.status !== 200) throw new ClientError('unknown-write');
      }),
      catchError((error: unknown) => this.handleError(error, true)),
    );
  }

  private decodeResponse(response: HttpResponse<unknown>, status: number, write: boolean, id?: string): Client {
    const client = decodeClient(response.body);
    if (response.status !== status || !client || !isUsableId(client.id) ||
        (id !== undefined && client.id.toLowerCase() !== id.toLowerCase())) {
      throw new ClientError(write ? 'unknown-write' : 'invalid-response');
    }
    return client;
  }

  private handleError(error: unknown, write: boolean): Observable<never> {
    if (error instanceof ClientError) return throwError(() => error);
    if (!(error instanceof HttpErrorResponse)) return throwError(() => error);
    if (error.status >= 200 && error.status < 300) {
      return throwError(() => new ClientError(write ? 'unknown-write' : 'invalid-response'));
    }
    let code: ClientErrorCode;
    switch (error.status) {
      case 400: code = 'validation'; break;
      case 401:
      case 403: code = 'access'; break;
      case 404: code = 'not-found'; break;
      case 409: code = 'conflict'; break;
      case 422: code = 'address-rejected'; break;
      default: code = write ? 'unknown-write' : 'unavailable';
    }
    return throwError(() => new ClientError(code));
  }
}
