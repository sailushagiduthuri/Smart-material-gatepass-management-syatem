import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

export interface EmailLog {
  id: number;
  to_address: string;
  subject: string;
  body?: string;
  status: 'pending' | 'sent' | 'failed';
  error_message?: string;
  created_at: string;
}

export interface EmailLogListResponse {
  success: boolean;
  data: EmailLog[];
  pagination: {
    total: number;
    page: number;
    limit: number;
  };
}

@Injectable({ providedIn: 'root' })
export class EmailLogsService {
  private readonly baseUrl = `${environment.apiUrl}/email-logs`;

  constructor(private http: HttpClient) {}

  listEmailLogs(page = 1, limit = 10, search = '', status = '') {
    let params = new HttpParams().set('page', page.toString()).set('limit', limit.toString());
    if (search) {
      params = params.set('search', search);
    }
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<EmailLogListResponse>(this.baseUrl, { params });
  }
}
