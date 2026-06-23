import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OutwardService } from '../../services/outward.service';
import { EventBusService } from '../../services/event-bus.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { GatepassService } from '../../services/gatepass.service';
import { AuthService } from '../../services/auth.service';
import { OutwardRequest } from '../../models/outward-request.model';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-outward-detail',
  templateUrl: './outward-detail.component.html',
  styleUrls: ['./outward-detail.component.css'],
})
export class OutwardDetailComponent implements OnInit {
  request?: OutwardRequest & { approvals?: any[]; gatepass?: any };
  loading = false;
  error = '';
  userRole = '';
  apiUrl = environment.apiUrl.replace('/api/v1', '');

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private outwardService: OutwardService,
    private gatepassService: GatepassService,
    private authService: AuthService,
    private eventBus: EventBusService,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    this.userRole = user?.role || '';
    this.loadRequest();
  }

  loadRequest(): void {
    this.loading = true;
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.outwardService.getOutward(id).subscribe({
      next: (response) => {
        this.request = response.data;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Unable to load request details';
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  canRecommend(): boolean {
    return this.userRole === 'OS Executive' && this.request?.status === 'pending';
  }

  canApprove(): boolean {
    return this.userRole === 'Section Head' && this.request?.status === 'recommended';
  }

  canReject(): boolean {
    if (!this.request) {
      return false;
    }
    return (
      (this.userRole === 'OS Executive' && this.request.status === 'pending') ||
      (this.userRole === 'Section Head' && this.request.status === 'recommended')
    );
  }

  handleAction(action: 'recommend' | 'approve' | 'reject'): void {
    const comment = prompt('Add comments for this action (optional):', '') || '';
    const id = Number(this.route.snapshot.paramMap.get('id'));
    let request$;

    if (action === 'recommend') {
      request$ = this.outwardService.recommendOutward(id, comment);
    } else if (action === 'approve') {
      request$ = this.outwardService.approveOutward(id, comment);
    } else {
      request$ = this.outwardService.rejectOutward(id, comment);
    }

    this.loading = true;
    request$.subscribe({
      next: () => {
        this.loadRequest();
        this.snackBar.open('Action completed', 'Close', { duration: 3000 });
        this.eventBus.emit('refreshRequests');
      },
      error: (err) => {
        this.error = err?.error?.message || 'Action failed';
        this.snackBar.open(this.error, 'Close', { duration: 4000 });
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  canGenerateGatepass(): boolean {
    return (
      ['Admin', 'Section Head', 'OS Executive', 'Security Officer', 'approver'].includes(this.userRole) &&
      this.request?.status === 'approved' &&
      !this.request?.gatepass
    );
  }

  canVerifyGatepass(): boolean {
    return (
      (this.userRole === 'Security Officer' || this.userRole === 'Section Head') &&
      this.request?.status === 'approved' &&
      !!this.request?.gatepass &&
      this.request.gatepass.entry_status === 'pending'
    );
  }

  canMarkEntry(): boolean {
    return (
      (this.userRole === 'Security Officer' || this.userRole === 'Section Head') &&
      this.request?.status === 'security_verified' &&
      this.request?.gatepass?.entry_status === 'pending'
    );
  }

  canMarkExit(): boolean {
    return (
      (this.userRole === 'Security Officer' || this.userRole === 'Section Head') &&
      this.request?.gatepass?.entry_status === 'entered' &&
      !this.request?.gatepass?.exit_time
    );
  }

  generateGatepass(): void {
    if (!this.request?.id) {
      return;
    }
    this.loading = true;
    this.gatepassService.generateOutwardGatepass(this.request.id).subscribe({
      next: (response) => {
        if (this.request) {
          this.request.gatepass = response.data;
        }
      },
      error: (err) => {
        this.error = err?.error?.message || 'Unable to generate gate pass';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  verifyGatepass(): void {
    if (!this.request?.gatepass?.id) {
      return;
    }
    this.loading = true;
    this.gatepassService.verifyGatepass(this.request.gatepass.id).subscribe({
      next: (response) => {
        if (this.request) {
          this.request = { ...this.request, status: 'security_verified', gatepass: response.data };
        }
      },
      error: (err) => {
        this.error = err?.error?.message || 'Unable to verify gate pass';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  markEntry(): void {
    if (!this.request?.gatepass?.id) {
      return;
    }
    this.loading = true;
    this.gatepassService.markGatepassEntry(this.request.gatepass.id).subscribe({
      next: (response) => {
        if (this.request) {
          this.request.gatepass = response.data;
        }
      },
      error: (err) => {
        this.error = err?.error?.message || 'Unable to mark entry';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  markExit(): void {
    if (!this.request?.gatepass?.id) {
      return;
    }
    this.loading = true;
    this.gatepassService.markGatepassExit(this.request.gatepass.id).subscribe({
      next: (response) => {
        if (this.request) {
          this.request = { ...this.request, status: 'completed', gatepass: response.data };
        }
      },
      error: (err) => {
        this.error = err?.error?.message || 'Unable to mark exit';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  downloadGatepass(): void {
    if (!this.request?.gatepass?.id) {
      return;
    }
    this.gatepassService.downloadGatepassPdf(this.request.gatepass.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = this.request?.gatepass?.gatepass_number ? `${this.request.gatepass.gatepass_number}.pdf` : 'gatepass.pdf';
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        this.error = err?.error?.message || 'Unable to download gate pass';
      },
    });
  }

  back(): void {
    this.router.navigate(['/outward-requests']);
  }
}
