import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterLink, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  template: `
    <header class="site-header">
      <a routerLink="/" aria-label="Accueil Client, retour à l'accueil">Accueil Client</a>
    </header>
    <main class="page-container">
      <router-outlet />
    </main>
  `,
})
export class App {}
