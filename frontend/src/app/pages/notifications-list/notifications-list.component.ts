import { Component, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NotificationMgmtService, NotificationItem } from '../../services/notification-mgmt.service';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-notifications-list',
  templateUrl: './notifications-list.component.html',
  styleUrls: ['./notifications-list.component.css'],
})
export class NotificationsListComponent implements OnInit {
  notifications: NotificationItem[] = [];
  dataSource = new MatTableDataSource<NotificationItem>([]);
  displayedColumns: string[] = ['title', 'message', 'user', 'date', 'status', 'actions'];
  loading = false;
  error = '';
  isAdmin = false;

  users: User[] = [];
  notificationForm: FormGroup;

  @ViewChild('notificationDialog') notificationDialog!: TemplateRef<any>;

  constructor(
    private notificationService: NotificationMgmtService,
    private userService: UserService,
    private authService: AuthService,
    private fb: FormBuilder,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.notificationForm = this.fb.group({
      user_id: [null, Validators.required],
      title: ['', Validators.required],
      message: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    const currentUser = this.authService.getCurrentUser();
    this.isAdmin = currentUser?.role === 'Admin';
    
    // adjust display column if not admin (no need to show who it belongs to since it's themselves)
    if (!this.isAdmin) {
      this.displayedColumns = ['title', 'message', 'date', 'status', 'actions'];
    }

    this.loadNotifications();
    if (this.isAdmin) {
      this.loadUsers();
    }
  }

  loadNotifications(): void {
    this.loading = true;
    this.error = '';
    this.notificationService.listNotifications().subscribe({
      next: (res) => {
        this.notifications = res;
        
        // resolve user display names if admin
        if (this.isAdmin && this.users.length) {
          this.matchUsernames();
        }
        this.dataSource.data = this.notifications;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load notifications';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  loadUsers(): void {
    this.userService.listUsers(1, 100).subscribe({
      next: (res) => {
        this.users = res.data;
        if (this.notifications.length) {
          this.matchUsernames();
        }
      },
    });
  }

  matchUsernames(): void {
    this.notifications.forEach((item) => {
      const match = this.users.find((u) => u.id === item.user_id);
      if (match) {
        item.username = match.username;
      } else {
        item.username = `User #${item.user_id}`;
      }
    });
  }

  openCreateDialog(): void {
    this.notificationForm.reset();
    this.dialog.open(this.notificationDialog, { width: '500px' });
  }

  saveNotification(): void {
    if (this.notificationForm.invalid) {
      return;
    }

    this.loading = true;
    const { user_id, title, message } = this.notificationForm.value;

    this.notificationService.createNotification(user_id, title, message).subscribe({
      next: () => {
        this.snackBar.open('Notification created successfully', 'Close', { duration: 2500 });
        this.dialog.closeAll();
        this.loadNotifications();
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

  markAsRead(item: NotificationItem): void {
    this.notificationService.markAsRead(item.id).subscribe({
      next: () => {
        this.snackBar.open('Notification marked as read', 'Close', { duration: 2000 });
        this.loadNotifications();
      },
      error: (err) => {
        this.snackBar.open(err?.error?.message || 'Action failed', 'Close', { duration: 3000 });
      },
    });
  }

  deleteNotification(item: NotificationItem): void {
    if (!confirm('Are you sure you want to delete this notification?')) {
      return;
    }

    this.notificationService.deleteNotification(item.id).subscribe({
      next: () => {
        this.snackBar.open('Notification deleted successfully', 'Close', { duration: 2000 });
        this.loadNotifications();
      },
      error: (err) => {
        this.snackBar.open(err?.error?.message || 'Deletion failed', 'Close', { duration: 3000 });
      },
    });
  }
}
