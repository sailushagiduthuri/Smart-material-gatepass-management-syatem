import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { StatsService } from '../../services/stats.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import Chart from 'chart.js/auto';
import { Chart as ChartJS } from 'chart.js';


@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  stats: any = null;
  dashboardData: any = null;
  userRole = '';
  loading = false;
  error = '';

  @ViewChild('pieCanvas') pieCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('lineCanvas') lineCanvas!: ElementRef<HTMLCanvasElement>;

  private pieChart?: ChartJS;
  private lineChart?: ChartJS;
  private refreshInterval: any;

  constructor(
    private statsService: StatsService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    this.userRole = user?.role || user?.role_name || '';
    this.loadData();
    this.refreshInterval = setInterval(() => {
      this.loadData();
    }, 15000);
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }

  loadData(): void {
    this.loadStats();
    this.loadDashboardData();
  }

  ngAfterViewInit(): void {
    // instantiate empty charts
    if (this.pieCanvas) {
      this.pieChart = new Chart(this.pieCanvas.nativeElement.getContext('2d') as CanvasRenderingContext2D, {
        type: 'pie',
        data: {
          labels: ['Pending', 'Recommended', 'Approved', 'Rejected'],
          datasets: [{ data: [0, 0, 0, 0], backgroundColor: ['#FBBF24', '#60A5FA', '#34D399', '#F87171'], borderWidth: 2, borderColor: '#0B0F19' }],
        },
        options: { 
          responsive: true,
          plugins: {
            legend: {
              labels: { color: '#94A3B8', font: { family: 'Inter', weight: 'bold' } }
            }
          }
        },
      });
    }

    if (this.lineCanvas) {
      this.lineChart = new Chart(this.lineCanvas.nativeElement.getContext('2d') as CanvasRenderingContext2D, {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          datasets: [
            { data: [0, 0, 0, 0, 0, 0], label: 'Outward Requests', borderColor: '#FFB000', backgroundColor: 'rgba(255,176,0,0.06)', fill: true, tension: 0.4 },
            { data: [0, 0, 0, 0, 0, 0], label: 'Inward Requests', borderColor: '#3A86FF', backgroundColor: 'rgba(58,134,255,0.04)', fill: true, tension: 0.4 },
          ],
        },
        options: { 
          responsive: true, 
          plugins: { 
            legend: { 
              labels: { color: '#94A3B8', font: { family: 'Inter', weight: 'bold' } } 
            } 
          },
          scales: {
            x: {
              grid: { color: 'rgba(255,255,255,0.04)' },
              ticks: { color: '#94A3B8' }
            },
            y: {
              grid: { color: 'rgba(255,255,255,0.04)' },
              ticks: { color: '#94A3B8' }
            }
          }
        },
      });
    }

    // Safely update charts in case HTTP calls finished before view initialization
    this.updatePieChart();
    this.updateLineChart();
  }

  updatePieChart(): void {
    if (this.pieChart && this.stats) {
      const pending = (this.stats.outward?.outward_pending || 0) + (this.stats.inward?.inward_pending || 0);
      const recommended = (this.stats.outward?.outward_recommended || 0) + (this.stats.inward?.inward_recommended || 0);
      const approved = (this.stats.outward?.outward_approved || 0) + (this.stats.inward?.inward_approved || 0);
      const rejected = (this.stats.outward?.outward_rejected || 0) + (this.stats.inward?.inward_rejected || 0);
      this.pieChart.data.datasets![0].data = [pending, recommended, approved, rejected];
      this.pieChart.update();
    }
  }

  updateLineChart(): void {
    if (this.lineChart && this.dashboardData?.monthlyTrend) {
      const trend = this.dashboardData.monthlyTrend;
      this.lineChart.data.labels = trend.labels || [];
      this.lineChart.data.datasets![0].data = trend.outward || [];
      this.lineChart.data.datasets![1].data = trend.inward || [];
      this.lineChart.update();
    }
  }

  loadStats(): void {
    this.loading = true;
    this.statsService.getSummary().subscribe({
      next: (res) => {
        this.stats = res.data;
        this.updatePieChart();
      },
      error: (err) => (this.error = err?.error?.message || 'Unable to load stats'),
      complete: () => (this.loading = false),
    });
  }

  loadDashboardData(): void {
    this.statsService.getDashboard(this.userRole).subscribe({
      next: (res) => {
        this.dashboardData = res.data;
        this.updateLineChart();
      },
      error: (err) => {
        console.error('Failed to load dashboard data:', err);
      }
    });
  }

  goToList(type: string, statusKey: string): void {
    // Map statusKey from stats to query param used by lists
    const map: any = {
      outward_pending: { path: '/outward-requests', status: 'pending' },
      outward_recommended: { path: '/outward-requests', status: 'recommended' },
      outward_approved: { path: '/outward-requests', status: 'approved' },
      inward_pending: { path: '/inward-requests', status: 'pending' },
      inward_recommended: { path: '/inward-requests', status: 'recommended' },
      inward_approved: { path: '/inward-requests', status: 'approved' },
      gp_pending_entry: { path: '/outward-requests', status: 'approved' },
      vendors_pending: { path: '/vendors', status: 'pending' },
      vendors_approved: { path: '/vendors', status: 'approved' },
    };
    const entry = map[statusKey];
    if (entry) {
      this.router.navigate([entry.path], { queryParams: { status: entry.status } });
    }
  }
}
