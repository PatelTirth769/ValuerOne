import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../../services/admin.service';

@Component({
  selector: 'app-admin-audit-log',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Audit Log</h1>
        <p>All admin actions recorded here</p>
      </div>

      <div class="card">
        <div class="loading" *ngIf="loading">Loading...</div>
        <div class="error"   *ngIf="error">{{ error }}</div>

        <div class="log-list" *ngIf="!loading">
          <div class="log-item" *ngFor="let log of rows">
            <div class="log-left">
              <span class="action-tag">{{ log.action }}</span>
              <span class="entity">{{ log.entity_type }} #{{ log.entity_id }}</span>
              <span class="valuer-name" *ngIf="log.valuer_name">
                — {{ log.valuer_name }} ({{ log.reference_number }})
              </span>
            </div>
            <div class="log-right">
              <span class="admin">by {{ log.admin_name }}</span>
              <span class="time">{{ log.created_at | date:'dd MMM yyyy, h:mm a' }}</span>
            </div>
            <div class="notes" *ngIf="log.notes">{{ log.notes }}</div>
          </div>
          <div class="empty" *ngIf="!rows.length">No audit log entries yet.</div>
        </div>

        <div class="pagination" *ngIf="!loading && hasMore">
          <button class="pg-btn" (click)="loadMore()">Load More</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 32px; }
    .page-header h1 { margin: 0 0 4px; font-size: 26px; color: #1a1a2e; }
    .page-header p { margin: 0 0 24px; color: #666; font-size: 14px; }

    .card { background: #fff; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); overflow: hidden; }
    .log-list { display: flex; flex-direction: column; }
    .log-item {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      padding: 14px 20px;
      border-bottom: 1px solid #f5f5f5;
      font-size: 13px;
    }
    .log-item:last-child { border-bottom: none; }
    .log-left { flex: 1; display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
    .log-right { display: flex; gap: 12px; align-items: center; color: #999; font-size: 12px; }

    .action-tag {
      background: #1a1a2e;
      color: #90caf9;
      padding: 2px 10px;
      border-radius: 4px;
      font-family: monospace;
      font-size: 11px;
      font-weight: 700;
    }
    .entity { color: #666; }
    .valuer-name { color: #333; font-weight: 500; }
    .admin { font-weight: 500; color: #444; }
    .notes { width: 100%; background: #f9f9f9; padding: 6px 10px; border-radius: 6px; color: #555; margin-top: 4px; }

    .loading, .error, .empty { padding: 40px; text-align: center; color: #666; }
    .error { color: #e74c3c; }
    .pagination { padding: 16px; text-align: center; border-top: 1px solid #f0f0f0; }
    .pg-btn {
      padding: 8px 20px;
      background: #1a1a2e;
      color: #fff;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13px;
    }
  `]
})
export class AdminAuditLogComponent implements OnInit {
  rows: any[] = [];
  loading = true;
  error   = '';
  page    = 1;
  hasMore = false;

  constructor(private adminService: AdminService) {}

  ngOnInit() { this.load(); }

  load() {
    this.adminService.getAuditLog(this.page, 50).subscribe({
      next: res => {
        if (res.success) {
          this.rows = [...this.rows, ...res.data];
          this.hasMore = res.data.length === 50;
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

  loadMore() {
    this.page++;
    this.load();
  }
}
