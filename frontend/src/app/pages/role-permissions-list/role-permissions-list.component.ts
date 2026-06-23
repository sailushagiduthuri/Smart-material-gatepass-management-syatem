import { Component, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RolePermissionService, RolePermission } from '../../services/role-permission.service';
import { RoleService, Role } from '../../services/role.service';
import { PermissionService, Permission } from '../../services/permission.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-role-permissions-list',
  templateUrl: './role-permissions-list.component.html',
  styleUrls: ['./role-permissions-list.component.css'],
})
export class RolePermissionsListComponent implements OnInit {
  rolePermissions: RolePermission[] = [];
  dataSource = new MatTableDataSource<RolePermission>([]);
  displayedColumns: string[] = ['role', 'permission', 'actions'];
  loading = false;
  error = '';

  roles: Role[] = [];
  permissions: Permission[] = [];

  associationForm: FormGroup;

  @ViewChild('assignDialog') assignDialog!: TemplateRef<any>;

  constructor(
    private rolePermissionService: RolePermissionService,
    private roleService: RoleService,
    private permissionService: PermissionService,
    private fb: FormBuilder,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.associationForm = this.fb.group({
      role_id: [null, Validators.required],
      permission_id: [null, Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadRolePermissions();
    this.loadRoles();
    this.loadPermissions();
  }

  loadRolePermissions(): void {
    this.loading = true;
    this.error = '';
    this.rolePermissionService.listRolePermissions().subscribe({
      next: (res) => {
        this.rolePermissions = res;
        this.dataSource.data = this.rolePermissions;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load role permissions';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  loadRoles(): void {
    this.roleService.listRoles().subscribe({
      next: (res) => {
        this.roles = res;
      },
    });
  }

  loadPermissions(): void {
    this.permissionService.listPermissions().subscribe({
      next: (res) => {
        this.permissions = res;
      },
    });
  }

  openAssignDialog(): void {
    this.associationForm.reset();
    this.dialog.open(this.assignDialog, { width: '450px' });
  }

  saveAssignment(): void {
    if (this.associationForm.invalid) {
      return;
    }

    this.loading = true;
    const { role_id, permission_id } = this.associationForm.value;

    this.rolePermissionService.assignPermission(role_id, permission_id).subscribe({
      next: () => {
        this.snackBar.open('Permission mapped to role successfully', 'Close', { duration: 2500 });
        this.dialog.closeAll();
        this.loadRolePermissions();
      },
      error: (err) => {
        this.snackBar.open(err?.error?.message || 'Assignment failed', 'Close', { duration: 3000 });
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  removeMapping(item: RolePermission): void {
    if (!confirm(`Are you sure you want to revoke permission "${item.permission}" from role "${item.role}"?`)) {
      return;
    }

    this.rolePermissionService.removePermission(item.id).subscribe({
      next: () => {
        this.snackBar.open('Permission revoked successfully', 'Close', { duration: 2500 });
        this.loadRolePermissions();
      },
      error: (err) => {
        this.snackBar.open(err?.error?.message || 'Revocation failed', 'Close', { duration: 3000 });
      },
    });
  }
}
