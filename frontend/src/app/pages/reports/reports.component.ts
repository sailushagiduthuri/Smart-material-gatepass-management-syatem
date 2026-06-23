import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css'],
})
export class ReportsComponent implements OnInit {
  loading = false;
  error = '';
  filters: any = { from: '', to: '', type: 'outward' };
  results: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {}

  run(): void {
    this.loading = true;
    const params: any = {};
    if (this.filters.from) params.from = this.filters.from;
    if (this.filters.to) params.to = this.filters.to;
    this.http.get<{ success: boolean; data: any[] }>(`${environment.apiUrl}/reports`, { params }).subscribe({
      next: (res) => (this.results = res.data || []),
      error: (e) => (this.error = e?.error?.message || 'Unable to run report'),
      complete: () => (this.loading = false),
    });
  }
}
