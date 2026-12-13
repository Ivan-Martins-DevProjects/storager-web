import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

export interface NotificationUser {
  id: string;
  name: string;
  email: string;
}

export interface NotificationTypeSettings {
  type: string;
  label: string;
  user_ids: string[];
  users: NotificationUser[];
}

export interface NotificationSettingsResponse {
  types: NotificationTypeSettings[];
}

export interface NotificationUsersPage {
  items: NotificationUser[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
    pages: number;
    offset: number;
  };
}

export interface NotificationPreferencePayload {
  type: string;
  user_ids: string[];
}

@Injectable({ providedIn: 'root' })
export class NotificationApiService {
  private readonly http = inject(HttpClient);

  getSettings() {
    return this.http.get<NotificationSettingsResponse>('/api/v1/notifications/settings');
  }

  listUsers(page: number, pageSize: number, search = '') {
    let params = new HttpParams().set('page', page).set('page_size', pageSize);

    if (search.trim()) {
      params = params.set('search', search.trim());
    }

    return this.http.get<NotificationUsersPage>('/api/v1/notifications/users', { params });
  }

  updateSettings(preferences: NotificationPreferencePayload[]) {
    return this.http.put<void>('/api/v1/notifications/settings', { preferences });
  }
}
