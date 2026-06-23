import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { OutwardRequest } from '../models/outward-request.model';

export interface OutwardListResponse {
  success: boolean;
  data: OutwardRequest[];
  total: number;
}

@Injectable({ providedIn: 'root' })
export class OutwardService {
  private readonly baseUrl = `${environment.apiUrl}/outward-requests`;

  constructor(private http: HttpClient) {}

  createOutward(request: OutwardRequest) {
    return this.http.post<{ success: boolean; data: { id: number } }>(this.baseUrl, request);
  }

  listOutward(page = 1, limit = 10, search = '', status = '') {
    let params = new HttpParams().set('page', page.toString()).set('limit', limit.toString());
    if (search) params = params.set('search', search);
    if (status) params = params.set('status', status);
    return this.http.get<OutwardListResponse>(this.baseUrl, { params });
  }

  getOutward(id: number) {
    return this.http.get<{ success: boolean; data: OutwardRequest }>(`${this.baseUrl}/${id}`);
  }

  recommendOutward(id: number, comment = '') {
    return this.http.post<{ success: boolean; message: string }>(`${this.baseUrl}/${id}/recommend`, { comment });
  }

  approveOutward(id: number, comment = '') {
    return this.http.post<{ success: boolean; message: string }>(`${this.baseUrl}/${id}/approve`, { comment });
  }

  rejectOutward(id: number, comment = '') {
    return this.http.post<{ success: boolean; message: string }>(`${this.baseUrl}/${id}/reject`, { comment });
  }
}
