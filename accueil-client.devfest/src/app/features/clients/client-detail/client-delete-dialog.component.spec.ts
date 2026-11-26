import { TestBed } from '@angular/core/testing';
import { Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Client } from '../client.model';
import { ClientError, ClientService } from '../client.service';
import { ClientDeleteDialogComponent } from './client-delete-dialog.component';

const client: Client = {
  id: '00000000-0000-4000-8000-000000000001', nom: 'Durand', prenom: 'Anne',
  ligne1: '12 rue A', codePostal: '01234', ville: 'Paris',
  situationFamiliale: 'MARIE', nombreEnfants: 2,
};

describe('confirmation de suppression', () => {
  const remove = vi.fn();
  beforeEach(() => {
    remove.mockReset();
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: vi.fn() });
    Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: vi.fn() });
    TestBed.configureTestingModule({
      imports: [ClientDeleteDialogComponent],
      providers: [{ provide: ClientService, useValue: { delete: remove } }],
    });
  });

  it('identifie le client et annule sans requête', () => {
    const fixture = TestBed.createComponent(ClientDeleteDialogComponent);
    fixture.componentRef.setInput('client', client);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Durand Anne');
    expect(fixture.nativeElement.textContent).toContain('irréversible');
    fixture.componentInstance.cancel();
    expect(remove).not.toHaveBeenCalled();
    fixture.destroy();
  });

  it('attend la confirmation et empêche le double envoi', () => {
    const response = new Subject<void>();
    remove.mockReturnValue(response);
    const fixture = TestBed.createComponent(ClientDeleteDialogComponent);
    fixture.componentRef.setInput('client', client);
    fixture.detectChanges();
    const deleted = vi.spyOn(fixture.componentInstance.deleted, 'emit');
    fixture.componentInstance.submit();
    fixture.componentInstance.submit();
    expect(remove).toHaveBeenCalledOnce();
    expect(deleted).not.toHaveBeenCalled();
    response.next();
    expect(deleted).toHaveBeenCalledOnce();
    fixture.destroy();
  });

  it.each(['not-found', 'unknown-write'] as const)('ne présente pas de succès après %s', (code) => {
    remove.mockReturnValue(throwError(() => new ClientError(code)));
    const fixture = TestBed.createComponent(ClientDeleteDialogComponent);
    fixture.componentRef.setInput('client', client);
    fixture.detectChanges();
    const deleted = vi.spyOn(fixture.componentInstance.deleted, 'emit');
    fixture.componentInstance.submit();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    if (code === 'unknown-write') expect(fixture.nativeElement.textContent).toContain('consulter');
    expect(deleted).not.toHaveBeenCalled();
    fixture.destroy();
  });
});
