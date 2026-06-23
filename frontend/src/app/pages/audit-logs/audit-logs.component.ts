import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-audit-logs',
  templateUrl: './audit-logs.component.html',
  styleUrls: ['./audit-logs.component.css'],
})
export class AuditLogsComponent implements OnInit {
  loading = false;
  error = '';
  logs: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.http.get<{ success: boolean; data: any[] }>(`${environment.apiUrl}/audit-logs`).subscribe({
      next: (res) => (this.logs = res.data || []),
      error: (e) => (this.error = e?.error?.message || 'Unable to load logs'),
      complete: () => (this.loading = false),
    });
  }
}
