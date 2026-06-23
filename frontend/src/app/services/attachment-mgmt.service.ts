import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

export interface AttachmentItem {
  id: number;
  file_name: string;
  file_path: string;
  reference_type?: string | null;
  reference_id?: number | null;
  uploaded_by?: number | null;
  uploaded_at: string;
}

@Injectable({ providedIn: 'root' })
export class AttachmentMgmtService {
  private readonly baseUrl = `${environment.apiUrl}/attachments`;

  constructor(private http: HttpClient) {}

  listAttachments() {
    return this.http.get<AttachmentItem[]>(this.baseUrl);
  }

  uploadAttachment(file: File, requestType?: string, requestId?: number) {
    const formData = new FormData();
    formData.append('file', file);
    if (requestType) {
      formData.append('request_type', requestType);
    }
    if (requestId) {
      formData.append('request_id', requestId.toString());
    }
    return this.http.post<{ success: boolean; message: string; data: any }>(`${this.baseUrl}/upload`, formData);
  }

  downloadAttachment(id: number) {
    return this.http.get(`${this.baseUrl}/${id}/download`, { responseType: 'blob' });
  }

  deleteAttachment(id: number) {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }
}
