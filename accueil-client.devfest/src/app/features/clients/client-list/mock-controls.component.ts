import { Component, DestroyRef, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ClientMockService, MockOperation, MockScenario, MOCK_SCENARIOS } from '../client-mock.service';
import { clientErrorMessage } from '../client-messages';

const OPERATIONS: { value: MockOperation; label: string }[] = [
  { value: 'list', label: 'Liste' },
  { value: 'get', label: 'Détail' },
  { value: 'create', label: 'Création' },
  { value: 'updateAddress', label: 'Modification de l’adresse' },
  { value: 'updateSituation', label: 'Modification de la situation' },
  { value: 'delete', label: 'Suppression' },
];

const SCENARIO_LABELS: Record<MockScenario, string> = {
  validation: 'Validation (400)',
  access: 'Accès refusé (401/403)',
  'not-found': 'Client introuvable (404)',
  conflict: 'Conflit (409)',
  'address-rejected': 'Adresse refusée (422)',
  unavailable: 'Service indisponible',
  'invalid-response': 'Réponse inexploitable',
  'unknown-write': 'Résultat inconnu',
  incomplete: 'Réponse incomplète',
  storage: 'Erreur de stockage',
};

@Component({
  selector: 'app-mock-controls',
  imports: [ReactiveFormsModule],
  templateUrl: './mock-controls.component.html',
  styleUrl: './mock-controls.component.css',
})
export class MockControlsComponent {
  private readonly mock = inject(ClientMockService);
  private readonly destroyRef = inject(DestroyRef);
  readonly refresh = output<void>();
  readonly operations = OPERATIONS;
  readonly labels = SCENARIO_LABELS;
  readonly operation = new FormControl<MockOperation>('list', { nonNullable: true });
  readonly scenario = new FormControl<MockScenario>('validation', { nonNullable: true });
  readonly scenarios = signal(MOCK_SCENARIOS.list);
  readonly message = signal('');
  readonly error = signal('');

  constructor() {
    this.operation.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((operation) => {
      const scenarios = MOCK_SCENARIOS[operation];
      this.scenarios.set(scenarios);
      this.scenario.setValue(scenarios[0]);
    });
  }

  arm(): void {
    this.error.set('');
    this.message.set('');
    try {
      this.mock.arm(this.operation.value, this.scenario.value);
      this.message.set('Le scénario sera utilisé une fois lors de la prochaine opération choisie.');
    } catch (error: unknown) {
      this.error.set(clientErrorMessage(error));
    }
  }

  reset(): void {
    this.error.set('');
    this.message.set('');
    try {
      this.mock.reset();
      this.message.set('Jeu simulé et scénario réinitialisés.');
      this.refresh.emit();
    } catch (error: unknown) {
      this.error.set(clientErrorMessage(error));
    }
  }
}
