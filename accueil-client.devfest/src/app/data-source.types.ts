import { InjectionToken } from '@angular/core';

export type DataSourceConfig =
  | { mode: 'mock' }
  | { mode: 'real'; apiBaseUrl: string };

export const DATA_SOURCE_CONFIG = new InjectionToken<DataSourceConfig>('DATA_SOURCE_CONFIG');
