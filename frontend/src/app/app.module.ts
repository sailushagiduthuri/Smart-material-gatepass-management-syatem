import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTabsModule } from '@angular/material/tabs';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { LayoutModule } from '@angular/cdk/layout';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AppShellComponent } from './layout/app-shell/app-shell.component';
import { SidebarComponent } from './layout/sidebar/sidebar.component';
import { TopbarComponent } from './layout/topbar/topbar.component';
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
import { ProfileComponent } from './pages/profile/profile.component';
import { SettingsComponent } from './pages/settings/settings.component';
import { TokenInterceptor } from './interceptors/token.interceptor';
import { ReportsComponent } from './pages/reports/reports.component';
import { AuditLogsComponent } from './pages/audit-logs/audit-logs.component';
import { UsersListComponent } from './pages/users-list/users-list.component';
import { RolesListComponent } from './pages/roles-list/roles-list.component';
import { PermissionsListComponent } from './pages/permissions-list/permissions-list.component';
import { RolePermissionsListComponent } from './pages/role-permissions-list/role-permissions-list.component';
import { NotificationsListComponent } from './pages/notifications-list/notifications-list.component';
import { AttachmentsListComponent } from './pages/attachments-list/attachments-list.component';
import { EmailLogsListComponent } from './pages/email-logs-list/email-logs-list.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    DashboardComponent,
    VendorListComponent,
    VendorFormComponent,
    OutwardListComponent,
    OutwardFormComponent,
    OutwardDetailComponent,
    InwardListComponent,
    InwardFormComponent,
    InwardDetailComponent,
    ApprovalsListComponent,
    ApprovalDetailComponent,
    GatepassListComponent,
    GatepassDetailComponent,
    SecurityVerifyComponent,
    ProfileComponent,
    SettingsComponent,
    ReportsComponent,
    AuditLogsComponent,
    AppShellComponent,
    SidebarComponent,
    TopbarComponent,
    UsersListComponent,
    RolesListComponent,
    PermissionsListComponent,
    RolePermissionsListComponent,
    NotificationsListComponent,
    AttachmentsListComponent,
    EmailLogsListComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    AppRoutingModule,
    MatCheckboxModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatSidenavModule,
    MatListModule,
    MatMenuModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatSelectModule,
    MatToolbarModule,
    MatSnackBarModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatTabsModule,
    MatBadgeModule,
    MatTooltipModule,
    MatDividerModule,
    LayoutModule,
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: TokenInterceptor, multi: true },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
