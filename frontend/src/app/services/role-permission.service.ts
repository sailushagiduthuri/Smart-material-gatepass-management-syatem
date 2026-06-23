import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

export interface RolePermission {
  id: number;
  role: string;
  permission: string;
  role_id: number;
  permission_id: number;
}

@Injectable({ providedIn: 'root' })
export class RolePermissionService {
  private readonly baseUrl = `${environment.apiUrl}/role-permissions`;

  constructor(private http: HttpClient) {}

  listRolePermissions() {
    return this.http.get<RolePermission[]>(this.baseUrl);
  }

  assignPermission(roleId: number, permissionId: number) {
    return this.http.post<{ success: boolean; data: any }>(this.baseUrl, {
      role_id: roleId,
      permission_id: permissionId
    });
  }

  removePermission(id: number) {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }
}
