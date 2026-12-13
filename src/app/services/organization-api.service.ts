import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { API_CONTEXT, API_VERSION, SKIP_AUTH, ApiVersion } from './base-service';

export interface Organization {
  id: string;
  name: string;
  email: string;
  document: string;
  phone: string;
  address: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UpdateOrganizationPayload {
  name: string;
  email: string;
  document: string;
  phone: string;
  address: string;
}

export interface DeleteOrganizationPayload {
  password: string;
  confirmation_name: string;
}

function context(): HttpContext {
  return new HttpContext()
    .set(API_CONTEXT, 'organization_service')
    .set(API_VERSION, ApiVersion.V1)
    .set(SKIP_AUTH, false);
}

@Injectable({ providedIn: 'root' })
export class OrganizationApiService {
  private readonly http = inject(HttpClient);

  get() {
    return this.http.get<Organization>('', { context: context() });
  }

  update(payload: UpdateOrganizationPayload) {
    return this.http.put('', payload, { context: context() });
  }

  remove(payload: DeleteOrganizationPayload) {
    return this.http.delete('', {
      body: payload,
      context: context(),
    });
  }
}
