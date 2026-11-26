import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Client } from '../client.model';
import { ClientError, ClientService } from '../client.service';
import { ClientCreateComponent } from './client-create.component';

const client: Client = {
  id: '00000000-0000-4000-8000-000000000001', nom: 'Durand', prenom: 'Anne',
  ligne1: '12 rue A', codePostal: '01234', ville: 'Paris',
  situationFamiliale: 'MARIE', nombreEnfants: 0,
};

describe('création de client', () => {
  const create = vi.fn();
  beforeEach(() => {
    create.mockReset();
    TestBed.configureTestingModule({
      imports: [ClientCreateComponent],
      providers: [provideRouter([]), { provide: ClientService, useValue: { create } }],
    });
  });

  it('initialise zéro enfant et bloque les saisies invalides', () => {
    const fixture = TestBed.createComponent(ClientCreateComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    expect(component.form.controls.nombreEnfants.value).toBe(0);
    component.submit();
    expect(create).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('button[type="submit"]').disabled).toBe(true);
  });

  it('empêche la double soumission et navigue uniquement après confirmation', () => {
    const response = new Subject<Client>();
    create.mockReturnValue(response);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(ClientCreateComponent);
    const component = fixture.componentInstance;
    const { id: _id, ...payload } = client;
    component.form.setValue({ ...payload, ligne2: '' });
    component.submit();
    component.submit();
    expect(create).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
    response.next(client);
    response.complete();
    expect(navigate).toHaveBeenCalled();
    fixture.destroy();
  });

  it.each(['validation', 'unknown-write'] as const)('conserve la saisie après %s', (code) => {
    create.mockReturnValue(throwError(() => new ClientError(code)));
    const fixture = TestBed.createComponent(ClientCreateComponent);
    const component = fixture.componentInstance;
    const { id: _id, ...payload } = client;
    component.form.setValue({ ...payload, ligne2: '' });
    component.submit();
    fixture.detectChanges();
    expect(component.form.controls.nom.value).toBe('Durand');
    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    if (code === 'unknown-write') expect(fixture.nativeElement.textContent).toContain('consulter');
    fixture.destroy();
  });

  it('signale une réponse de création sans identifiant sans naviguer', () => {
    create.mockReturnValue(of({ ...client, id: undefined }));
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(ClientCreateComponent);
    const { id: _id, ...payload } = client;
    fixture.componentInstance.form.setValue({ ...payload, ligne2: '' });
    fixture.componentInstance.submit();
    fixture.detectChanges();
    expect(navigate).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('consulter');
    expect(fixture.componentInstance.form.controls.nom.value).toBe('Durand');
    fixture.destroy();
  });
});
