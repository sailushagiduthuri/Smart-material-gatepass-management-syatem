import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { EventBusService } from '../../services/event-bus.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-approvals-list',
  templateUrl: './approvals-list.component.html',
  styleUrls: ['./approvals-list.component.css'],
})
export class ApprovalsListComponent implements OnInit {
  items: any[] = [];
  loading = false;
  error = '';
  private busSub?: Subscription;

  constructor(private http: HttpClient, private router: Router, private eventBus: EventBusService) {}

  ngOnInit(): void {
    this.loadPending();
    this.busSub = this.eventBus.on('refreshRequests').subscribe(() => this.loadPending());
  }

  loadPending(): void {
    this.loading = true;
    this.http.get<{ success: boolean; data: any[] }>(`${environment.apiUrl}/approvals/pending`).subscribe({
      next: (res) => (this.items = res.data || []),
      error: (err) => (this.error = err?.error?.message || 'Unable to load approvals'),
      complete: () => (this.loading = false),
    });
  }

  ngOnDestroy(): void {
    this.busSub?.unsubscribe();
  }

  open(item: any): void {
    // open detail view (could be outward or inward)
    if (item.type === 'outward') this.router.navigate([`/outward-requests/${item.reference_id}`]);
    else if (item.type === 'inward') this.router.navigate([`/inward-requests/${item.reference_id}`]);
  }
}
