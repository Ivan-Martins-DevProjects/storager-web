import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { API_CONTEXT, API_VERSION, SKIP_AUTH, ApiVersion } from './base-service';
import type { Pagination } from './api-types';

export interface RoleSummary {
  id: string;
  name: string;
  description: string;
}

export interface RoleGroupSummary {
  id: string;
  name: string;
  description: string;
}

export interface RoleGroup extends RoleGroupSummary {
  active: boolean;
  role_ids: string[];
  roles: RoleSummary[];
}

export interface UserAdmin {
  id: string;
  name: string;
  email: string;
  active: boolean;
  role_ids: string[];
  roles: RoleSummary[];
  group_ids: string[];
  groups: RoleGroupSummary[];
  created_at: string;
}

export interface PermissionsResponse {
  roles: RoleSummary[];
  groups: RoleGroup[];
}

export interface UserAdminPayload {
  name: string;
  email: string;
  password?: string;
  active?: boolean;
  role_ids: string[];
  group_ids: string[];
}

export interface RoleGroupPayload {
  name: string;
  description: string;
  active?: boolean;
  role_ids: string[];
}

export interface UserAdminPage {
  items: UserAdmin[];
  pagination: Pagination;
}

function buildParams(values: Record<string, string | number | undefined>): HttpParams {
  let params = new HttpParams();

  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== '') {
      params = params.set(key, String(value));
    }
  }

  return params;
}

function context(service: string): HttpContext {
  return new HttpContext()
    .set(API_CONTEXT, service)
    .set(API_VERSION, ApiVersion.V1)
    .set(SKIP_AUTH, false);
}

@Injectable({ providedIn: 'root' })
export class UserAdminApiService {
  private readonly http = inject(HttpClient);

  listUsers(page: number, pageSize: number, search = '') {
    return this.http.get<UserAdminPage>('/list-all-items', {
      params: buildParams({ page, page_size: pageSize, search }),
      context: context('user_service'),
    });
  }

  permissions() {
    return this.http.get<PermissionsResponse>('/permissions', {
      context: context('user_service'),
    });
  }

  createUser(payload: UserAdminPayload) {
    return this.http.post('/create', payload, {
      context: context('user_service'),
    });
  }

  updateUser(id: string, payload: UserAdminPayload) {
    return this.http.put(`/${id}`, payload, {
      context: context('user_service'),
    });
  }

  deleteUser(id: string) {
    return this.http.delete(`/${id}`, {
      context: context('user_service'),
    });
  }

  resetUserTutorials(id: string) {
    return this.http.patch<void>(
      `/${id}/tutorials/reset`,
      {},
      {
        context: context('user_service'),
      },
    );
  }

  listGroups() {
    return this.http.get<{ items: RoleGroup[] }>('/list-all', {
      context: context('role_group_service'),
    });
  }

  createGroup(payload: RoleGroupPayload) {
    return this.http.post('/create', payload, {
      context: context('role_group_service'),
    });
  }

  updateGroup(id: string, payload: RoleGroupPayload) {
    return this.http.put(`/${id}`, payload, {
      context: context('role_group_service'),
    });
  }

  deleteGroup(id: string) {
    return this.http.delete(`/${id}`, {
      context: context('role_group_service'),
    });
  }
}
