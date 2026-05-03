import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="admin-layout">

      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="brand">
          <span class="brand-icon">🏛</span>
          <span>ValuerOne<br><small>Admin Panel</small></span>
        </div>

        <nav class="nav">
          <a routerLink="/admin/dashboard" routerLinkActive="active" class="nav-link">
            <span class="icon">📊</span> Dashboard
          </a>
          <div class="nav-group-label">Valuers</div>
          <a routerLink="/admin/valuers" [queryParams]="{status:'pending'}"
             class="nav-link" routerLinkActive="active">
            <span class="icon">🕐</span> Pending
          </a>
          <a routerLink="/admin/valuers" [queryParams]="{status:'under_review'}"
             class="nav-link" routerLinkActive="active">
            <span class="icon">🔍</span> Under Review
          </a>
          <a routerLink="/admin/valuers" [queryParams]="{status:'approved'}"
             class="nav-link" routerLinkActive="active">
            <span class="icon">✅</span> Approved
          </a>
          <a routerLink="/admin/valuers" [queryParams]="{status:'rejected'}"
             class="nav-link" routerLinkActive="active">
            <span class="icon">❌</span> Rejected
          </a>
          <a routerLink="/admin/valuers" class="nav-link" routerLinkActive="active">
            <span class="icon">📋</span> All Valuers
          </a>
          <div class="nav-group-label">System</div>
          <a routerLink="/admin/audit-log" routerLinkActive="active" class="nav-link">
            <span class="icon">📝</span> Audit Log
          </a>
        </nav>

        <div class="sidebar-footer">
          <div class="admin-info">
            <span class="icon">👤</span>
            <span>{{ username }}</span>
          </div>
          <button class="btn-logout" (click)="logout()">Logout</button>
        </div>
      </aside>

      <!-- Main -->
      <main class="main-content">
        <router-outlet />
      </main>

    </div>
  `,
  styles: [`
    .admin-layout {
      display: flex;
      min-height: 100vh;
      font-family: 'Segoe UI', Arial, sans-serif;
      background: #f0f2f5;
    }
    .sidebar {
      width: 280px;
      background: linear-gradient(180deg, #17172a 0%, #101421 100%);
      color: #fff;
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      position: sticky;
      top: 0;
      height: 100vh;
      overflow-y: auto;
      box-shadow: 6px 0 30px rgba(0, 0, 0, 0.18);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 24px 22px 20px;
      font-size: 15px;
      font-weight: 700;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .brand-icon { font-size: 22px; }
    .brand small { font-weight: 400; font-size: 11px; color: #90caf9; display: block; }
    .nav {
      flex: 1;
      padding: 16px 0;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .nav-group-label {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 1.8px;
      color: rgba(255,255,255,0.45);
      padding: 14px 22px 4px;
      width: 100%;
      box-sizing: border-box;
    }
    .nav-link {
      display: flex;
      align-items: center;
      gap: 10px;
      width: calc(100% - 16px);
      margin: 0 8px;
      padding: 11px 14px;
      color: rgba(255,255,255,0.75);
      text-decoration: none;
      font-size: 14px;
      border-left: 3px solid transparent;
      border-radius: 12px;
      box-sizing: border-box;
      transition: all 0.18s;
    }
    .nav-link:hover { background: rgba(255,255,255,0.08); color: #fff; }
    .nav-link.active {
      background: rgba(144,202,249,0.12);
      color: #d7ecff;
      border-left-color: #90caf9;
    }
    .icon { width: 20px; text-align: center; }
    .sidebar-footer {
      padding: 16px 22px 20px;
      border-top: 1px solid rgba(255,255,255,0.1);
    }
    .admin-info {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: rgba(255,255,255,0.7);
      margin-bottom: 10px;
    }
    .btn-logout {
      width: 100%;
      padding: 8px;
      background: rgba(231,76,60,0.2);
      border: 1px solid rgba(231,76,60,0.4);
      color: #e74c3c;
      border-radius: 6px;
      cursor: pointer;
      font-size: 13px;
      transition: all 0.18s;
    }
    .btn-logout:hover { background: #e74c3c; color: #fff; }
    .main-content { flex: 1; overflow-y: auto; }
  `]
})
export class AdminShellComponent implements OnInit {
  username = '';

  constructor(private auth: AuthService) {}

  ngOnInit() {
    this.username = this.auth.currentUser?.username || 'Admin';
  }

  logout() {
    this.auth.logoutAndRedirect();
  }
}
