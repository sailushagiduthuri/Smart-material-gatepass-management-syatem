import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

interface NavItem {
  label: string;
  icon: string;
  path: string;
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent {
  @Input() isMobile = false;
  @Output() navigate = new EventEmitter<void>();

  constructor(private authService: AuthService, private router: Router) {}

  navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', path: '/dashboard' },
    { label: 'Vendors', icon: 'people', path: '/vendors' },
    { label: 'Outward Requests', icon: 'local_shipping', path: '/outward-requests' },
    { label: 'Inward Requests', icon: 'inventory_2', path: '/inward-requests' },
    { label: 'Approvals', icon: 'fact_check', path: '/approvals' },
    { label: 'Gatepasses', icon: 'receipt_long', path: '/gatepasses' },
    { label: 'Security', icon: 'qr_code_scanner', path: '/security/verify' },
    { label: 'Reports', icon: 'bar_chart', path: '/reports' },
    { label: 'Audit Logs', icon: 'history', path: '/audit-logs' },
    { label: 'User Management', icon: 'manage_accounts', path: '/users' },
    { label: 'Role Management', icon: 'admin_panel_settings', path: '/roles' },
    { label: 'Permissions', icon: 'vpn_key', path: '/permissions' },
    { label: 'Role Permissions', icon: 'rule', path: '/role-permissions' },
    { label: 'Notifications', icon: 'notifications_active', path: '/notifications-mgmt' },
    { label: 'Attachments Mgmt', icon: 'cloud_download', path: '/attachments-mgmt' },
    { label: 'Email Logs', icon: 'email', path: '/email-logs' },
  ];

  bottomNavItems: NavItem[] = [
    { label: 'Profile', icon: 'person', path: '/profile' },
    { label: 'Settings', icon: 'settings', path: '/settings' },
  ];

  getFilteredNavItems(): NavItem[] {
    const role = this.authService.getCurrentUser()?.role;
    if (!role) return [];

    return this.navItems.filter((item) => {
      switch (role) {
        case 'Vendor':
          return ['Dashboard', 'Outward Requests', 'Inward Requests', 'Notifications'].includes(item.label);
        case 'OS Executive':
          return ['Dashboard', 'Outward Requests', 'Inward Requests', 'Approvals', 'Gatepasses', 'Notifications'].includes(item.label);
        case 'Section Head':
          return ['Dashboard', 'Approvals', 'Outward Requests', 'Inward Requests', 'Gatepasses', 'Notifications'].includes(item.label);
        case 'Security Officer':
          return ['Dashboard', 'Gatepasses', 'Security', 'Notifications'].includes(item.label);
        case 'Admin':
          return true;
        default:
          return false;
      }
    });
  }

  getFilteredBottomNavItems(): NavItem[] {
    const role = this.authService.getCurrentUser()?.role;
    if (!role) return [];

    return this.bottomNavItems.filter((item) => {
      if (item.label === 'Settings') {
        return role === 'Admin';
      }
      return true;
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}


