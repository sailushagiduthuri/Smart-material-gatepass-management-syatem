import { Component } from '@angular/core';
import { GatepassService } from '../../services/gatepass.service';
import { Html5Qrcode } from 'html5-qrcode';

@Component({
  selector: 'app-security-verify',
  templateUrl: './security-verify.component.html',
  styleUrls: ['./security-verify.component.css'],
})
export class SecurityVerifyComponent {
  scanInput = '';
  loadQuantity = '';
  loading = false;
  message = '';
  scannerActive = false;
  private html5QrcodeScanner: any = null;

  selectedFileName = '';
  photoUrl = '';
  uploadingPhoto = false;
  uploadError = '';

  constructor(private gpService: GatepassService) {}

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.selectedFileName = file.name;
      this.uploadingPhoto = true;
      this.uploadError = '';
      this.gpService.uploadSecurityPhoto(file).subscribe({
        next: (res) => {
          this.photoUrl = res.filePath;
          this.uploadingPhoto = false;
        },
        error: (err) => {
          this.uploadError = err?.error?.message || 'Failed to upload photo';
          this.uploadingPhoto = false;
        }
      });
    }
  }

  verifyGatepassInput(): void {
    const input = this.scanInput.trim();
    if (!input) {
      this.message = 'Please enter a gatepass number';
      return;
    }

    if (!this.photoUrl) {
      this.message = 'Please upload a verification photo first';
      return;
    }

    let searchKey: string | number = input;
    try {
      const parsed = JSON.parse(input);
      if (parsed.gatepassNumber) {
        searchKey = parsed.gatepassNumber;
      } else if (parsed.g || parsed.id) {
        searchKey = parsed.g || parsed.id;
      }
    } catch (e) {
      // Treat as raw alphanumeric gatepass number
    }

    this.loading = true;
    this.message = '';
    this.gpService.verifyGatepass(searchKey, '', this.photoUrl, this.loadQuantity).subscribe({
      next: () => {
        this.message = 'Gatepass verified successfully';
        this.scanInput = '';
        this.selectedFileName = '';
        this.photoUrl = '';
        this.loadQuantity = '';
      },
      error: (err) => {
        this.message = err?.error?.message || 'Verification failed';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  toggleScanner(): void {
    if (this.scannerActive) {
      this.stopScanner();
      return;
    }

    this.scannerActive = true;
    
    setTimeout(async () => {
      try {
        const scanner = new Html5Qrcode('qr-scanner');
        this.html5QrcodeScanner = scanner;

        const config = { fps: 10, qrbox: { width: 250, height: 180 } };
        await scanner.start(
          { facingMode: 'environment' },
          config,
          (decodedText: string) => {
            this.handleDecoded(decodedText);
          },
          (errorMessage: any) => {
            // ignore decode errors
          }
        );
      } catch (err) {
        console.error('Scanner init failed', err);
        this.message = 'Unable to initialize camera scanner';
        this.scannerActive = false;
      }
    }, 100);
  }

  private stopScanner(): void {
    if (!this.html5QrcodeScanner) return;
    this.html5QrcodeScanner.stop().then(() => {
      this.html5QrcodeScanner.clear();
      this.html5QrcodeScanner = null;
      this.scannerActive = false;
    }).catch(() => {
      this.html5QrcodeScanner = null;
      this.scannerActive = false;
    });
  }

  private handleDecoded(text: string): void {
    if (!this.photoUrl) {
      this.message = 'Please upload a verification photo first';
      this.stopScanner();
      return;
    }

    try {
      const data = JSON.parse(text);
      const gpKey = data.gatepassNumber || data.g || data.id;
      if (!gpKey) {
        this.message = 'Scanned QR payload missing gatepass info';
        return;
      }
      this.loading = true;
      this.gpService.verifyGatepass(gpKey, '', this.photoUrl, this.loadQuantity).subscribe({
        next: () => {
          this.message = 'Gatepass verified successfully';
          this.stopScanner();
          this.selectedFileName = '';
          this.photoUrl = '';
          this.loadQuantity = '';
        },
        error: (err) => {
          this.message = err?.error?.message || 'Verification failed';
          this.loading = false;
        },
        complete: () => (this.loading = false),
      });
    } catch (e) {
      this.loading = true;
      this.gpService.verifyGatepass(text.trim(), '', this.photoUrl, this.loadQuantity).subscribe({
        next: () => {
          this.message = 'Gatepass verified successfully';
          this.stopScanner();
          this.selectedFileName = '';
          this.photoUrl = '';
          this.loadQuantity = '';
        },
        error: (err) => {
          this.message = err?.error?.message || 'Verification failed';
          this.loading = false;
        },
        complete: () => (this.loading = false),
      });
    }
  }
}
