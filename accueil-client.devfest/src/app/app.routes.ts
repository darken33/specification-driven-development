import { Routes } from '@angular/router';
import { ClientDetailComponent } from './features/clients/client-detail/client-detail.component';
import { ClientListComponent } from './features/clients/client-list/client-list.component';
import { ClientCreateComponent } from './features/clients/client-create/client-create.component';
import { unsavedChangesGuard } from './features/clients/unsaved-changes';

export const routes: Routes = [
  { path: '', component: ClientListComponent },
  { path: 'nouveau', component: ClientCreateComponent, canDeactivate: [unsavedChangesGuard] },
  { path: 'clients/:id', component: ClientDetailComponent, canDeactivate: [unsavedChangesGuard] },
];
