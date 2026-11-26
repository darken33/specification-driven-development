import { Component, DestroyRef, inject, OnDestroy, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SITUATIONS, SituationFamiliale } from '../client.model';
import { clientErrorMessage } from '../client-messages';
import { formRule, isAddressLine, isAlpha, isChildCount, isPostalCode, isSituation, isUsableId, prepareAddress } from '../client-validation';
import { ClientError, ClientService } from '../client.service';
import { CanLeaveForm, UnsavedChanges } from '../unsaved-changes';

@Component({
  selector: 'app-client-create',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './client-create.component.html',
  styleUrl: './client-create.component.css',
})
export class ClientCreateComponent implements CanLeaveForm, OnDestroy {
  private readonly service = inject(ClientService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly situations = SITUATIONS;
  readonly loading = signal(false);
  readonly error = signal('');
  readonly uncertain = signal(false);
  readonly form = new FormGroup({
    nom: new FormControl('', { nonNullable: true, validators: formRule(isAlpha) }),
    prenom: new FormControl('', { nonNullable: true, validators: formRule(isAlpha) }),
    ligne1: new FormControl('', { nonNullable: true, validators: formRule(isAddressLine) }),
    ligne2: new FormControl('', { nonNullable: true, validators: formRule((value) => value === '' || isAddressLine(value)) }),
    codePostal: new FormControl('', { nonNullable: true, validators: formRule(isPostalCode) }),
    ville: new FormControl('', { nonNullable: true, validators: formRule(isAlpha) }),
    situationFamiliale: new FormControl<SituationFamiliale | ''>('', { nonNullable: true, validators: formRule(isSituation) }),
    nombreEnfants: new FormControl<number | null>(0, { validators: formRule(isChildCount) }),
  });
  private readonly changes = new UnsavedChanges(this.form);

  canLeave(): boolean {
    return !this.loading() && this.changes.confirmLeave();
  }

  ngOnDestroy(): void {
    this.changes.destroy();
  }

  submit(): void {
    if (this.loading()) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    if (!isSituation(value.situationFamiliale) || !isChildCount(value.nombreEnfants)) {
      this.error.set('Vérifiez la situation familiale et le nombre d’enfants.');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.uncertain.set(false);
    this.service.create({
      nom: value.nom, prenom: value.prenom, ...prepareAddress(value),
      situationFamiliale: value.situationFamiliale, nombreEnfants: value.nombreEnfants,
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (client) => {
        this.loading.set(false);
        if (!isUsableId(client.id)) {
          this.uncertain.set(true);
          this.error.set(clientErrorMessage(new ClientError('unknown-write')));
          return;
        }
        this.changes.markSaved();
        void this.router.navigateByUrl(`/clients/${client.id}`).then((navigated) => {
          if (!navigated) this.error.set('Client enregistré, mais la fiche ne peut pas être ouverte. Consultez la liste.');
        }).catch(() => {
          this.error.set('Client enregistré, mais la fiche ne peut pas être ouverte. Consultez la liste.');
        });
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.uncertain.set(error instanceof ClientError && error.code === 'unknown-write');
        this.error.set(clientErrorMessage(error));
      },
    });
  }
}
