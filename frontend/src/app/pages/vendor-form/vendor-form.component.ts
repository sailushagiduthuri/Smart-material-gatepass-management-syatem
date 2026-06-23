import { Component, OnInit, Inject, Optional } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Vendor } from '../../models/vendor.model';
import { VendorService } from '../../services/vendor.service';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-vendor-form',
  templateUrl: './vendor-form.component.html',
  styleUrls: ['./vendor-form.component.css'],
})
export class VendorFormComponent implements OnInit {
  vendorForm: FormGroup;
  isEdit = false;
  loading = false;
  error = '';
  vendorId?: number;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private vendorService: VendorService,
    @Optional() private dialogRef?: MatDialogRef<VendorFormComponent>,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData?: any,
    private snackBar?: MatSnackBar
  ) {
    this.vendorForm = this.fb.group({
      code: ['', Validators.required],
      name: ['', Validators.required],
      contact_person: [''],
      email: ['', [Validators.email]],
      phone: [''],
      address: [''],
      gst_number: [''],
      status: ['pending', Validators.required],
    });
  }

  ngOnInit(): void {
    // support dialog mode where dialogData may contain `id` or `vendor`
    if (this.dialogData) {
      if (this.dialogData.vendor) {
        this.vendorForm.patchValue(this.dialogData.vendor);
        this.isEdit = !!this.dialogData.vendor.id;
        this.vendorId = this.dialogData.vendor.id;
      } else if (this.dialogData.id) {
        this.vendorId = Number(this.dialogData.id);
        this.isEdit = !!this.vendorId;
        if (this.isEdit) {
          this.loadVendor(this.vendorId);
        }
      }
      return;
    }

    this.vendorId = Number(this.route.snapshot.paramMap.get('id')) || undefined;
    this.isEdit = !!this.vendorId;
    if (this.isEdit && this.vendorId) {
      this.loadVendor(this.vendorId);
    }
  }

  loadVendor(id: number): void {
    this.loading = true;
    this.vendorService.getVendor(id).subscribe({
      next: (response) => {
        this.vendorForm.patchValue(response.data);
      },
      error: (err) => {
        this.error = err?.error?.message || 'Unable to load vendor';
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  submit(): void {
    if (this.vendorForm.invalid) {
      return;
    }
    this.loading = true;
    this.error = '';
    const payload: Vendor = this.vendorForm.value;

    const action$ = this.isEdit && this.vendorId
      ? this.vendorService.updateVendor(this.vendorId, payload)
      : this.vendorService.createVendor(payload);

    action$.subscribe({
      next: (res) => {
        if (this.dialogRef) {
          this.dialogRef.close({ success: true, vendor: res?.data || payload });
          this.snackBar?.open('Vendor saved', 'Close', { duration: 2500 });
        } else {
          this.snackBar?.open('Vendor saved', 'Close', { duration: 2000 });
          this.router.navigate(['/vendors']);
        }
      },
      error: (err) => {
        this.error = err?.error?.message || 'Vendor save failed';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  cancel(): void {
    if (this.dialogRef) {
      this.dialogRef.close();
      return;
    }
    this.router.navigate(['/vendors']);
  }
}
