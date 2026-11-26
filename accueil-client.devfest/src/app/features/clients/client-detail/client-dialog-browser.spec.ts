import { OutputEmitterRef, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Client } from '../client.model';
import { ClientService } from '../client.service';
import { ClientAddressDialogComponent } from './client-address-dialog.component';
import { ClientDeleteDialogComponent } from './client-delete-dialog.component';
import { ClientSituationDialogComponent } from './client-situation-dialog.component';

const client: Client = {
  id: '00000000-0000-4000-8000-000000000001', nom: 'Durand', prenom: 'Anne',
  ligne1: '12 rue A', codePostal: '01234', ville: 'Paris',
  situationFamiliale: 'MARIE', nombreEnfants: 2,
};

describe.skipIf(typeof HTMLDialogElement.prototype.showModal !== 'function')('focus des modales natives', () => {
  async function checkDialog<T extends { closed: OutputEmitterRef<void>; cancel(): void }>(
    component: Type<T>, initialSelector: string,
  ): Promise<void> {
    const { userEvent } = await import('vitest/browser');
    TestBed.configureTestingModule({
      imports: [component],
      providers: [{ provide: ClientService, useValue: {} }],
    });
    const trigger = document.createElement('button');
    trigger.textContent = 'Ouvrir';
    document.body.append(trigger);
    trigger.focus();
    const fixture = TestBed.createComponent(component);
    fixture.componentRef.setInput('client', client);
    fixture.detectChanges();
    const dialog: HTMLDialogElement | null = fixture.nativeElement.querySelector('dialog');
    expect(dialog?.open).toBe(true);
    expect(document.activeElement).toBe(dialog?.querySelector(initialSelector));
    await userEvent.tab({ shift: true });
    expect(dialog?.contains(document.activeElement)).toBe(true);
    for (let index = 0; index < 8; index++) {
      await userEvent.tab();
      expect(dialog?.contains(document.activeElement)).toBe(true);
    }
    fixture.componentInstance.cancel();
    expect(dialog?.open).toBe(false);
    expect(document.activeElement).toBe(trigger);
    fixture.destroy();
    trigger.remove();
  }

  it('confine et restitue le focus pour l’adresse', async () => {
    await checkDialog(ClientAddressDialogComponent, '#edit-ligne1');
  });

  it('confine et restitue le focus pour la situation', async () => {
    await checkDialog(ClientSituationDialogComponent, '#edit-situation');
  });

  it('confine et restitue le focus pour la suppression', async () => {
    await checkDialog(ClientDeleteDialogComponent, 'button[autofocus]');
  });
});
