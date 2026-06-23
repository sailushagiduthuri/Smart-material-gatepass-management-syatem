import { Component, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { EmailLogsService, EmailLog } from '../../services/email-logs.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-email-logs-list',
  templateUrl: './email-logs-list.component.html',
  styleUrls: ['./email-logs-list.component.css'],
})
export class EmailLogsListComponent implements OnInit {
  logs: EmailLog[] = [];
  dataSource = new MatTableDataSource<EmailLog>([]);
  displayedColumns: string[] = ['toAddress', 'subject', 'status', 'createdAt', 'actions'];
  
  total = 0;
  page = 1;
  limit = 10;
  search = '';
  status = '';
  loading = false;
  error = '';

  selectedLog?: EmailLog;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('detailDialog') detailDialog!: TemplateRef<any>;

  constructor(
    private emailLogsService: EmailLogsService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.status = params['status'] || '';
      this.search = params['search'] || '';
      this.loadLogs();
    });
  }

  loadLogs(): void {
    this.loading = true;
    this.error = '';
    this.emailLogsService.listEmailLogs(this.page, this.limit, this.search, this.status).subscribe({
      next: (res) => {
        this.logs = res.data;
        this.total = res.pagination?.total || 0;
        this.dataSource.data = this.logs;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load email logs';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  onSearch(): void {
    this.page = 1;
    this.loadLogs();
  }

  onPageChange(event: any): void {
    this.page = event.pageIndex + 1;
    this.limit = event.pageSize;
    this.loadLogs();
  }

  viewDetail(log: EmailLog): void {
    this.selectedLog = log;
    this.dialog.open(this.detailDialog, { width: '600px' });
  }
}
