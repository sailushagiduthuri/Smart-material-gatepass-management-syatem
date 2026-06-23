import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

export interface Permission {
  id: number;
  permission_name: string;
  description?: string;
}

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private readonly baseUrl = `${environment.apiUrl}/permissions`;

  constructor(private http: HttpClient) {}

  listPermissions() {
    return this.http.get<Permission[]>(this.baseUrl);
  }

  getPermission(id: number) {
    return this.http.get<Permission>(`${this.baseUrl}/${id}`);
  }

  createPermission(perm: Partial<Permission>) {
    return this.http.post<{ success: boolean; data: Permission }>(this.baseUrl, perm);
  }

  updatePermission(id: number, perm: Partial<Permission>) {
    return this.http.put<{ success: boolean; message: string; data: Permission }>(`${this.baseUrl}/${id}`, perm);
  }

  deletePermission(id: number) {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }
}
