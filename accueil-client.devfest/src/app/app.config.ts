import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { dataSourceConfig } from './data-source.config';
import { DATA_SOURCE_CONFIG } from './data-source.types';
import { ClientMockService } from './features/clients/client-mock.service';
import { API_BASE_URL, ClientService, HttpClientService } from './features/clients/client.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    { provide: DATA_SOURCE_CONFIG, useValue: dataSourceConfig },
    ...(dataSourceConfig.mode === 'real'
      ? [
          { provide: API_BASE_URL, useValue: dataSourceConfig.apiBaseUrl },
          { provide: ClientService, useClass: HttpClientService },
        ]
      : [ClientMockService, { provide: ClientService, useExisting: ClientMockService }]),
  ]
};
