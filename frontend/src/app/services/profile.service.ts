import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

export interface ProfileData {
  id: number;
  name: string;
  username: string;
  email: string;
  role: string;
  department: string | null;
  two_factor_enabled: number;
}

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly baseUrl = `${environment.apiUrl}/profile`;

  constructor(private http: HttpClient) {}

  getProfile() {
    return this.http.get<{ success: boolean; data: ProfileData }>(this.baseUrl);
  }

  updateProfile(name: string, email: string, department: string) {
    return this.http.put<{ success: boolean; message: string }>(this.baseUrl, { name, email, department });
  }

  changePassword(currentPassword: string, newPassword: string) {
    return this.http.post<{ success: boolean; message: string }>(`${this.baseUrl}/change-password`, {
      currentPassword,
      newPassword,
    });
  }

  enable2FA() {
    return this.http.post<{ success: boolean; message: string }>(`${this.baseUrl}/enable-2fa`, {});
  }

  disable2FA() {
    return this.http.post<{ success: boolean; message: string }>(`${this.baseUrl}/disable-2fa`, {});
  }
}
