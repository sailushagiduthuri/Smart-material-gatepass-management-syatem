import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

export interface SettingsData {
  start_page: string;
  notification_preference: string;
  auto_refresh: boolean;
}

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly baseUrl = `${environment.apiUrl}/settings`;

  constructor(private http: HttpClient) {}

  getSettings() {
    return this.http.get<{ success: boolean; data: SettingsData }>(this.baseUrl);
  }

  saveSettings(settings: SettingsData) {
    return this.http.put<{ success: boolean; message: string }>(this.baseUrl, settings);
  }

  getNotificationPreferences() {
    return this.http.get<{ success: boolean; data: { notification_preference: string } }>(`${this.baseUrl}/notifications`);
  }

  updateNotificationPreferences(preference: string) {
    return this.http.put<{ success: boolean; message: string }>(`${this.baseUrl}/notifications`, {
      notification_preference: preference,
    });
  }

  getDashboardPreferences() {
    return this.http.get<{ success: boolean; data: { start_page: string; auto_refresh: boolean } }>(`${this.baseUrl}/dashboard`);
  }

  updateDashboardPreferences(start_page: string, auto_refresh: boolean) {
    return this.http.put<{ success: boolean; message: string }>(`${this.baseUrl}/dashboard`, {
      start_page,
      auto_refresh,
    });
  }
}
