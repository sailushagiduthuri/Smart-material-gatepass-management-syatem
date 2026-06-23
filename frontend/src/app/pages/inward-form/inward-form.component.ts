import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { InwardService } from '../../services/inward.service';
import { VendorService } from '../../services/vendor.service';
import { Vendor } from '../../models/vendor.model';

@Component({
  selector: 'app-inward-form',
  templateUrl: './inward-form.component.html',
  styleUrls: ['./inward-form.component.css'],
})
export class InwardFormComponent implements OnInit {
  inwardForm: FormGroup;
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
    private inwardService: InwardService,
    private vendorService: VendorService,
    private router: Router
  ) {
    this.inwardForm = this.fb.group({
      vendor_id: [null, Validators.required],
      reference_gatepass_number: [''],
      finished_item_details: ['', Validators.required],
      material_name: ['', Validators.required],
      material_code: [''],
      quantity: [0, [Validators.required, Validators.min(0.01)]],
      unit: ['Nos', Validators.required],
      vehicle_number: ['', Validators.required],
      return_date: [''],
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
          this.inwardForm.patchValue({ vendor_id: this.vendors[0].id });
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
      this.inwardForm.patchValue({
        material_name: '',
        material_code: ''
      });
    } else {
      this.isCustomMaterial = false;
      const selected = this.presetMaterials.find(m => m.name === materialName);
      if (selected) {
        this.inwardForm.patchValue({
          material_code: selected.code
        });
      }
    }
  }

  resetToOptions(): void {
    this.isCustomMaterial = false;
    this.inwardForm.patchValue({
      material_name: '',
      material_code: ''
    });
  }

  submit(): void {
    if (this.inwardForm.invalid) {
      return;
    }

    this.loading = true;
    this.error = '';

    this.inwardService.createInward(this.inwardForm.value).subscribe({
      next: () => this.router.navigate(['/inward-requests']),
      error: (err) => {
        this.error = err?.error?.message || 'Failed to create inward request';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/inward-requests']);
  }
}
