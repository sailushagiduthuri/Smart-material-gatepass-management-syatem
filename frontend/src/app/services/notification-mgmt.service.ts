import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

export interface NotificationItem {
  id: number;
  user_id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  username?: string; // dynamically joined if we show user info
}

@Injectable({ providedIn: 'root' })
export class NotificationMgmtService {
  private readonly baseUrl = `${environment.apiUrl}/notifications`;

  constructor(private http: HttpClient) {}

  listNotifications() {
    return this.http.get<NotificationItem[]>(this.baseUrl);
  }

  createNotification(userId: number, title: string, message: string) {
    return this.http.post<{ success: boolean; data: NotificationItem }>(this.baseUrl, {
      user_id: userId,
      title,
      message,
    });
  }

  markAsRead(id: number) {
    return this.http.put<{ success: boolean; message: string }>(`${this.baseUrl}/${id}/read`, {});
  }

  deleteNotification(id: number) {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }
}
