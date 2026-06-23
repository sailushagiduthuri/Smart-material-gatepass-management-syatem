import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { VendorListComponent } from './pages/vendor-list/vendor-list.component';
import { VendorFormComponent } from './pages/vendor-form/vendor-form.component';
import { OutwardListComponent } from './pages/outward-list/outward-list.component';
import { OutwardFormComponent } from './pages/outward-form/outward-form.component';
import { OutwardDetailComponent } from './pages/outward-detail/outward-detail.component';
import { InwardListComponent } from './pages/inward-list/inward-list.component';
import { InwardFormComponent } from './pages/inward-form/inward-form.component';
import { InwardDetailComponent } from './pages/inward-detail/inward-detail.component';
import { ApprovalsListComponent } from './pages/approvals/approvals-list.component';
import { ApprovalDetailComponent } from './pages/approvals/approval-detail.component';
import { GatepassListComponent } from './pages/gatepasses/gatepass-list.component';
import { GatepassDetailComponent } from './pages/gatepasses/gatepass-detail.component';
import { SecurityVerifyComponent } from './pages/security/security-verify.component';
import { ReportsComponent } from './pages/reports/reports.component';
import { AuditLogsComponent } from './pages/audit-logs/audit-logs.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { SettingsComponent } from './pages/settings/settings.component';
import { UsersListComponent } from './pages/users-list/users-list.component';
import { RolesListComponent } from './pages/roles-list/roles-list.component';
import { PermissionsListComponent } from './pages/permissions-list/permissions-list.component';
import { RolePermissionsListComponent } from './pages/role-permissions-list/role-permissions-list.component';
import { NotificationsListComponent } from './pages/notifications-list/notifications-list.component';
import { AttachmentsListComponent } from './pages/attachments-list/attachments-list.component';
import { EmailLogsListComponent } from './pages/email-logs-list/email-logs-list.component';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'vendors', component: VendorListComponent, canActivate: [AuthGuard] },
  { path: 'vendors/new', component: VendorFormComponent, canActivate: [AuthGuard] },
  { path: 'vendors/:id/edit', component: VendorFormComponent, canActivate: [AuthGuard] },
  { path: 'outward-requests', component: OutwardListComponent, canActivate: [AuthGuard] },
  { path: 'outward-requests/new', component: OutwardFormComponent, canActivate: [AuthGuard] },
  { path: 'outward-requests/:id', component: OutwardDetailComponent, canActivate: [AuthGuard] },
  { path: 'inward-requests', component: InwardListComponent, canActivate: [AuthGuard] },
  { path: 'inward-requests/new', component: InwardFormComponent, canActivate: [AuthGuard] },
  { path: 'inward-requests/:id', component: InwardDetailComponent, canActivate: [AuthGuard] },
  { path: 'approvals', component: ApprovalsListComponent, canActivate: [AuthGuard] },
  { path: 'approvals/:id', component: ApprovalDetailComponent, canActivate: [AuthGuard] },
  { path: 'gatepasses', component: GatepassListComponent, canActivate: [AuthGuard] },
  { path: 'gatepasses/:id', component: GatepassDetailComponent, canActivate: [AuthGuard] },
  { path: 'security/verify', component: SecurityVerifyComponent, canActivate: [AuthGuard] },
  { path: 'reports', component: ReportsComponent, canActivate: [AuthGuard] },
  { path: 'audit-logs', component: AuditLogsComponent, canActivate: [AuthGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard] },
  { path: 'settings', component: SettingsComponent, canActivate: [AuthGuard] },
  { path: 'users', component: UsersListComponent, canActivate: [AuthGuard] },
  { path: 'roles', component: RolesListComponent, canActivate: [AuthGuard] },
  { path: 'permissions', component: PermissionsListComponent, canActivate: [AuthGuard] },
  { path: 'role-permissions', component: RolePermissionsListComponent, canActivate: [AuthGuard] },
  { path: 'notifications-mgmt', component: NotificationsListComponent, canActivate: [AuthGuard] },
  { path: 'attachments-mgmt', component: AttachmentsListComponent, canActivate: [AuthGuard] },
  { path: 'email-logs', component: EmailLogsListComponent, canActivate: [AuthGuard] },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: 'dashboard' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
