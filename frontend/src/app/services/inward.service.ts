import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { InwardRequest } from '../models/inward-request.model';

export interface InwardListResponse {
  success: boolean;
  data: InwardRequest[];
  total: number;
}

@Injectable({ providedIn: 'root' })
export class InwardService {
  private readonly baseUrl = `${environment.apiUrl}/inward-requests`;

  constructor(private http: HttpClient) {}

  createInward(request: InwardRequest) {
    return this.http.post<{ success: boolean; data: { id: number } }>(this.baseUrl, request);
  }

  listInward(page = 1, limit = 10, search = '', status = '') {
    let params = new HttpParams().set('page', page.toString()).set('limit', limit.toString());
    if (search) params = params.set('search', search);
    if (status) params = params.set('status', status);
    return this.http.get<InwardListResponse>(this.baseUrl, { params });
  }

  getInward(id: number) {
    return this.http.get<{ success: boolean; data: InwardRequest }>(`${this.baseUrl}/${id}`);
  }

  recommendInward(id: number, comment = '') {
    return this.http.post<{ success: boolean; message: string }>(`${this.baseUrl}/${id}/recommend`, { comment });
  }

  approveInward(id: number, comment = '') {
    return this.http.post<{ success: boolean; message: string }>(`${this.baseUrl}/${id}/approve`, { comment });
  }

  rejectInward(id: number, comment = '') {
    return this.http.post<{ success: boolean; message: string }>(`${this.baseUrl}/${id}/reject`, { comment });
  }
}
