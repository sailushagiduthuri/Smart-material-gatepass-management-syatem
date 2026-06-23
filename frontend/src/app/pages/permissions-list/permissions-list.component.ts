import { Component, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PermissionService, Permission } from '../../services/permission.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-permissions-list',
  templateUrl: './permissions-list.component.html',
  styleUrls: ['./permissions-list.component.css'],
})
export class PermissionsListComponent implements OnInit {
  permissions: Permission[] = [];
  dataSource = new MatTableDataSource<Permission>([]);
  displayedColumns: string[] = ['name', 'description', 'actions'];
  loading = false;
  error = '';

  permissionForm: FormGroup;
  isEdit = false;
  selectedPermissionId?: number;

  @ViewChild('permissionDialog') permissionDialog!: TemplateRef<any>;

  constructor(
    private permissionService: PermissionService,
    private fb: FormBuilder,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.permissionForm = this.fb.group({
      permission_name: ['', Validators.required],
      description: [''],
    });
  }

  ngOnInit(): void {
    this.loadPermissions();
  }

  loadPermissions(): void {
    this.loading = true;
    this.error = '';
    this.permissionService.listPermissions().subscribe({
      next: (res) => {
        this.permissions = res;
        this.dataSource.data = this.permissions;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load permissions';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  openCreateDialog(): void {
    this.isEdit = false;
    this.selectedPermissionId = undefined;
    this.permissionForm.reset();
    this.dialog.open(this.permissionDialog, { width: '450px' });
  }

  openEditDialog(perm: Permission): void {
    this.isEdit = true;
    this.selectedPermissionId = perm.id;
    this.permissionForm.reset({
      permission_name: perm.permission_name,
      description: perm.description || '',
    });
    this.dialog.open(this.permissionDialog, { width: '450px' });
  }

  savePermission(): void {
    if (this.permissionForm.invalid) {
      return;
    }

    this.loading = true;
    const payload = this.permissionForm.value;

    if (this.isEdit && this.selectedPermissionId) {
      this.permissionService.updatePermission(this.selectedPermissionId, payload).subscribe({
        next: () => {
          this.snackBar.open('Permission updated successfully', 'Close', { duration: 2500 });
          this.dialog.closeAll();
          this.loadPermissions();
        },
        error: (err) => {
          this.snackBar.open(err?.error?.message || 'Update failed', 'Close', { duration: 3000 });
          this.loading = false;
        },
        complete: () => {
          this.loading = false;
        },
      });
    } else {
      this.permissionService.createPermission(payload).subscribe({
        next: () => {
          this.snackBar.open('Permission created successfully', 'Close', { duration: 2500 });
          this.dialog.closeAll();
          this.loadPermissions();
        },
        error: (err) => {
          this.snackBar.open(err?.error?.message || 'Creation failed', 'Close', { duration: 3000 });
          this.loading = false;
        },
        complete: () => {
          this.loading = false;
        },
      });
    }
  }

  deletePermission(perm: Permission): void {
    if (!confirm(`Are you sure you want to delete permission: ${perm.permission_name}?`)) {
      return;
    }

    this.permissionService.deletePermission(perm.id).subscribe({
      next: () => {
        this.snackBar.open('Permission deleted successfully', 'Close', { duration: 2500 });
        this.loadPermissions();
      },
      error: (err) => {
        this.snackBar.open(err?.error?.message || 'Deletion failed', 'Close', { duration: 3000 });
      },
    });
  }
}
