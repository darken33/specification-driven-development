import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Client } from '../client.model';
import { ClientError, ClientService } from '../client.service';
import { ClientListComponent } from './client-list.component';
import { DATA_SOURCE_CONFIG } from '../../../data-source.types';

const client: Client = {
  id: '00000000-0000-4000-8000-000000000001', nom: 'Durand', prenom: 'Anne',
  ligne1: '12 rue A', codePostal: '01234', ville: 'Paris',
  situationFamiliale: 'MARIE', nombreEnfants: 0,
};

describe('liste des clients', () => {
  const list = vi.fn();
  beforeEach(() => {
    list.mockReset();
    TestBed.configureTestingModule({
      imports: [ClientListComponent],
      providers: [
        provideRouter([]), { provide: ClientService, useValue: { list } },
        { provide: DATA_SOURCE_CONFIG, useValue: { mode: 'real', apiBaseUrl: 'http://localhost:8080' } },
      ],
    });
  });

  it('affiche le chargement puis les cartes, initiales et identifiants invalides', async () => {
    const response = new Subject<Client[]>();
    list.mockReturnValue(response);
    const fixture = TestBed.createComponent(ClientListComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Chargement');
    response.next([client, { ...client, id: 'invalide' }]);
    response.complete();
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.textContent).toContain('DA');
    expect(element.textContent).toContain('01234');
    expect(element.querySelectorAll('a[href*="00000000"]')).toHaveLength(1);
    expect(element.querySelector('button[disabled]')?.textContent).toContain('Voir le détail');
    expect(element.textContent).toContain('identifiant');
  });

  it('distingue la liste vide et une erreur récupérable', () => {
    list.mockReturnValueOnce(throwError(() => new ClientError('unavailable'))).mockReturnValueOnce(of([]));
    const fixture = TestBed.createComponent(ClientListComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('indisponible');
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    button.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Aucun client');
    expect(fixture.nativeElement.textContent).toContain('Nouveau client');
  });
});
