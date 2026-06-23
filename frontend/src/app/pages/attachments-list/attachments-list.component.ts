import { Component, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { AttachmentMgmtService, AttachmentItem } from '../../services/attachment-mgmt.service';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-attachments-list',
  templateUrl: './attachments-list.component.html',
  styleUrls: ['./attachments-list.component.css'],
})
export class AttachmentsListComponent implements OnInit {
  attachments: AttachmentItem[] = [];
  dataSource = new MatTableDataSource<AttachmentItem>([]);
  displayedColumns: string[] = ['fileName', 'referenceType', 'referenceId', 'uploadedBy', 'uploadedAt', 'actions'];
  loading = false;
  error = '';
  isAdmin = false;

  users: User[] = [];
  uploading = false;
  selectedFile: File | null = null;
  requestType = '';
  requestId?: number;

  @ViewChild('uploadDialog') uploadDialog!: TemplateRef<any>;

  constructor(
    private attachmentService: AttachmentMgmtService,
    private userService: UserService,
    private authService: AuthService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const currentUser = this.authService.getCurrentUser();
    this.isAdmin = currentUser?.role === 'Admin';
    this.loadAttachments();
    this.loadUsers();
  }

  loadAttachments(): void {
    this.loading = true;
    this.error = '';
    this.attachmentService.listAttachments().subscribe({
      next: (res) => {
        this.attachments = res;
        this.matchUsernames();
        this.dataSource.data = this.attachments;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load attachments';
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
        if (this.attachments.length) {
          this.matchUsernames();
        }
      },
    });
  }

  matchUsernames(): void {
    this.attachments.forEach((item) => {
      if (item.uploaded_by) {
        const match = this.users.find((u) => u.id === item.uploaded_by);
        (item as any).username = match ? match.username : `User #${item.uploaded_by}`;
      } else {
        (item as any).username = 'System / Public';
      }
    });
  }

  openUploadDialog(): void {
    this.selectedFile = null;
    this.requestType = '';
    this.requestId = undefined;
    this.dialog.open(this.uploadDialog, { width: '450px' });
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  uploadAttachment(): void {
    if (!this.selectedFile) {
      return;
    }

    this.uploading = true;
    this.attachmentService.uploadAttachment(this.selectedFile, this.requestType || undefined, this.requestId).subscribe({
      next: () => {
        this.snackBar.open('File uploaded successfully', 'Close', { duration: 2500 });
        this.dialog.closeAll();
        this.loadAttachments();
      },
      error: (err) => {
        this.snackBar.open(err?.error?.message || 'Upload failed', 'Close', { duration: 3000 });
        this.uploading = false;
      },
      complete: () => {
        this.uploading = false;
      },
    });
  }

  downloadAttachment(item: AttachmentItem): void {
    this.snackBar.open('Downloading file...', 'Close', { duration: 1500 });
    this.attachmentService.downloadAttachment(item.id).subscribe({
      next: (blob) => {
        saveAs(blob, item.file_name);
      },
      error: (err) => {
        this.snackBar.open(err?.error?.message || 'Download failed', 'Close', { duration: 3000 });
      },
    });
  }

  deleteAttachment(item: AttachmentItem): void {
    if (!confirm(`Are you sure you want to permanently delete attachment: ${item.file_name}?`)) {
      return;
    }

    this.attachmentService.deleteAttachment(item.id).subscribe({
      next: () => {
        this.snackBar.open('Attachment deleted successfully', 'Close', { duration: 2000 });
        this.loadAttachments();
      },
      error: (err) => {
        this.snackBar.open(err?.error?.message || 'Deletion failed', 'Close', { duration: 3000 });
      },
    });
  }
}
