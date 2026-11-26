import { TestBed } from '@angular/core/testing';
import { Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Client } from '../client.model';
import { ClientError, ClientService } from '../client.service';
import { ClientAddressDialogComponent } from './client-address-dialog.component';

const client: Client = {
  id: '00000000-0000-4000-8000-000000000001', nom: 'Durand', prenom: 'Anne',
  ligne1: '12 rue A', ligne2: 'Batiment A', codePostal: '01234', ville: 'Paris',
  situationFamiliale: 'MARIE', nombreEnfants: 0,
};

describe('modification de l’adresse', () => {
  const updateAddress = vi.fn();
  beforeEach(() => {
    updateAddress.mockReset();
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: vi.fn() });
    Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: vi.fn() });
    TestBed.configureTestingModule({
      imports: [ClientAddressDialogComponent],
      providers: [{ provide: ClientService, useValue: { updateAddress } }],
    });
  });

  it('préremplit les champs, supprime la ligne 2 et empêche un second envoi', () => {
    const response = new Subject<Client>();
    updateAddress.mockReturnValue(response);
    const fixture = TestBed.createComponent(ClientAddressDialogComponent);
    fixture.componentRef.setInput('client', client);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    expect(component.form.controls.ligne2.value).toBe('Batiment A');
    component.form.controls.ligne2.setValue('');
    component.submit();
    component.submit();
    expect(updateAddress).toHaveBeenCalledTimes(1);
    expect(updateAddress).toHaveBeenCalledWith(client.id, {
      ligne1: '12 rue A', codePostal: '01234', ville: 'Paris',
    });
    const saved = vi.spyOn(component.saved, 'emit');
    response.next({ ...client, ligne2: undefined });
    expect(saved).toHaveBeenCalledOnce();
    fixture.destroy();
  });

  it.each([
    ['address-rejected', 'code postal'],
    ['unknown-write', 'consulter'],
    ['not-found', 'introuvable'],
  ] as const)('conserve la saisie après %s', (code, message) => {
    updateAddress.mockReturnValue(throwError(() => new ClientError(code)));
    const fixture = TestBed.createComponent(ClientAddressDialogComponent);
    fixture.componentRef.setInput('client', client);
    fixture.detectChanges();
    fixture.componentInstance.form.controls.ligne1.setValue('13 rue B');
    const saved = vi.spyOn(fixture.componentInstance.saved, 'emit');
    fixture.componentInstance.submit();
    fixture.detectChanges();
    expect(fixture.componentInstance.form.controls.ligne1.value).toBe('13 rue B');
    expect(fixture.nativeElement.textContent.toLowerCase()).toContain(message);
    expect(saved).not.toHaveBeenCalled();
    fixture.destroy();
  });
});
