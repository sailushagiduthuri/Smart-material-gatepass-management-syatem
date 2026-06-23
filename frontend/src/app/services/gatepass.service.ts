import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class GatepassService {
  private readonly baseUrl = `${environment.apiUrl}/gatepasses`;

  constructor(private http: HttpClient) {}

  generateOutwardGatepass(requestId: number) {
    return this.http.post<{ success: boolean; data: any }>(`${this.baseUrl}/outward/${requestId}/generate`, {});
  }

  generateInwardGatepass(requestId: number) {
    return this.http.post<{ success: boolean; data: any }>(`${this.baseUrl}/inward/${requestId}/generate`, {});
  }

  verifyGatepass(gatepassId: number | string, remarks = '', attachmentPath: string | null = null, loadQuantity: string | null = null) {
    return this.http.post<{ success: boolean; data: any }>(`${this.baseUrl}/${gatepassId}/verify`, { remarks, attachment_path: attachmentPath, load_quantity: loadQuantity });
  }

  markGatepassEntry(gatepassId: number | string, remarks = '') {
    return this.http.post<{ success: boolean; data: any }>(`${this.baseUrl}/${gatepassId}/entry`, { remarks });
  }

  markGatepassExit(gatepassId: number | string, remarks = '') {
    return this.http.post<{ success: boolean; data: any }>(`${this.baseUrl}/${gatepassId}/exit`, { remarks });
  }

  downloadGatepassPdf(gatepassId: number | string) {
    return this.http.get(`${this.baseUrl}/${gatepassId}/download`, { responseType: 'blob' });
  }

  getGatepass(gatepassId: number | string) {
    return this.http.get<{ success: boolean; data: any }>(`${this.baseUrl}/${gatepassId}`);
  }

  listGatepasses(search = '', page = 1, limit = 10) {
    return this.http.get<{ success: boolean; data: any[]; pagination?: any }>(
      `${this.baseUrl}?search=${search}&page=${page}&limit=${limit}`
    );
  }

  uploadSecurityPhoto(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ success: boolean; filePath: string }>(`${environment.apiUrl}/uploads/security`, formData);
  }
}
