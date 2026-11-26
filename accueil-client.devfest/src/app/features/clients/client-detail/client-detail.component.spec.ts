import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Client } from '../client.model';
import { ClientError, ClientService } from '../client.service';
import { ClientDetailComponent } from './client-detail.component';

const client: Client = {
  id: '00000000-0000-4000-8000-000000000001', nom: 'Durand', prenom: 'Anne',
  ligne1: '12 rue A', codePostal: '01234', ville: 'Paris',
  situationFamiliale: 'MARIE', nombreEnfants: 0,
};

describe('fiche client', () => {
  const get = vi.fn();
  const updateAddress = vi.fn();
  beforeEach(() => {
    get.mockReset();
    updateAddress.mockReset();
    TestBed.configureTestingModule({
      imports: [ClientDetailComponent],
      providers: [
        provideRouter([]), { provide: ClientService, useValue: { get, updateAddress } },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => client.id } } } },
      ],
    });
  });

  it('présente la fiche complète et explique la modification du nom désactivée', () => {
    get.mockReturnValue(of(client));
    const fixture = TestBed.createComponent(ClientDetailComponent);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    for (const value of ['Durand', 'Anne', 'DA', '12 rue A', '01234', 'Paris', 'MARIE', '0']) {
      expect(element.textContent).toContain(value);
    }
    expect(element.textContent).toContain('Retour à la liste');
    expect(element.querySelector('button[disabled]')?.textContent).toContain('Modifier le nom');
    expect(element.textContent).not.toContain('undefined');
  });

  it('affiche la deuxième ligne lorsqu’elle est présente', () => {
    get.mockReturnValue(of({ ...client, ligne2: 'Batiment A' }));
    const fixture = TestBed.createComponent(ClientDetailComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Batiment A');
  });

  it('actualise la fiche uniquement à réception de l’adresse confirmée', () => {
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: vi.fn() });
    Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: vi.fn() });
    get.mockReturnValue(of(client));
    const response = new Subject<Client>();
    updateAddress.mockReturnValue(response);
    const fixture = TestBed.createComponent(ClientDetailComponent);
    fixture.detectChanges();
    fixture.componentInstance.edit.set('address');
    fixture.detectChanges();
    const dialog = fixture.nativeElement.querySelector('app-client-address-dialog input');
    dialog.value = '13 rue B';
    dialog.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    fixture.nativeElement.querySelector('app-client-address-dialog form').dispatchEvent(new Event('submit'));
    expect(fixture.componentInstance.client()?.ligne1).toBe('12 rue A');
    response.next({ ...client, ligne1: '13 rue B' });
    fixture.detectChanges();
    expect(fixture.componentInstance.client()?.ligne1).toBe('13 rue B');
    expect(fixture.componentInstance.edit()).toBeNull();
    fixture.destroy();
  });

  it.each([
    ['not-found', 'introuvable'],
    ['invalid-response', 'inexploitable'],
  ] as const)('présente l’erreur %s sans fiche vide', (code, message) => {
    get.mockReturnValue(throwError(() => new ClientError(code)));
    const fixture = TestBed.createComponent(ClientDetailComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(message);
    expect(fixture.nativeElement.textContent).toContain('Retour à la liste');
    expect(fixture.nativeElement.textContent).not.toContain('Modifier le nom');
  });
});
