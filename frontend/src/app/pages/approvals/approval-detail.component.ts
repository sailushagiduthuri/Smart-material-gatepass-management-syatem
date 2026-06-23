import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-approval-detail',
  templateUrl: './approval-detail.component.html',
  styleUrls: ['./approval-detail.component.css'],
})
export class ApprovalDetailComponent implements OnInit {
  id?: number;
  item: any = null;
  loading = false;
  error = '';

  constructor(private route: ActivatedRoute, private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id')) || undefined;
    if (this.id) this.load();
  }

  load(): void {
    this.loading = true;
    this.http.get<{ success: boolean; data: any }>(`${environment.apiUrl}/approvals/${this.id}`).subscribe({
      next: (res) => (this.item = res.data),
      error: (err) => (this.error = err?.error?.message || 'Unable to load approval'),
      complete: () => (this.loading = false),
    });
  }

  back(): void {
    this.router.navigate(['/approvals']);
  }

  act(action: 'recommend' | 'approve' | 'reject', comment = ''): void {
    if (!this.id) return;
    this.http.post(`${environment.apiUrl}/approvals/${this.id}/action`, { action, comment }).subscribe({
      next: () => this.back(),
      error: (err) => (this.error = err?.error?.message || 'Action failed'),
    });
  }
}
