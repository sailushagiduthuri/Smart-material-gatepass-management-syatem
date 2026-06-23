import { Component, EventEmitter, Input, Output, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router, NavigationEnd } from '@angular/router';
import { NotificationMgmtService, NotificationItem } from '../../services/notification-mgmt.service';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss'],
})
export class TopbarComponent implements OnInit, OnDestroy {
  @Input() isMobile = false;
  @Output() menuToggle = new EventEmitter<void>();

  pageTitle = 'Dashboard';
  breadcrumbs: string[] = ['Home', 'Dashboard'];
  notifications: NotificationItem[] = [];
  searchQuery = '';
  private routerSubscription!: Subscription;

  constructor(
    public authService: AuthService,
    private router: Router,
    private notificationService: NotificationMgmtService
  ) {}

  onSearch(): void {
    const query = this.searchQuery ? this.searchQuery.trim() : '';
    let targetRoute = '/outward-requests';
    const currentUrl = this.router.url.split('?')[0];

    const listRoutes = ['/outward-requests', '/inward-requests', '/vendors', '/users', '/email-logs'];
    if (listRoutes.includes(currentUrl)) {
      targetRoute = currentUrl;
    }

    this.router.navigate([targetRoute], { queryParams: { search: query }, queryParamsHandling: 'merge' });
  }

  ngOnInit(): void {
    this.updateTitleAndBreadcrumbs();
    this.loadNotifications();
    this.routerSubscription = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.updateTitleAndBreadcrumbs();
        this.loadNotifications();
      });
  }

  loadNotifications(): void {
    if (this.authService.isAuthenticated()) {
      this.notificationService.listNotifications().subscribe({
        next: (res) => {
          this.notifications = res;
        },
        error: () => {
          // fail silently
        }
      });
    }
  }

  get unreadCount(): number {
    return this.notifications.filter(n => !n.is_read).length;
  }

  markAsRead(id: number, event: Event): void {
    event.stopPropagation();
    this.notificationService.markAsRead(id).subscribe({
      next: () => {
        this.loadNotifications();
      }
    });
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  private updateTitleAndBreadcrumbs(): void {
    const url = this.router.url;
    
    if (url.startsWith('/dashboard')) {
      this.pageTitle = 'Dashboard';
      this.breadcrumbs = ['Home', 'Dashboard'];
    } else if (url.startsWith('/vendors')) {
      this.pageTitle = 'Vendors';
      this.breadcrumbs = ['Home', 'Vendors'];
      if (url.includes('/new')) {
        this.breadcrumbs.push('New');
      } else if (url.includes('/edit')) {
        this.breadcrumbs.push('Edit');
      }
    } else if (url.startsWith('/outward-requests')) {
      this.pageTitle = 'Outward Requests';
      this.breadcrumbs = ['Home', 'Outward'];
      if (url.includes('/new')) {
        this.breadcrumbs.push('New');
      } else {
        const parts = url.split('/');
        if (parts.length > 2 && parts[2] !== 'new') {
          this.breadcrumbs.push('Details');
        }
      }
    } else if (url.startsWith('/inward-requests')) {
      this.pageTitle = 'Inward Requests';
      this.breadcrumbs = ['Home', 'Inward'];
      if (url.includes('/new')) {
        this.breadcrumbs.push('New');
      } else {
        const parts = url.split('/');
        if (parts.length > 2 && parts[2] !== 'new') {
          this.breadcrumbs.push('Details');
        }
      }
    } else if (url.startsWith('/approvals')) {
      this.pageTitle = 'Approvals';
      this.breadcrumbs = ['Home', 'Approvals'];
      const parts = url.split('/');
      if (parts.length > 2) {
        this.breadcrumbs.push('Details');
      }
    } else if (url.startsWith('/gatepasses')) {
      this.pageTitle = 'Gatepasses';
      this.breadcrumbs = ['Home', 'Gatepasses'];
      const parts = url.split('/');
      if (parts.length > 2) {
        this.breadcrumbs.push('Details');
      }
    } else if (url.startsWith('/security')) {
      this.pageTitle = 'Security';
      this.breadcrumbs = ['Home', 'Security', 'Verify'];
    } else if (url.startsWith('/reports')) {
      this.pageTitle = 'Reports';
      this.breadcrumbs = ['Home', 'Reports'];
    } else if (url.startsWith('/audit-logs')) {
      this.pageTitle = 'Audit Logs';
      this.breadcrumbs = ['Home', 'Audit Logs'];
    } else if (url.startsWith('/profile')) {
      this.pageTitle = 'Profile';
      this.breadcrumbs = ['Home', 'Profile'];
    } else if (url.startsWith('/settings')) {
      this.pageTitle = 'Settings';
      this.breadcrumbs = ['Home', 'Settings'];
    } else {
      this.pageTitle = 'Gatepass System';
      this.breadcrumbs = ['Home'];
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
