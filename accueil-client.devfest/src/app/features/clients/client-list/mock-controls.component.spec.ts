import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DATA_SOURCE_CONFIG } from '../../../data-source.types';
import { ClientMockService } from '../client-mock.service';
import { ClientService } from '../client.service';
import { ClientListComponent } from './client-list.component';
import { MockControlsComponent } from './mock-controls.component';

describe('commandes du mode simulé', () => {
  const mock = { arm: vi.fn(), reset: vi.fn() };
  beforeEach(() => {
    mock.arm.mockReset();
    mock.reset.mockReset();
    TestBed.configureTestingModule({
      imports: [MockControlsComponent],
      providers: [{ provide: ClientMockService, useValue: mock }],
    });
  });

  it('limite les erreurs à celles applicables et arme le scénario choisi', () => {
    const fixture = TestBed.createComponent(MockControlsComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.operation.setValue('updateAddress');
    component.scenario.setValue('address-rejected');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Adresse refusée');
    component.arm();
    expect(mock.arm).toHaveBeenCalledWith('updateAddress', 'address-rejected');
    expect(fixture.componentInstance.message()).toContain('prochaine');
  });

  it('réinitialise le jeu et actualise la liste, ou signale une erreur de stockage', () => {
    const fixture = TestBed.createComponent(MockControlsComponent);
    fixture.detectChanges();
    const refresh = vi.spyOn(fixture.componentInstance.refresh, 'emit');
    fixture.componentInstance.reset();
    expect(mock.reset).toHaveBeenCalledOnce();
    expect(refresh).toHaveBeenCalledOnce();
    mock.reset.mockImplementation(() => { throw new Error('storage'); });
    fixture.componentInstance.reset();
    expect(fixture.componentInstance.error()).toBeTruthy();
    expect(refresh).toHaveBeenCalledOnce();
  });
});

describe('visibilité des commandes', () => {
  it('ne montre aucune commande en mode réel', () => {
    TestBed.configureTestingModule({
      imports: [ClientListComponent],
      providers: [
        provideRouter([]), { provide: ClientService, useValue: { list: () => of([]) } },
        { provide: DATA_SOURCE_CONFIG, useValue: { mode: 'real', apiBaseUrl: 'http://localhost:8080' } },
      ],
    });
    const fixture = TestBed.createComponent(ClientListComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-mock-controls')).toBeNull();
  });

  it('présente les commandes en mode simulé', () => {
    TestBed.configureTestingModule({
      imports: [ClientListComponent],
      providers: [
        provideRouter([]), { provide: ClientService, useValue: { list: () => of([]) } },
        { provide: ClientMockService, useValue: { arm: vi.fn(), reset: vi.fn() } },
        { provide: DATA_SOURCE_CONFIG, useValue: { mode: 'mock' } },
      ],
    });
    const fixture = TestBed.createComponent(ClientListComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-mock-controls')).not.toBeNull();
  });
});
