import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

export interface Role {
  id: number;
  name: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

@Injectable({ providedIn: 'root' })
export class RoleService {
  private readonly baseUrl = `${environment.apiUrl}/roles`;

  constructor(private http: HttpClient) {}

  listRoles() {
    // Backend listRoles returns plain Role[] or wrapped success: true?
    // Let's support both by typing as any or checking the controller (controller does: res.json(roles) where roles is an array).
    return this.http.get<Role[]>(this.baseUrl);
  }

  getRole(id: number) {
    return this.http.get<Role>(`${this.baseUrl}/${id}`);
  }

  createRole(role: Partial<Role>) {
    return this.http.post<{ success: boolean; data: Role }>(this.baseUrl, role);
  }

  updateRole(id: number, role: Partial<Role>) {
    return this.http.put<{ success: boolean; message: string; data: Role }>(`${this.baseUrl}/${id}`, role);
  }

  deleteRole(id: number) {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }
}
