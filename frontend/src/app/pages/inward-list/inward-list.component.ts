import { Component, OnInit, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { InwardRequest } from '../../models/inward-request.model';
import { InwardService } from '../../services/inward.service';
import { EventBusService } from '../../services/event-bus.service';
import { Subscription } from 'rxjs';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';

@Component({
  selector: 'app-inward-list',
  templateUrl: './inward-list.component.html',
  styleUrls: ['./inward-list.component.css'],
})
export class InwardListComponent implements OnInit, AfterViewInit, OnDestroy {
  inwardRequests: InwardRequest[] = [];
  dataSource = new MatTableDataSource<InwardRequest>([]);
  displayedColumns: string[] = ['reference_gatepass', 'material_name', 'material_code', 'vendor_name', 'quantity', 'status', 'actions'];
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

  constructor(private inwardService: InwardService, private router: Router, private route: ActivatedRoute, private eventBus: EventBusService) {}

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
    this.inwardService.listInward(this.page, this.limit, this.search, this.status).subscribe({
      next: (response) => {
        this.inwardRequests = response.data;
        this.total = response.total;
        this.dataSource.data = this.inwardRequests;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Error loading inward requests';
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
    this.router.navigate(['/inward-requests/new']);
  }

  viewRequest(id: number): void {
    this.router.navigate([`/inward-requests/${id}`]);
  }
}
