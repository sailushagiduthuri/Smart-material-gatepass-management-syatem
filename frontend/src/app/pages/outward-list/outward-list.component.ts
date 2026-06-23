import { Component, OnInit, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { OutwardRequest } from '../../models/outward-request.model';
import { OutwardService } from '../../services/outward.service';
import { EventBusService } from '../../services/event-bus.service';
import { Subscription } from 'rxjs';
import { Router, ActivatedRoute } from '@angular/router';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';

@Component({
  selector: 'app-outward-list',
  templateUrl: './outward-list.component.html',
  styleUrls: ['./outward-list.component.css'],
})
export class OutwardListComponent implements OnInit, AfterViewInit, OnDestroy {
  outwardRequests: OutwardRequest[] = [];
  dataSource = new MatTableDataSource<OutwardRequest>([]);
  displayedColumns: string[] = ['material_name', 'material_code', 'vendor_name', 'quantity', 'status', 'actions'];
  total = 0;
  page = 1;
  limit = 10;
  search = '';
  status = '';
  loading = false;
  error = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  private busSub?: Subscription;

  constructor(private outwardService: OutwardService, private router: Router, private route: ActivatedRoute, private eventBus: EventBusService) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.status = params['status'] || '';
      this.search = params['search'] || '';
      this.loadRequests();
    });
    this.busSub = this.eventBus.on('refreshRequests').subscribe(() => this.loadRequests());
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  ngOnDestroy(): void {
    this.busSub?.unsubscribe();
  }

  loadRequests(): void {
    this.loading = true;
    this.outwardService.listOutward(this.page, this.limit, this.search, this.status).subscribe({
      next: (response) => {
        this.outwardRequests = response.data;
        this.total = response.total;
        this.dataSource.data = this.outwardRequests;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Error loading outward requests';
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  onSearch(): void {
    this.page = 1;
    this.loadRequests();
  }

  onPageChange(page: number): void {
    this.page = page;
    this.loadRequests();
  }

  createRequest(): void {
    this.router.navigate(['/outward-requests/new']);
  }

  viewRequest(id: number): void {
    this.router.navigate([`/outward-requests/${id}`]);
  }
}
