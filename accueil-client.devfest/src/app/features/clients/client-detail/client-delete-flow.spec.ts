import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, Subject } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { routes } from '../../../app.routes';
import { DATA_SOURCE_CONFIG } from '../../../data-source.types';
import { Client } from '../client.model';
import { ClientService } from '../client.service';
import { ClientDetailComponent } from './client-detail.component';

const client: Client = {
  id: '00000000-0000-4000-8000-000000000001', nom: 'Durand', prenom: 'Anne',
  ligne1: '12 rue A', codePostal: '01234', ville: 'Paris',
  situationFamiliale: 'MARIE', nombreEnfants: 0,
};

describe('parcours de suppression', () => {
  it('revient sur une liste actualisée avec message seulement après confirmation', async () => {
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: vi.fn() });
    Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: vi.fn() });
    const response = new Subject<void>();
    const list = vi.fn().mockReturnValue(of([]));
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: DATA_SOURCE_CONFIG, useValue: { mode: 'real', apiBaseUrl: 'http://localhost:8080' } },
        { provide: ClientService, useValue: { get: () => of(client), delete: () => response, list } },
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(`/clients/${client.id}`, ClientDetailComponent);
    harness.routeNativeElement?.querySelector<HTMLButtonElement>('[data-action="delete"]')?.click();
    harness.detectChanges();
    harness.routeNativeElement?.querySelector<HTMLButtonElement>('dialog button[type="submit"]')?.click();
    expect(TestBed.inject(Router).url).toContain('/clients/');
    response.next();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(TestBed.inject(Router).url).toBe('/');
    expect(harness.routeNativeElement?.textContent).toContain('Client supprimé');
    expect(list).toHaveBeenCalledOnce();
  });
});
