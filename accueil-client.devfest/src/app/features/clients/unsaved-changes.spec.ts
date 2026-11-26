import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it, vi } from 'vitest';
import { ClientCreateComponent } from './client-create/client-create.component';
import { ClientService } from './client.service';
import { UnsavedChanges, unsavedChangesGuard } from './unsaved-changes';

@Component({ template: '' })
class HomeComponent {}

describe('protection des modifications', () => {
  it('compare les valeurs actuelles à l’état initial ou enregistré', () => {
    const form = new FormGroup({ nom: new FormControl('Anne', { nonNullable: true }) });
    const changes = new UnsavedChanges(form);
    expect(changes.hasChanges()).toBe(false);
    form.controls.nom.setValue('Louise');
    expect(changes.hasChanges()).toBe(true);
    form.controls.nom.setValue('Anne');
    expect(changes.hasChanges()).toBe(false);
    form.controls.nom.setValue('Louise');
    changes.markSaved();
    expect(changes.hasChanges()).toBe(false);
    changes.destroy();
  });

  it('demande confirmation seulement si nécessaire et gère beforeunload', () => {
    const form = new FormGroup({ nom: new FormControl('', { nonNullable: true }) });
    const add = vi.spyOn(window, 'addEventListener');
    const remove = vi.spyOn(window, 'removeEventListener');
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const changes = new UnsavedChanges(form);
    expect(changes.confirmLeave()).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
    form.controls.nom.setValue('Anne');
    expect(add).toHaveBeenCalledWith('beforeunload', expect.any(Function));
    expect(changes.confirmLeave()).toBe(false);
    expect(form.controls.nom.value).toBe('Anne');
    confirm.mockReturnValue(true);
    expect(changes.confirmLeave()).toBe(true);
    form.controls.nom.setValue('');
    expect(remove).toHaveBeenCalledWith('beforeunload', expect.any(Function));
    changes.destroy();
    add.mockRestore(); remove.mockRestore(); confirm.mockRestore();
  });

  it('conserve le formulaire si la navigation est refusée et quitte si elle est acceptée', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: HomeComponent },
          { path: 'nouveau', component: ClientCreateComponent, canDeactivate: [unsavedChangesGuard] },
        ]),
        { provide: ClientService, useValue: { create: vi.fn() } },
      ],
    });
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/nouveau', ClientCreateComponent);
    component.form.controls.nom.setValue('Anne');
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    await harness.navigateByUrl('/');
    expect(TestBed.inject(Router).url).toBe('/nouveau');
    expect(component.form.controls.nom.value).toBe('Anne');
    confirm.mockReturnValue(true);
    await harness.navigateByUrl('/');
    expect(TestBed.inject(Router).url).toBe('/');
    confirm.mockRestore();
  });
});
