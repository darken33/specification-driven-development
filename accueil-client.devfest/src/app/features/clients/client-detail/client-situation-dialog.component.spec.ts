import { TestBed } from '@angular/core/testing';
import { Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Client } from '../client.model';
import { ClientError, ClientService } from '../client.service';
import { ClientSituationDialogComponent } from './client-situation-dialog.component';

const client: Client = {
  id: '00000000-0000-4000-8000-000000000001', nom: 'Durand', prenom: 'Anne',
  ligne1: '12 rue A', codePostal: '01234', ville: 'Paris',
  situationFamiliale: 'MARIE', nombreEnfants: 2,
};

describe('modification de la situation', () => {
  const updateSituation = vi.fn();
  beforeEach(() => {
    updateSituation.mockReset();
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: vi.fn() });
    Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: vi.fn() });
    TestBed.configureTestingModule({
      imports: [ClientSituationDialogComponent],
      providers: [{ provide: ClientService, useValue: { updateSituation } }],
    });
  });

  it('préremplit, valide les bornes et transmet les deux champs ensemble', () => {
    const response = new Subject<Client>();
    updateSituation.mockReturnValue(response);
    const fixture = TestBed.createComponent(ClientSituationDialogComponent);
    fixture.componentRef.setInput('client', client);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    expect(component.form.controls.nombreEnfants.value).toBe(2);
    component.form.controls.nombreEnfants.setValue(21);
    component.submit();
    expect(updateSituation).not.toHaveBeenCalled();
    component.form.setValue({ situationFamiliale: 'PACSE', nombreEnfants: 20 });
    component.submit();
    component.submit();
    expect(updateSituation).toHaveBeenCalledOnce();
    expect(updateSituation).toHaveBeenCalledWith(client.id, { situationFamiliale: 'PACSE', nombreEnfants: 20 });
    response.next({ ...client, situationFamiliale: 'PACSE', nombreEnfants: 20 });
    fixture.destroy();
  });

  it('conserve les valeurs et ne signale pas de succès après un refus', () => {
    updateSituation.mockReturnValue(throwError(() => new ClientError('validation')));
    const fixture = TestBed.createComponent(ClientSituationDialogComponent);
    fixture.componentRef.setInput('client', client);
    fixture.detectChanges();
    fixture.componentInstance.form.controls.nombreEnfants.setValue(0);
    const saved = vi.spyOn(fixture.componentInstance.saved, 'emit');
    fixture.componentInstance.submit();
    fixture.detectChanges();
    expect(fixture.componentInstance.form.controls.nombreEnfants.value).toBe(0);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    expect(saved).not.toHaveBeenCalled();
    fixture.destroy();
  });
});
