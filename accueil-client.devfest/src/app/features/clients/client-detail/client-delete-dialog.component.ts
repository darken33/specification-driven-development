import { AfterViewInit, Component, DestroyRef, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Client } from '../client.model';
import { clientErrorMessage } from '../client-messages';
import { isUsableId } from '../client-validation';
import { ClientError, ClientService } from '../client.service';
import { trapDialogFocus } from './client-dialog-focus';

@Component({
  selector: 'app-client-delete-dialog',
  templateUrl: './client-delete-dialog.component.html',
  styleUrl: './client-dialog.css',
})
export class ClientDeleteDialogComponent implements AfterViewInit {
  readonly client = input.required<Client>();
  readonly deleted = output<void>();
  readonly closed = output<void>();
  readonly verify = output<void>();
  readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly service = inject(ClientService);
  private readonly destroyRef = inject(DestroyRef);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly uncertain = signal(false);
  readonly trapFocus = trapDialogFocus;

  ngAfterViewInit(): void {
    this.dialog().nativeElement.showModal();
  }

  canLeave(): boolean {
    return !this.saving();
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

  onSubmit(event: Event): void {
    event.preventDefault();
    this.submit();
  }

  submit(): void {
    if (this.saving()) return;
    const id = this.client().id;
    if (!isUsableId(id)) {
      this.error.set(clientErrorMessage(new ClientError('invalid-response')));
      return;
    }
    this.saving.set(true);
    this.error.set('');
    this.uncertain.set(false);
    this.service.delete(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.saving.set(false);
        this.dialog().nativeElement.close();
        this.deleted.emit();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.uncertain.set(error instanceof ClientError && error.code === 'unknown-write');
        this.error.set(clientErrorMessage(error));
      },
    });
  }
}
