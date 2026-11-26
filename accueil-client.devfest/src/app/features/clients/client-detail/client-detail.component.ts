import { Component, DestroyRef, inject, OnInit, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Client } from '../client.model';
import { clientErrorMessage } from '../client-messages';
import { ClientService } from '../client.service';
import { ClientAddressDialogComponent } from './client-address-dialog.component';
import { ClientSituationDialogComponent } from './client-situation-dialog.component';
import { ClientDeleteDialogComponent } from './client-delete-dialog.component';

@Component({
  selector: 'app-client-detail',
  imports: [RouterLink, ClientAddressDialogComponent, ClientSituationDialogComponent, ClientDeleteDialogComponent],
  templateUrl: './client-detail.component.html',
  styleUrl: './client-detail.component.css',
})
export class ClientDetailComponent implements OnInit {
  private readonly service = inject(ClientService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly client = signal<Client | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly edit = signal<'address' | 'situation' | 'delete' | null>(null);
  private readonly addressDialog = viewChild(ClientAddressDialogComponent);
  private readonly situationDialog = viewChild(ClientSituationDialogComponent);
  private readonly deleteDialog = viewChild(ClientDeleteDialogComponent);

  ngOnInit(): void {
    this.load();
  }

  canLeave(): boolean {
    return this.addressDialog()?.canLeave() ?? this.situationDialog()?.canLeave() ??
      this.deleteDialog()?.canLeave() ?? true;
  }

  deleted(): void {
    this.edit.set(null);
    this.client.set(null);
    void this.router.navigateByUrl('/', { state: { clientDeleted: true } }).then((navigated) => {
      if (!navigated) this.error.set('Client supprimé, mais le retour à la liste a échoué.');
    }).catch(() => {
      this.error.set('Client supprimé, mais le retour à la liste a échoué.');
    });
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('La réponse du service est inexploitable.');
      this.loading.set(false);
      return;
    }
    this.service.get(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (client) => {
        this.client.set(client);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(clientErrorMessage(error));
        this.loading.set(false);
      },
    });
  }

  initials(client: Client): string {
    return (client.nom.trim().charAt(0) + client.prenom.trim().charAt(0)).toUpperCase();
  }
}
