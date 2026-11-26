import { TestBed } from '@angular/core/testing';
import { OutputEmitterRef, Type } from '@angular/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Client } from '../client.model';
import { ClientService } from '../client.service';
import { ClientAddressDialogComponent } from './client-address-dialog.component';
import { ClientSituationDialogComponent } from './client-situation-dialog.component';

const client: Client = {
  id: '00000000-0000-4000-8000-000000000001', nom: 'Durand', prenom: 'Anne',
  ligne1: '12 rue A', codePostal: '01234', ville: 'Paris',
  situationFamiliale: 'MARIE', nombreEnfants: 2,
};

describe('accessibilité des fenêtres de modification', () => {
  beforeEach(() => {
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: vi.fn() });
    Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: vi.fn() });
    TestBed.configureTestingModule({
      imports: [ClientAddressDialogComponent, ClientSituationDialogComponent],
      providers: [{ provide: ClientService, useValue: {} }],
    });
  });

  function verifyDialog<T extends { closed: OutputEmitterRef<void>; cancel(): void }>(
    componentType: Type<T>, change: (component: T) => void,
  ): void {
    const fixture = TestBed.createComponent(componentType);
    fixture.componentRef.setInput('client', client);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const dialog = element.querySelector('dialog');
    expect(dialog?.showModal).toHaveBeenCalledOnce();
    expect(dialog?.getAttribute('aria-labelledby')).toBeTruthy();
    expect(dialog?.querySelector('[autofocus]')).not.toBeNull();
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const closed = vi.spyOn(fixture.componentInstance.closed, 'emit');
    change(fixture.componentInstance);
    fixture.componentInstance.cancel();
    expect(confirm).toHaveBeenCalledOnce();
    expect(closed).not.toHaveBeenCalled();
    confirm.mockReturnValue(true);
    fixture.componentInstance.cancel();
    expect(closed).toHaveBeenCalledOnce();
    confirm.mockRestore();
    fixture.destroy();
  }

  it('protège la fenêtre d’adresse', () => {
    verifyDialog(ClientAddressDialogComponent, (component) => component.form.controls.ligne1.setValue('13 rue B'));
  });

  it('protège la fenêtre de situation', () => {
    verifyDialog(ClientSituationDialogComponent, (component) => component.form.controls.nombreEnfants.setValue(3));
  });
});
