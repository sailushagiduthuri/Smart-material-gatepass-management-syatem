import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

export interface StatsSummary {
  success: boolean;
  data: {
    outward: { outward_pending: number; outward_recommended: number; outward_approved: number };
    inward: { inward_pending: number; inward_recommended: number; inward_approved: number };
    gatepasses: { gp_pending_entry: number; gp_entered: number; gp_exited: number };
    vendors: { vendors_pending: number; vendors_approved: number };
  };
}

@Injectable({ providedIn: 'root' })
export class StatsService {
  private readonly baseUrl = `${environment.apiUrl}/stats`;

  constructor(private http: HttpClient) {}

  getSummary() {
    return this.http.get<StatsSummary>(`${this.baseUrl}/summary`);
  }

  getDashboard(role: string) {
    const roleLower = String(role || '').toLowerCase();
    let endpoint = 'admin';
    if (roleLower.includes('vendor')) {
      endpoint = 'vendor';
    } else if (roleLower.includes('security')) {
      endpoint = 'security';
    } else if (roleLower.includes('os executive')) {
      endpoint = 'os-executive';
    } else if (roleLower.includes('section head')) {
      endpoint = 'section-head';
    }
    return this.http.get<{ success: boolean; data: any }>(`${environment.apiUrl}/dashboard/${endpoint}`);
  }
}
