import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { OutwardService } from '../../services/outward.service';
import { VendorService } from '../../services/vendor.service';
import { Vendor } from '../../models/vendor.model';

@Component({
  selector: 'app-outward-form',
  templateUrl: './outward-form.component.html',
  styleUrls: ['./outward-form.component.css'],
})
export class OutwardFormComponent implements OnInit {
  outwardForm: FormGroup;
  loading = false;
  error = '';
  vendors: Vendor[] = [];
  presetMaterials = [
    { name: 'Steel Plates (Grade A)', code: 'BHEL-STEEL-001' },
    { name: 'Welding Electrodes (E7018)', code: 'BHEL-WELD-002' },
    { name: 'Fasteners & Bolts (M20)', code: 'BHEL-FAST-003' },
    { name: 'Seamless Pipes (2 inch)', code: 'BHEL-PIPE-004' },
    { name: 'Paints & Primers', code: 'BHEL-PAINT-005' },
    { name: 'Finished Pressure Vessel Components', code: 'BHEL-VESSEL-006' },
    { name: 'Flanges (Class 150)', code: 'BHEL-FLANGE-007' },
    { name: 'Gaskets (Spiral Wound)', code: 'BHEL-GASKET-008' }
  ];

  constructor(
    private fb: FormBuilder,
    private outwardService: OutwardService,
    private vendorService: VendorService,
    private router: Router
  ) {
    this.outwardForm = this.fb.group({
      vendor_id: [null, Validators.required],
      material_name: ['', Validators.required],
      material_code: ['', Validators.required],
      quantity: [0, [Validators.required, Validators.min(0.01)]],
      unit: ['Nos', Validators.required],
      purpose: ['', Validators.required],
      vehicle_number: ['', Validators.required],
      expected_return_date: [''],
    });
  }

  ngOnInit(): void {
    this.loadVendors();
  }

  loadVendors(): void {
    this.vendorService.listVendors(1, 100, '', 'approved').subscribe({
      next: (response) => {
        this.vendors = response.data;
        if (this.vendors && this.vendors.length === 1) {
          this.outwardForm.patchValue({ vendor_id: this.vendors[0].id });
        }
      },
      error: () => {
        this.error = 'Unable to load approved vendors';
      },
    });
  }

  isCustomMaterial = false;

  onMaterialChange(materialName: string): void {
    if (materialName === 'Custom...') {
      this.isCustomMaterial = true;
      this.outwardForm.patchValue({
        material_name: '',
        material_code: ''
      });
    } else {
      this.isCustomMaterial = false;
      const selected = this.presetMaterials.find(m => m.name === materialName);
      if (selected) {
        this.outwardForm.patchValue({
          material_code: selected.code
        });
      }
    }
  }

  resetToOptions(): void {
    this.isCustomMaterial = false;
    this.outwardForm.patchValue({
      material_name: '',
      material_code: ''
    });
  }

  submit(): void {
    if (this.outwardForm.invalid) {
      return;
    }
    this.loading = true;
    this.error = '';

    this.outwardService.createOutward(this.outwardForm.value).subscribe({
      next: () => this.router.navigate(['/outward-requests']),
      error: (err) => {
        this.error = err?.error?.message || 'Failed to create outward request';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/outward-requests']);
  }
}
