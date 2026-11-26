import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { Client } from '../client.model';
import { clientErrorMessage } from '../client-messages';
import { isUsableId } from '../client-validation';
import { ClientService } from '../client.service';
import { DATA_SOURCE_CONFIG } from '../../../data-source.types';
import { MockControlsComponent } from './mock-controls.component';

@Component({
  selector: 'app-client-list',
  imports: [RouterLink, MockControlsComponent],
  templateUrl: './client-list.component.html',
  styleUrl: './client-list.component.css',
})
export class ClientListComponent implements OnInit {
  private readonly service = inject(ClientService);
  private readonly destroyRef = inject(DestroyRef);
  readonly clients = signal<Client[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly isUsableId = isUsableId;
  readonly isMock = inject(DATA_SOURCE_CONFIG).mode === 'mock';
  readonly deletedNotice = inject(Router).getCurrentNavigation()?.extras.state?.['clientDeleted'] === true;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.service.list().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (clients) => {
        this.clients.set(clients);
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
