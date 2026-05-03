import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../../services/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Dashboard</h1>
        <p>Overview of all valuer applications</p>
      </div>

      <!-- Stat Cards -->
      <div class="stat-grid" *ngIf="stats">
        <div class="stat-card total">
          <div class="stat-val">{{ stats.total }}</div>
          <div class="stat-label">Total Applications</div>
        </div>
        <div class="stat-card pending">
          <div class="stat-val">{{ stats.pending }}</div>
          <div class="stat-label">Pending</div>
          <a routerLink="/admin/valuers" [queryParams]="{status:'pending'}" class="stat-link">View →</a>
        </div>
        <div class="stat-card review">
          <div class="stat-val">{{ stats.under_review }}</div>
          <div class="stat-label">Under Review</div>
          <a routerLink="/admin/valuers" [queryParams]="{status:'under_review'}" class="stat-link">View →</a>
        </div>
        <div class="stat-card approved">
          <div class="stat-val">{{ stats.approved }}</div>
          <div class="stat-label">Approved</div>
          <a routerLink="/admin/valuers" [queryParams]="{status:'approved'}" class="stat-link">View →</a>
        </div>
        <div class="stat-card rejected">
          <div class="stat-val">{{ stats.rejected }}</div>
          <div class="stat-label">Rejected</div>
        </div>
        <div class="stat-card payment">
          <div class="stat-val">{{ stats.payment_uploaded }}</div>
          <div class="stat-label">Payments Awaiting</div>
          <a routerLink="/admin/valuers" [queryParams]="{payment_status:'uploaded'}" class="stat-link">Review →</a>
        </div>
        <div class="stat-card pay-verified">
          <div class="stat-val">{{ stats.payment_verified }}</div>
          <div class="stat-label">Payments Verified</div>
        </div>
      </div>

      <!-- Loading -->
      <div class="loading" *ngIf="loading">Loading statistics...</div>
      <div class="error" *ngIf="error">{{ error }}</div>

      <!-- Recent Activity -->
      <div class="card" *ngIf="recentActivity.length">
        <div class="card-header">Recent Activity</div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Name</th>
                <th>City / State</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Submitted</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let row of recentActivity">
                <td><code>{{ row.reference_number }}</code></td>
                <td>{{ row.full_name }}</td>
                <td>{{ row.city }}, {{ row.state }}</td>
                <td><span class="badge" [ngClass]="row.status">{{ row.status | titlecase }}</span></td>
                <td><span class="badge pay" [ngClass]="'pay-'+row.payment_status">{{ row.payment_status }}</span></td>
                <td>{{ row.created_at | date:'dd MMM yyyy' }}</td>
                <td><a [routerLink]="['/admin/valuers', row.id]" class="btn-sm">Review</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 32px; }
    .page-header h1 { margin: 0 0 4px; font-size: 26px; color: #1a1a2e; }
    .page-header p { margin: 0 0 32px; color: #666; font-size: 14px; }

    .stat-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }
    .stat-card {
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06);
      border-top: 4px solid #ccc;
      position: relative;
    }
    .stat-card.total     { border-top-color: #6c63ff; }
    .stat-card.pending   { border-top-color: #f39c12; }
    .stat-card.review    { border-top-color: #3498db; }
    .stat-card.approved  { border-top-color: #27ae60; }
    .stat-card.rejected  { border-top-color: #e74c3c; }
    .stat-card.payment   { border-top-color: #e67e22; }
    .stat-card.pay-verified { border-top-color: #1abc9c; }
    .stat-val  { font-size: 36px; font-weight: 800; color: #1a1a2e; }
    .stat-label { font-size: 12px; color: #666; margin-top: 4px; }
    .stat-link {
      display: block;
      font-size: 12px;
      color: #3498db;
      text-decoration: none;
      margin-top: 8px;
    }

    .card { background: #fff; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); overflow: hidden; }
    .card-header { padding: 16px 20px; font-weight: 600; border-bottom: 1px solid #f0f0f0; color: #1a1a2e; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th { text-align: left; padding: 12px 16px; color: #666; font-size: 12px; text-transform: uppercase; background: #fafafa; }
    td { padding: 12px 16px; border-top: 1px solid #f0f0f0; }
    tr:hover td { background: #fafafa; }

    .badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .badge.pending      { background: #fff8e1; color: #f39c12; }
    .badge.under_review { background: #e3f2fd; color: #1976d2; }
    .badge.approved     { background: #e8f5e9; color: #27ae60; }
    .badge.rejected     { background: #fce8e6; color: #e74c3c; }
    .badge.pay-pending   { background: #f5f5f5; color: #999; }
    .badge.pay-uploaded  { background: #e3f2fd; color: #1976d2; }
    .badge.pay-verified  { background: #e8f5e9; color: #27ae60; }
    .badge.pay-rejected  { background: #fce8e6; color: #e74c3c; }

    .btn-sm {
      padding: 5px 12px;
      background: #1a1a2e;
      color: #fff;
      border-radius: 6px;
      font-size: 12px;
      text-decoration: none;
      display: inline-block;
    }
    .btn-sm:hover { background: #2d2d4e; }

    .loading, .error { padding: 40px; text-align: center; color: #666; }
    .error { color: #e74c3c; }
    code { background: #f0f0f0; padding: 2px 6px; border-radius: 4px; font-size: 12px; }
  `]
})
export class AdminDashboardComponent implements OnInit {
  stats: any = null;
  recentActivity: any[] = [];
  loading = true;
  error = '';

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.adminService.getDashboardStats().subscribe({
      next: res => {
        if (res.success) {
          this.stats          = res.data.stats;
          this.recentActivity = res.data.recentActivity;
        } else {
          this.error = res.message;
        }
        this.loading = false;
      },
      error: err => {
        this.error   = err.error?.message || 'Failed to load dashboard';
        this.loading = false;
      }
    });
  }
}
