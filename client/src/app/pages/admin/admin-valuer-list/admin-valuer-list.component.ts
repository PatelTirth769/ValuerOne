import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../services/admin.service';

@Component({
  selector: 'app-admin-valuer-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, DatePipe],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Valuer Applications</h1>
      </div>

      <!-- Filters -->
      <div class="filter-bar">
        <input class="input" type="text" placeholder="Search name / reference / email / mobile..."
               [(ngModel)]="search" (input)="onSearch()" />

        <select class="input" [(ngModel)]="statusFilter" (change)="loadList()">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>

        <select class="input" [(ngModel)]="paymentFilter" (change)="loadList()">
          <option value="">All Payment States</option>
          <option value="pending">Payment Pending</option>
          <option value="uploaded">Check Uploaded</option>
          <option value="verified">Payment Verified</option>
          <option value="rejected">Payment Rejected</option>
        </select>
      </div>

      <!-- Error -->
      <div class="error" *ngIf="error">{{ error }}</div>

      <!-- Table -->
      <div class="card">
        <div class="table-wrap" *ngIf="!loading; else loadingTpl">
          <table *ngIf="rows.length; else emptyTpl">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>City / State</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Submitted</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let row of rows">
                <td><code>{{ row.reference_number }}</code></td>
                <td>{{ row.full_name }}</td>
                <td>{{ row.email }}</td>
                <td>{{ row.mobile }}</td>
                <td>{{ row.city }}, {{ row.state }}</td>
                <td><span class="badge" [ngClass]="row.status">{{ row.status | titlecase }}</span></td>
                <td>
                  <span class="badge pay" [ngClass]="'pay-'+row.payment_status">
                    {{ row.payment_status | titlecase }}
                  </span>
                  <span *ngIf="row.payment_check_photo" class="pay-icon" title="Check uploaded">📄</span>
                </td>
                <td>{{ row.created_at | date:'dd MMM yy' }}</td>
                <td>
                  <a [routerLink]="['/admin/valuers', row.id]" class="btn-sm">Review</a>
                </td>
              </tr>
            </tbody>
          </table>
          <ng-template #emptyTpl>
            <div class="empty">No applications found matching your filters.</div>
          </ng-template>
        </div>
        <ng-template #loadingTpl>
          <div class="loading">Loading...</div>
        </ng-template>

        <!-- Pagination -->
        <div class="pagination" *ngIf="totalPages > 1">
          <button class="pg-btn" [disabled]="page === 1" (click)="changePage(page-1)">← Prev</button>
          <span>Page {{ page }} of {{ totalPages }}</span>
          <button class="pg-btn" [disabled]="page === totalPages" (click)="changePage(page+1)">Next →</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 32px; }
    .page-header h1 { margin: 0 0 20px; font-size: 26px; color: #1a1a2e; }
    .filter-bar {
      display: flex;
      gap: 12px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }
    .input {
      padding: 9px 14px;
      border: 1px solid #ddd;
      border-radius: 8px;
      font-size: 14px;
      outline: none;
      flex: 1;
      min-width: 160px;
    }
    .input:focus { border-color: #6c63ff; }

    .card { background: #fff; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); overflow: hidden; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { text-align: left; padding: 12px 16px; background: #fafafa; color: #666; font-size: 11px; text-transform: uppercase; white-space: nowrap; }
    td { padding: 11px 16px; border-top: 1px solid #f0f0f0; white-space: nowrap; max-width: 160px; overflow: hidden; text-overflow: ellipsis; }
    tr:hover td { background: #fafafa; }

    .badge {
      display: inline-block;
      padding: 2px 9px;
      border-radius: 12px;
      font-size: 10px;
      font-weight: 700;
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
    .pay-icon { margin-left: 4px; font-size: 12px; }

    .btn-sm {
      padding: 5px 12px;
      background: #1a1a2e;
      color: #fff;
      border-radius: 6px;
      font-size: 12px;
      text-decoration: none;
    }
    .btn-sm:hover { background: #2d2d4e; }

    .pagination {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      padding: 16px;
      border-top: 1px solid #f0f0f0;
      font-size: 14px;
    }
    .pg-btn {
      padding: 6px 14px;
      border: 1px solid #ddd;
      border-radius: 6px;
      background: #fff;
      cursor: pointer;
      font-size: 13px;
    }
    .pg-btn:disabled { opacity: 0.4; cursor: default; }
    .pg-btn:hover:not(:disabled) { background: #f0f0f0; }

    .loading, .empty, .error { padding: 40px; text-align: center; color: #666; }
    .error { color: #e74c3c; }
    code { background: #f0f0f0; padding: 2px 6px; border-radius: 4px; font-size: 11px; }
  `]
})
export class AdminValuerListComponent implements OnInit {
  rows: any[] = [];
  loading = true;
  error = '';
  search = '';
  statusFilter = '';
  paymentFilter = '';
  page = 1;
  totalPages = 1;
  private searchTimer: any;

  constructor(
    private adminService: AdminService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    // Pick up query params (e.g. from dashboard links)
    this.route.queryParams.subscribe(params => {
      this.statusFilter  = params['status']         || '';
      this.paymentFilter = params['payment_status'] || '';
      this.page = 1;
      this.loadList();
    });
  }

  loadList() {
    this.loading = true;
    this.adminService.getValuerList({
      status:         this.statusFilter  || undefined,
      payment_status: this.paymentFilter || undefined,
      search:         this.search        || undefined,
      page:           this.page,
      limit:          25
    }).subscribe({
      next: res => {
        if (res.success) {
          this.rows       = res.data;
          this.totalPages = res.pagination.totalPages;
        } else {
          this.error = res.message;
        }
        this.loading = false;
      },
      error: err => {
        this.error   = err.error?.message || 'Failed to load';
        this.loading = false;
      }
    });
  }

  onSearch() {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.page = 1;
      this.loadList();
    }, 400);
  }

  changePage(p: number) {
    this.page = p;
    this.loadList();
  }
}
