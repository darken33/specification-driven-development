import { AfterViewInit, Component, DestroyRef, ElementRef, inject, input, OnDestroy, OnInit, output, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Client } from '../client.model';
import { clientErrorMessage } from '../client-messages';
import { formRule, isAddressLine, isAlpha, isPostalCode, isUsableId, prepareAddress } from '../client-validation';
import { ClientError, ClientService } from '../client.service';
import { UnsavedChanges } from '../unsaved-changes';
import { trapDialogFocus } from './client-dialog-focus';

@Component({
  selector: 'app-client-address-dialog',
  imports: [ReactiveFormsModule],
  templateUrl: './client-address-dialog.component.html',
  styleUrl: './client-dialog.css',
})
export class ClientAddressDialogComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly client = input.required<Client>();
  readonly saved = output<Client>();
  readonly closed = output<void>();
  readonly verify = output<void>();
  readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly service = inject(ClientService);
  private readonly destroyRef = inject(DestroyRef);
  private changes?: UnsavedChanges;
  readonly saving = signal(false);
  readonly error = signal('');
  readonly uncertain = signal(false);
  readonly trapFocus = trapDialogFocus;
  readonly form = new FormGroup({
    ligne1: new FormControl('', { nonNullable: true, validators: formRule(isAddressLine) }),
    ligne2: new FormControl('', { nonNullable: true, validators: formRule((value) => value === '' || isAddressLine(value)) }),
    codePostal: new FormControl('', { nonNullable: true, validators: formRule(isPostalCode) }),
    ville: new FormControl('', { nonNullable: true, validators: formRule(isAlpha) }),
  });

  ngOnInit(): void {
    const client = this.client();
    this.form.setValue({ ligne1: client.ligne1, ligne2: client.ligne2 ?? '', codePostal: client.codePostal, ville: client.ville });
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
    if (!isUsableId(id)) {
      this.error.set(clientErrorMessage(new ClientError('invalid-response')));
      return;
    }
    this.saving.set(true);
    this.error.set('');
    this.uncertain.set(false);
    this.service.updateAddress(id, prepareAddress(this.form.getRawValue()))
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
