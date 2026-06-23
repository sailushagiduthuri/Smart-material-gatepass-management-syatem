import { Component, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { UserService } from '../../services/user.service';
import { RoleService, Role } from '../../services/role.service';
import { VendorService } from '../../services/vendor.service';
import { Vendor } from '../../models/vendor.model';
import { User } from '../../models/user.model';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-users-list',
  templateUrl: './users-list.component.html',
  styleUrls: ['./users-list.component.css'],
})
export class UsersListComponent implements OnInit {
  users: User[] = [];
  dataSource = new MatTableDataSource<User>([]);
  displayedColumns: string[] = ['username', 'fullName', 'email', 'role', 'department', 'status', 'actions'];
  
  total = 0;
  page = 1;
  limit = 10;
  search = '';
  loading = false;
  error = '';

  roles: Role[] = [];
  vendors: Vendor[] = [];

  userForm: FormGroup;
  isEdit = false;
  selectedUserId?: number;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('userDialog') userDialog!: TemplateRef<any>;

  constructor(
    private userService: UserService,
    private roleService: RoleService,
    private vendorService: VendorService,
    private fb: FormBuilder,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private route: ActivatedRoute
  ) {
    this.userForm = this.fb.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: [''],
      full_name: ['', Validators.required],
      phone: [''],
      role_id: [null, Validators.required],
      vendor_id: [null],
      department: [''],
      status: ['active'],
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.search = params['search'] || '';
      this.loadUsers();
    });
    this.loadRoles();
    this.loadVendors();
  }

  loadUsers(): void {
    this.loading = true;
    this.userService.listUsers(this.page, this.limit, this.search).subscribe({
      next: (res) => {
        this.users = res.data;
        this.total = res.total;
        this.dataSource.data = this.users;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load users';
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

  loadVendors(): void {
    this.vendorService.listVendors(1, 100).subscribe({
      next: (res) => {
        this.vendors = res.data;
      },
    });
  }

  onSearch(): void {
    this.page = 1;
    this.loadUsers();
  }

  onPageChange(event: any): void {
    this.page = event.pageIndex + 1;
    this.limit = event.pageSize;
    this.loadUsers();
  }

  openCreateDialog(): void {
    this.isEdit = false;
    this.selectedUserId = undefined;
    this.userForm.reset({ status: 'active' });
    this.userForm.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.userForm.get('password')?.updateValueAndValidity();
    
    this.dialog.open(this.userDialog, { width: '560px' });
  }

  openEditDialog(user: User): void {
    this.isEdit = true;
    this.selectedUserId = user.id;
    this.userForm.reset({
      username: user.username,
      email: user.email,
      password: '',
      full_name: user.full_name || user.fullName,
      phone: user.phone || '',
      role_id: user.role_id,
      vendor_id: user.vendor_id || null,
      department: user.department || '',
      status: user.status || 'active',
    });

    this.userForm.get('password')?.clearValidators();
    this.userForm.get('password')?.updateValueAndValidity();

    this.dialog.open(this.userDialog, { width: '560px' });
  }

  saveUser(): void {
    if (this.userForm.invalid) {
      return;
    }

    this.loading = true;
    const formVal = this.userForm.value;
    
    if (this.isEdit && this.selectedUserId) {
      const payload = {
        username: formVal.username,
        email: formVal.email,
        full_name: formVal.full_name,
        phone: formVal.phone,
        role_id: formVal.role_id,
        vendor_id: formVal.vendor_id || null,
        department: formVal.department,
        status: formVal.status,
      };

      this.userService.updateUser(this.selectedUserId, payload).subscribe({
        next: () => {
          this.snackBar.open('User updated successfully', 'Close', { duration: 2500 });
          this.dialog.closeAll();
          this.loadUsers();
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
      const payload = {
        username: formVal.username,
        email: formVal.email,
        password: formVal.password,
        full_name: formVal.full_name,
        phone: formVal.phone,
        role_id: formVal.role_id,
        vendor_id: formVal.vendor_id || null,
        department: formVal.department,
      };

      this.userService.createUser(payload).subscribe({
        next: () => {
          this.snackBar.open('User created successfully', 'Close', { duration: 2500 });
          this.dialog.closeAll();
          this.loadUsers();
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

  deleteUser(user: User): void {
    if (!confirm(`Are you sure you want to deactivate user: ${user.username}?`)) {
      return;
    }

    this.userService.deleteUser(user.id).subscribe({
      next: () => {
        this.snackBar.open('User deactivated successfully', 'Close', { duration: 2500 });
        this.loadUsers();
      },
      error: (err) => {
        this.snackBar.open(err?.error?.message || 'Deactivation failed', 'Close', { duration: 3000 });
      },
    });
  }
}
