import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Vendor } from '../models/vendor.model';

export interface VendorListResponse {
  success: boolean;
  data: Vendor[];
  total: number;
}

@Injectable({ providedIn: 'root' })
export class VendorService {
  private readonly baseUrl = `${environment.apiUrl}/vendors`;

  constructor(private http: HttpClient) {}

  listVendors(page = 1, limit = 10, search = '', status = '') {
    let params = new HttpParams().set('page', page.toString()).set('limit', limit.toString());
    if (search) params = params.set('search', search);
    if (status) params = params.set('status', status);
    return this.http.get<VendorListResponse>(this.baseUrl, { params });
  }

  getVendor(id: number) {
    return this.http.get<{ success: boolean; data: Vendor }>(`${this.baseUrl}/${id}`);
  }

  createVendor(vendor: Vendor) {
    return this.http.post<{ success: boolean; data: { id: number } }>(this.baseUrl, vendor);
  }

  updateVendor(id: number, vendor: Vendor) {
    return this.http.put<{ success: boolean; data: { id: number } }>(`${this.baseUrl}/${id}`, vendor);
  }

  deleteVendor(id: number) {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }
}
