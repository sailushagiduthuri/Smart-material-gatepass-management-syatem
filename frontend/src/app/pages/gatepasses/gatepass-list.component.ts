import { Component, OnInit } from '@angular/core';
import { GatepassService } from '../../services/gatepass.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-gatepass-list',
  templateUrl: './gatepass-list.component.html',
  styleUrls: ['./gatepass-list.component.css'],
})
export class GatepassListComponent implements OnInit {
  items: any[] = [];
  loading = false;
  error = '';

  constructor(private gpService: GatepassService, private router: Router) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.gpService.listGatepasses().subscribe({
      next: (res) => {
        this.items = res.data || [];
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to load gatepasses';
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  open(id: number): void {
    this.router.navigate([`/gatepasses/${id}`]);
  }
}
