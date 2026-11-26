import { AfterViewInit, Component, DestroyRef, ElementRef, inject, input, OnDestroy, OnInit, output, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Client, SITUATIONS, SituationFamiliale } from '../client.model';
import { clientErrorMessage } from '../client-messages';
import { formRule, isChildCount, isSituation, isUsableId } from '../client-validation';
import { ClientError, ClientService } from '../client.service';
import { UnsavedChanges } from '../unsaved-changes';
import { trapDialogFocus } from './client-dialog-focus';

@Component({
  selector: 'app-client-situation-dialog',
  imports: [ReactiveFormsModule],
  templateUrl: './client-situation-dialog.component.html',
  styleUrl: './client-dialog.css',
})
export class ClientSituationDialogComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly client = input.required<Client>();
  readonly saved = output<Client>();
  readonly closed = output<void>();
  readonly verify = output<void>();
  readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  readonly situations = SITUATIONS;
  private readonly service = inject(ClientService);
  private readonly destroyRef = inject(DestroyRef);
  private changes?: UnsavedChanges;
  readonly saving = signal(false);
  readonly error = signal('');
  readonly uncertain = signal(false);
  readonly trapFocus = trapDialogFocus;
  readonly form = new FormGroup({
    situationFamiliale: new FormControl<SituationFamiliale>('CELIBATAIRE', { nonNullable: true, validators: formRule(isSituation) }),
    nombreEnfants: new FormControl<number | null>(0, { validators: formRule(isChildCount) }),
  });

  ngOnInit(): void {
    const client = this.client();
    this.form.setValue({ situationFamiliale: client.situationFamiliale, nombreEnfants: client.nombreEnfants });
    this.changes = new UnsavedChanges(this.form);
  }

  ngAfterViewInit(): void {
    this.dialog().nativeElement.showModal();
  }

  ngOnDestroy(): void {
    this.changes?.destroy();
  }

  canLeave(): boolean {
    return !this.saving() && (this.changes?.confirmLeave() ?? true);
  }

  cancel(): void {
    if (!this.canLeave()) return;
    this.dialog().nativeElement.close();
    this.closed.emit();
  }

  consult(): void {
    if (!this.canLeave()) return;
    this.dialog().nativeElement.close();
    this.closed.emit();
    this.verify.emit();
  }

  onCancel(event: Event): void {
    event.preventDefault();
    this.cancel();
  }

  submit(): void {
    if (this.saving()) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const id = this.client().id;
    const value = this.form.getRawValue();
    if (!isUsableId(id) || !isSituation(value.situationFamiliale) || !isChildCount(value.nombreEnfants)) {
      this.error.set('La fiche ou les données fournies sont invalides.');
      return;
    }
    this.saving.set(true);
    this.error.set('');
    this.uncertain.set(false);
    this.service.updateSituation(id, { situationFamiliale: value.situationFamiliale, nombreEnfants: value.nombreEnfants })
      .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: (client) => {
          this.saving.set(false);
          if (!isUsableId(client.id) || client.id.toLowerCase() !== id.toLowerCase()) {
            this.uncertain.set(true);
            this.error.set(clientErrorMessage(new ClientError('unknown-write')));
            return;
          }
          this.changes?.markSaved();
          this.dialog().nativeElement.close();
          this.saved.emit(client);
          this.closed.emit();
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.uncertain.set(error instanceof ClientError && error.code === 'unknown-write');
          this.error.set(clientErrorMessage(error));
        },
      });
  }
}
