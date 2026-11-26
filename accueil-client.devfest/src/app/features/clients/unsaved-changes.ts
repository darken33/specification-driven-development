import { AbstractControl } from '@angular/forms';
import { CanDeactivateFn } from '@angular/router';
import { Subscription } from 'rxjs';

export class UnsavedChanges {
  private initial: string;
  private listening = false;
  private readonly subscription: Subscription;
  private readonly beforeUnload = (event: BeforeUnloadEvent): void => {
    event.preventDefault();
    event.returnValue = '';
  };

  constructor(private readonly form: AbstractControl) {
    this.initial = this.currentValue();
    this.subscription = form.valueChanges.subscribe(() => this.updateListener());
  }

  hasChanges(): boolean {
    return this.currentValue() !== this.initial;
  }

  markSaved(): void {
    this.initial = this.currentValue();
    this.updateListener();
  }

  confirmLeave(): boolean {
    return !this.hasChanges() || window.confirm('Abandonner les modifications non enregistrées ?');
  }

  destroy(): void {
    this.subscription.unsubscribe();
    if (this.listening) window.removeEventListener('beforeunload', this.beforeUnload);
    this.listening = false;
  }

  private currentValue(): string {
    return JSON.stringify(this.form.getRawValue());
  }

  private updateListener(): void {
    const changed = this.hasChanges();
    if (changed && !this.listening) window.addEventListener('beforeunload', this.beforeUnload);
    if (!changed && this.listening) window.removeEventListener('beforeunload', this.beforeUnload);
    this.listening = changed;
  }
}

export interface CanLeaveForm {
  canLeave(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<CanLeaveForm> = (component) => component.canLeave();
