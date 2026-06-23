import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { User } from '../models/user.model';

export interface UserListResponse {
  success: boolean;
  data: User[];
  total: number;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly baseUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  listUsers(page = 1, limit = 10, search = '') {
    let params = new HttpParams().set('page', page.toString()).set('limit', limit.toString());
    if (search) {
      params = params.set('search', search);
    }
    return this.http.get<UserListResponse>(this.baseUrl, { params });
  }

  getUser(id: number) {
    return this.http.get<{ success: boolean; data: User }>(`${this.baseUrl}/${id}`);
  }

  createUser(user: any) {
    return this.http.post<{ success: boolean; message: string }>(this.baseUrl, user);
  }

  updateUser(id: number, user: any) {
    return this.http.put<{ success: boolean; message: string; data: any }>(`${this.baseUrl}/${id}`, user);
  }

  deleteUser(id: number) {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }
}
