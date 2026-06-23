import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Vendor } from '../../models/vendor.model';
import { VendorService } from '../../services/vendor.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { VendorFormComponent } from '../vendor-form/vendor-form.component';

@Component({
  selector: 'app-vendor-list',
  templateUrl: './vendor-list.component.html',
  styleUrls: ['./vendor-list.component.css'],
})
export class VendorListComponent implements OnInit {
  vendors: Vendor[] = [];
  dataSource = new MatTableDataSource<Vendor>([]);
  displayedColumns: string[] = ['code', 'name', 'contact', 'status', 'actions'];
  total = 0;
  page = 1;
  limit = 10;
  search = '';
  status = '';
  loading = false;
  error = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private vendorService: VendorService, private router: Router, private route: ActivatedRoute, private dialog: MatDialog, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.status = params['status'] || '';
      this.search = params['search'] || '';
      this.loadVendors();
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  exportCSV(): void {
    const rows = this.dataSource.data.map((v) => ({
      Code: v.code,
      Name: v.name,
      Contact: v.contact_person,
      Email: v.email,
      Phone: v.phone,
      GST: v.gst_number,
      Status: v.status,
    }));
    const csv = this.toCSV(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'vendors.csv');
    this.snackBar.open('Exported CSV', 'Close', { duration: 2500 });
  }

  exportExcel(): void {
    const ws = XLSX.utils.json_to_sheet(this.dataSource.data.map((v) => ({
      Code: v.code,
      Name: v.name,
      Contact: v.contact_person,
      Email: v.email,
      Phone: v.phone,
      GST: v.gst_number,
      Status: v.status,
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Vendors');
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([wbout], { type: 'application/octet-stream' }), 'vendors.xlsx');
    this.snackBar.open('Exported Excel', 'Close', { duration: 2500 });
  }

  private toCSV(objArray: any[]): string {
    if (!objArray || !objArray.length) return '';
    const keys = Object.keys(objArray[0]);
    const lines = [keys.join(',')];
    for (const row of objArray) {
      lines.push(keys.map((k) => '"' + (row[k] ?? '') + '"').join(','));
    }
    return lines.join('\n');
  }

  loadVendors(): void {
    this.loading = true;
    this.vendorService.listVendors(this.page, this.limit, this.search, this.status).subscribe({
      next: (response) => {
        this.vendors = response.data;
        this.total = response.total;
        this.dataSource.data = this.vendors;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load vendors';
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  onSearch(): void {
    this.page = 1;
    this.loadVendors();
  }

  onPageChange(page: number): void {
    this.page = page;
    this.loadVendors();
  }

  createVendor(): void {
    const ref = this.dialog.open(VendorFormComponent, { width: '760px', data: {} });
    ref.afterClosed().subscribe((res) => {
      if (res?.success) {
        this.loadVendors();
      }
    });
  }

  editVendor(id: number): void {
    const ref = this.dialog.open(VendorFormComponent, { width: '760px', data: { id } });
    ref.afterClosed().subscribe((res) => {
      if (res?.success) {
        this.loadVendors();
      }
    });
  }

  deleteVendor(id: number): void {
    if (!confirm('Are you sure you want to delete this vendor?')) {
      return;
    }
    this.vendorService.deleteVendor(id).subscribe({
      next: () => this.loadVendors(),
      error: (err) => (this.error = err?.error?.message || 'Delete failed'),
    });
  }
}
