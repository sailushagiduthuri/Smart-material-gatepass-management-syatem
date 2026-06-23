import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GatepassService } from '../../services/gatepass.service';
import { saveAs } from 'file-saver';
import QRCode from 'qrcode';

@Component({
  selector: 'app-gatepass-detail',
  templateUrl: './gatepass-detail.component.html',
  styleUrls: ['./gatepass-detail.component.css'],
})
export class GatepassDetailComponent implements OnInit {
  id?: number;
  gp: any = null;
  loading = false;
  qrDataUrl = '';
  errorMsg = '';

  constructor(private route: ActivatedRoute, private gpService: GatepassService) {}

  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    this.id = rawId ? Number(rawId) : undefined;
    if (this.id && this.id > 0) {
      this.load();
    } else {
      this.errorMsg = 'No gatepasses available';
    }
  }

  load(): void {
    this.loading = true;
    this.errorMsg = '';
    this.gpService.getGatepass(this.id!).subscribe({
      next: (res) => {
        this.gp = res.data;
        if (this.gp) {
          this.renderQr();
        } else {
          this.errorMsg = 'No gatepasses available';
        }
      },
      error: (err) => {
        this.errorMsg = err?.error?.message || 'No gatepasses available';
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }


  async renderQr(): Promise<void> {
    try {
      const text = JSON.stringify({ g: this.gp?.id, n: this.gp?.gatepass_number });
      this.qrDataUrl = await QRCode.toDataURL(text, { margin: 1, width: 220 });
    } catch (err) {
      console.error(err);
    }
  }

  downloadPdf(): void {
    if (!this.gp) return;
    this.gpService.downloadGatepassPdf(this.id!).subscribe((blob) => saveAs(blob, `${this.gp.gatepass_number}.pdf`));
  }
}
