import { HttpContextToken } from '@angular/common/http';

export enum ApiVersion {
  V1 = 'v1',
  V2 = 'v2',
  V3 = 'v3',
}

export const API_VERSION = new HttpContextToken<ApiVersion>(() => ApiVersion.V1);

export const API_CONTEXT = new HttpContextToken<string>(() => 'default');

export const SKIP_AUTH = new HttpContextToken<boolean>(() => false);
