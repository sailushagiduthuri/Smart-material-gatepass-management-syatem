import { Component, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RoleService, Role } from '../../services/role.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-roles-list',
  templateUrl: './roles-list.component.html',
  styleUrls: ['./roles-list.component.css'],
})
export class RolesListComponent implements OnInit {
  roles: Role[] = [];
  dataSource = new MatTableDataSource<Role>([]);
  displayedColumns: string[] = ['name', 'description', 'actions'];
  loading = false;
  error = '';

  roleForm: FormGroup;
  isEdit = false;
  selectedRoleId?: number;

  @ViewChild('roleDialog') roleDialog!: TemplateRef<any>;

  constructor(
    private roleService: RoleService,
    private fb: FormBuilder,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.roleForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
    });
  }

  ngOnInit(): void {
    this.loadRoles();
  }

  loadRoles(): void {
    this.loading = true;
    this.error = '';
    this.roleService.listRoles().subscribe({
      next: (res) => {
        this.roles = res;
        this.dataSource.data = this.roles;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load roles';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  openCreateDialog(): void {
    this.isEdit = false;
    this.selectedRoleId = undefined;
    this.roleForm.reset();
    this.dialog.open(this.roleDialog, { width: '450px' });
  }

  openEditDialog(role: Role): void {
    this.isEdit = true;
    this.selectedRoleId = role.id;
    this.roleForm.reset({
      name: role.name,
      description: role.description || '',
    });
    this.dialog.open(this.roleDialog, { width: '450px' });
  }

  saveRole(): void {
    if (this.roleForm.invalid) {
      return;
    }

    this.loading = true;
    const payload = this.roleForm.value;

    if (this.isEdit && this.selectedRoleId) {
      this.roleService.updateRole(this.selectedRoleId, payload).subscribe({
        next: () => {
          this.snackBar.open('Role updated successfully', 'Close', { duration: 2500 });
          this.dialog.closeAll();
          this.loadRoles();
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
      this.roleService.createRole(payload).subscribe({
        next: () => {
          this.snackBar.open('Role created successfully', 'Close', { duration: 2500 });
          this.dialog.closeAll();
          this.loadRoles();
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

  deleteRole(role: Role): void {
    if (!confirm(`Are you sure you want to delete role: ${role.name}?`)) {
      return;
    }

    this.roleService.deleteRole(role.id).subscribe({
      next: () => {
        this.snackBar.open('Role deleted successfully', 'Close', { duration: 2500 });
        this.loadRoles();
      },
      error: (err) => {
        this.snackBar.open(err?.error?.message || 'Deletion failed', 'Close', { duration: 3000 });
      },
    });
  }
}
