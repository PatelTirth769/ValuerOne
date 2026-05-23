import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../services/admin.service';
import { API_BASE_URL } from '../../../config';

const IMG_BASE = `${API_BASE_URL}/`;

@Component({
  selector: 'app-admin-valuer-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, DatePipe],
  template: `
    <div class="page" *ngIf="!loading && valuer">

      <!-- Top bar -->
      <div class="top-bar">
        <a routerLink="/admin/valuers" class="back-link">← Back to List</a>
        <div class="ref-badge">{{ valuer.reference_number }}</div>
      </div>

      <div class="layout">

        <!-- Left: Valuer Info -->
        <div class="left-col">

          <!-- Profile Header -->
          <div class="card profile-card">
            <img *ngIf="valuer.profile_photo" [src]="imgSrc(valuer.profile_photo)" class="avatar" alt="Photo" />
            <div class="avatar-placeholder" *ngIf="!valuer.profile_photo">
              {{ initials(valuer.full_name) }}
            </div>
            <div class="profile-info">
              <h2>{{ valuer.full_name }}</h2>
              <p>{{ valuer.email }}</p>
              <p>{{ valuer.mobile }}</p>
              <p>{{ valuer.city }}, {{ valuer.state }}</p>
            </div>
            <div class="status-row">
              <span class="badge" [ngClass]="valuer.status">{{ valuer.status | titlecase }}</span>
              <span class="badge pay" [ngClass]="'pay-'+valuer.payment_status">
                Payment: {{ valuer.payment_status | titlecase }}
              </span>
            </div>
          </div>

          <!-- Personal Details -->
          <div class="card">
            <div class="card-title">Personal Details</div>
            <dl>
              <dt>PAN</dt><dd>{{ valuer.pan_number }}</dd>
              <dt>DOB</dt><dd>{{ valuer.date_of_birth | date:'dd MMM yyyy' }}</dd>
              <dt>Gender</dt><dd>{{ valuer.gender }}</dd>
              <dt>Father / Signatory</dt><dd>{{ valuer.father_or_signatory_name || '—' }}</dd>
            </dl>
          </div>

          <!-- Address -->
          <div class="card">
            <div class="card-title">Address</div>
            <dl>
              <dt>Office</dt><dd>{{ valuer.office_address }}</dd>
              <dt>Area</dt><dd>{{ valuer.area }}</dd>
              <dt>District</dt><dd>{{ valuer.district }}</dd>
              <dt>State</dt><dd>{{ valuer.state }}</dd>
              <dt>PIN</dt><dd>{{ valuer.pin_code }}</dd>
            </dl>
          </div>

          <!-- Experience -->
          <div class="card">
            <div class="card-title">Experience</div>
            <dl>
              <dt>Years</dt><dd>{{ valuer.years_of_experience }}</dd>
              <dt>Assignments</dt><dd>{{ valuer.assignments_completed_range }}</dd>
              <dt>Avg Ticket</dt><dd>{{ valuer.avg_ticket_size }}</dd>
              <dt>Coverage</dt><dd>{{ valuer.coverage_type }}</dd>
              <dt>Primary State</dt><dd>{{ valuer.primary_state }}</dd>
            </dl>
          </div>

          <!-- IBBI -->
          <div class="card" *ngIf="valuer.ibbi_memberships?.length">
            <div class="card-title">IBBI Memberships</div>
            <div class="tag-list">
              <span class="tag" *ngFor="let i of valuer.ibbi_memberships">{{ i.category }} – {{ i.asset_class }}</span>
            </div>
          </div>

          <!-- RVO -->
          <div class="card" *ngIf="valuer.rvo_memberships?.length">
            <div class="card-title">RVO Memberships</div>
            <div *ngFor="let r of valuer.rvo_memberships" class="rvo-item">
              <strong>{{ r.rvo_name }}</strong>
              <span>No. {{ r.membership_number }}</span>
              <span>Valid till {{ r.validity_date | date:'MMM yyyy' }}</span>
              <a *ngIf="r.certificate_path" [href]="imgSrc(r.certificate_path)" target="_blank" class="doc-link">📄 Certificate</a>
            </div>
          </div>

          <!-- Speciality -->
          <div class="card" *ngIf="valuer.speciality_areas?.length">
            <div class="card-title">Speciality Areas</div>
            <div class="tag-list">
              <span class="tag" *ngFor="let s of valuer.speciality_areas">{{ s.asset_class }} › {{ s.speciality }}</span>
            </div>
          </div>

          <!-- Empanelments -->
          <div class="card" *ngIf="valuer.bank_empanelments?.length">
            <div class="card-title">Bank / Institution Empanelments</div>
            <div class="tag-list">
              <span class="tag" *ngFor="let b of valuer.bank_empanelments">{{ b.institution_type }}: {{ b.institution_name }}</span>
            </div>
          </div>

        </div>

        <!-- Right: Actions + Payment -->
        <div class="right-col">

          <!-- Payment Check Section -->
          <div class="card action-card">
            <div class="card-title">💳 Payment Verification</div>

            <div *ngIf="!valuer.payment_check_photo" class="no-payment">
              No payment check uploaded yet. The applicant has been registered but has not uploaded their cheque photo.
            </div>

            <div *ngIf="valuer.payment_check_photo" class="payment-section">
              <div class="pay-meta">
                <div><strong>Amount:</strong> ₹{{ valuer.payment_amount | number }}</div>
                <div><strong>Date:</strong> {{ valuer.payment_date | date:'dd MMM yyyy' }}</div>
                <div><strong>Bank:</strong> {{ valuer.payment_bank }}</div>
                <div><strong>Cheque No.:</strong> {{ valuer.payment_cheque_number }}</div>
                <div><strong>Uploaded:</strong> {{ valuer.payment_uploaded_at | date:'dd MMM yyyy, h:mm a' }}</div>
              </div>

              <!-- Check Photo Preview -->
              <div class="check-photo">
                <img [src]="imgSrc(valuer.payment_check_photo)"
                     alt="Payment Check"
                     (error)="handleImgError($event)"
                     class="check-img" />
                <a [href]="imgSrc(valuer.payment_check_photo)" target="_blank" class="view-full">View Full Size ↗</a>
              </div>

              <!-- Payment Status -->
              <div class="status-info" *ngIf="valuer.payment_status === 'verified'">
                ✅ Payment verified on {{ valuer.payment_verified_at | date:'dd MMM yyyy' }}
              </div>
              <div class="status-info rejected" *ngIf="valuer.payment_status === 'rejected'">
                ❌ Payment rejected. Reason: {{ valuer.payment_rejection_reason }}
              </div>

              <!-- Payment Actions -->
              <div class="action-section" *ngIf="valuer.payment_status === 'uploaded'">
                <h4>Verify this payment?</h4>
                <div class="form-group">
                  <label>Admin Notes (optional)</label>
                  <textarea [(ngModel)]="paymentNotes" rows="2" class="textarea" placeholder="e.g. Cheque verified with branch..."></textarea>
                </div>
                <div class="form-group" *ngIf="paymentAction === 'reject'">
                  <label>Rejection Reason <span class="req">*</span></label>
                  <textarea [(ngModel)]="paymentRejectReason" rows="2" class="textarea" placeholder="Reason for rejection..."></textarea>
                </div>
                <div class="btn-row">
                  <button class="btn btn-success" (click)="submitPaymentAction('verify')" [disabled]="saving">
                    ✅ Verify Payment
                  </button>
                  <button class="btn btn-danger" (click)="togglePaymentReject()" [disabled]="saving">
                    ❌ Reject Payment
                  </button>
                </div>
                <div *ngIf="paymentAction === 'reject'" class="btn-row" style="margin-top:8px">
                  <button class="btn btn-danger" (click)="submitPaymentAction('reject')" [disabled]="saving || !paymentRejectReason">
                    Confirm Reject Payment
                  </button>
                  <button class="btn btn-outline" (click)="paymentAction = ''" [disabled]="saving">Cancel</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Application Status Actions -->
          <div class="card action-card">
            <div class="card-title">📋 Application Decision</div>

            <div class="current-status">
              Current status: <span class="badge" [ngClass]="valuer.status">{{ valuer.status | titlecase }}</span>
            </div>

            <div *ngIf="valuer.rejection_reason" class="reject-reason">
              <strong>Rejection Reason:</strong> {{ valuer.rejection_reason }}
            </div>
            <div *ngIf="valuer.admin_notes" class="admin-notes-display">
              <strong>Admin Notes:</strong> {{ valuer.admin_notes }}
            </div>
            <div *ngIf="valuer.reviewed_at" class="reviewed-info">
              Reviewed on {{ valuer.reviewed_at | date:'dd MMM yyyy, h:mm a' }}
              <span *ngIf="valuer.reviewed_by_name"> by {{ valuer.reviewed_by_name }}</span>
            </div>

            <div class="action-section" *ngIf="valuer.status !== 'approved'">
              <div class="form-group">
                <label>Admin Notes (optional)</label>
                <textarea [(ngModel)]="adminNotes" rows="2" class="textarea" placeholder="Internal notes about decisions..."></textarea>
              </div>

              <div class="form-group" *ngIf="statusAction === 'reject'">
                <label>Rejection Reason <span class="req">*</span></label>
                <textarea [(ngModel)]="rejectionReason" rows="3" class="textarea"
                          placeholder="Explain why the application is rejected. This will be emailed to the applicant."></textarea>
              </div>

              <div class="btn-row">
                <button class="btn btn-success"
                        (click)="submitStatusAction('approve')"
                        [disabled]="saving">
                  ✅ Approve Application
                </button>
                <button class="btn btn-danger"
                        (click)="toggleStatusReject()"
                        [disabled]="saving">
                  ❌ Reject Application
                </button>
              </div>

              <div *ngIf="statusAction === 'reject'" class="btn-row" style="margin-top:8px">
                <button class="btn btn-danger"
                        (click)="submitStatusAction('reject')"
                        [disabled]="saving || !rejectionReason">
                  Confirm Reject Application
                </button>
                <button class="btn btn-outline" (click)="statusAction = ''" [disabled]="saving">Cancel</button>
              </div>
            </div>

            <div *ngIf="valuer.status === 'approved'" class="approved-msg">
              ✅ This valuer is approved and visible in the public directory.
            </div>
          </div>

          <!-- Action Log -->
          <div class="card" *ngIf="valuer.action_log?.length">
            <div class="card-title">📝 Action History</div>
            <div class="log-list">
              <div class="log-item" *ngFor="let log of valuer.action_log">
                <div class="log-action">{{ log.action }}</div>
                <div class="log-meta">
                  by {{ log.admin_name }} &bull; {{ log.created_at | date:'dd MMM yy, h:mm a' }}
                </div>
                <div class="log-notes" *ngIf="log.notes">{{ log.notes }}</div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Toast notification -->
      <div class="toast" [class.show]="toastMsg" [class.is-error]="toastError">
        {{ toastMsg }}
      </div>
    </div>

    <div class="loading" *ngIf="loading">Loading valuer details...</div>
    <div class="error" *ngIf="error">{{ error }}</div>
  `,
  styles: [`
    .page { padding: 32px; min-height: 100vh; }
    .top-bar {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }
    .back-link { color: #6c63ff; text-decoration: none; font-size: 14px; }
    .ref-badge {
      font-family: monospace;
      background: #1a1a2e;
      color: #90caf9;
      padding: 4px 14px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 2px;
    }

    .layout { display: flex; gap: 24px; align-items: flex-start; }
    .left-col { flex: 1.5; display: flex; flex-direction: column; gap: 16px; }
    .right-col { flex: 1; display: flex; flex-direction: column; gap: 16px; min-width: 340px; }

    .card {
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06);
      padding: 20px;
    }
    .card-title {
      font-weight: 700;
      font-size: 14px;
      color: #1a1a2e;
      margin-bottom: 16px;
      padding-bottom: 10px;
      border-bottom: 1px solid #f0f0f0;
    }
    .action-card { border-top: 3px solid #6c63ff; }

    .profile-card { display: flex; flex-direction: column; }
    .avatar { width: 80px; height: 80px; border-radius: 50%; object-fit: cover; margin-bottom: 12px; }
    .avatar-placeholder {
      width: 80px; height: 80px; border-radius: 50%;
      background: #6c63ff; color: #fff;
      display: flex; align-items: center; justify-content: center;
      font-size: 24px; font-weight: 700; margin-bottom: 12px;
    }
    .profile-info h2 { margin: 0 0 4px; font-size: 20px; color: #1a1a2e; }
    .profile-info p { margin: 2px 0; color: #666; font-size: 13px; }
    .status-row { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }

    dl { display: grid; grid-template-columns: 140px 1fr; gap: 8px; font-size: 13px; }
    dt { color: #888; font-weight: 500; }
    dd { margin: 0; color: #333; }

    .tag-list { display: flex; flex-wrap: wrap; gap: 8px; }
    .tag {
      background: #f0f2ff;
      color: #4a4a8a;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
    }
    .rvo-item {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      align-items: center;
      font-size: 13px;
      margin-bottom: 8px;
      padding-bottom: 8px;
      border-bottom: 1px solid #f0f0f0;
    }
    .doc-link { color: #6c63ff; text-decoration: none; font-size: 12px; }

    /* Payment section */
    .no-payment { color: #888; font-size: 13px; padding: 8px 0; }
    .payment-section { }
    .pay-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 13px; margin-bottom: 16px; }
    .pay-meta div strong { color: #888; }
    .check-photo { margin-bottom: 16px; }
    .check-img {
      width: 100%;
      border-radius: 8px;
      border: 1px solid #e0e0e0;
      max-height: 320px;
      object-fit: contain;
      background: #f5f5f5;
    }
    .view-full {
      display: block;
      text-align: right;
      font-size: 12px;
      color: #6c63ff;
      margin-top: 6px;
      text-decoration: none;
    }
    .status-info { padding: 8px 12px; border-radius: 6px; font-size: 13px; margin-bottom: 12px; background: #e8f5e9; color: #27ae60; }
    .status-info.rejected { background: #fce8e6; color: #e74c3c; }

    /* Actions */
    .current-status { font-size: 14px; margin-bottom: 12px; }
    .action-section { margin-top: 16px; border-top: 1px solid #f0f0f0; padding-top: 16px; }
    .action-section h4 { margin: 0 0 12px; font-size: 14px; color: #1a1a2e; }
    .form-group { margin-bottom: 12px; }
    .form-group label { display: block; font-size: 12px; font-weight: 600; color: #555; margin-bottom: 4px; }
    .textarea {
      width: 100%;
      padding: 8px 10px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 13px;
      font-family: inherit;
      resize: vertical;
      box-sizing: border-box;
    }
    .textarea:focus { outline: none; border-color: #6c63ff; }
    .req { color: #e74c3c; }
    .btn-row { display: flex; gap: 10px; flex-wrap: wrap; }
    .btn {
      padding: 9px 18px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 600;
      transition: all 0.18s;
    }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-success { background: #27ae60; color: #fff; }
    .btn-success:hover:not(:disabled) { background: #219a52; }
    .btn-danger  { background: #e74c3c; color: #fff; }
    .btn-danger:hover:not(:disabled) { background: #c0392b; }
    .btn-outline { background: transparent; border: 1px solid #ccc; color: #555; }
    .btn-outline:hover:not(:disabled) { background: #f0f0f0; }

    .reject-reason, .admin-notes-display, .reviewed-info {
      font-size: 13px;
      color: #555;
      margin-bottom: 8px;
      padding: 8px 12px;
      background: #f9f9f9;
      border-radius: 6px;
    }
    .reject-reason { background: #fce8e6; color: #c0392b; }
    .approved-msg { font-size: 14px; color: #27ae60; padding: 8px 0; }

    /* Log */
    .log-list { display: flex; flex-direction: column; gap: 10px; }
    .log-item { border-left: 3px solid #6c63ff; padding-left: 12px; }
    .log-action { font-weight: 700; font-size: 13px; color: #1a1a2e; font-family: monospace; }
    .log-meta { font-size: 11px; color: #999; }
    .log-notes { font-size: 12px; color: #555; margin-top: 3px; }

    /* Badge */
    .badge { display: inline-block; padding: 3px 10px; border-radius: 12px; font-size: 10px; font-weight: 700; text-transform: uppercase; }
    .badge.pending      { background: #fff8e1; color: #f39c12; }
    .badge.under_review { background: #e3f2fd; color: #1976d2; }
    .badge.approved     { background: #e8f5e9; color: #27ae60; }
    .badge.rejected     { background: #fce8e6; color: #e74c3c; }
    .badge.pay-pending   { background: #f5f5f5; color: #999; }
    .badge.pay-uploaded  { background: #e3f2fd; color: #1976d2; }
    .badge.pay-verified  { background: #e8f5e9; color: #27ae60; }
    .badge.pay-rejected  { background: #fce8e6; color: #e74c3c; }

    /* Toast */
    .toast {
      position: fixed;
      bottom: 32px;
      right: 32px;
      background: #1a1a2e;
      color: #fff;
      padding: 14px 24px;
      border-radius: 10px;
      font-size: 14px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.2);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.3s;
      z-index: 9999;
    }
    .toast.show { opacity: 1; pointer-events: all; }
    .toast.is-error { background: #e74c3c; }

    .loading, .error { padding: 60px; text-align: center; color: #666; font-size: 16px; }
    .error { color: #e74c3c; }

    @media(max-width: 900px) {
      .layout { flex-direction: column; }
      .right-col { min-width: unset; }
    }
  `]
})
export class AdminValuerDetailComponent implements OnInit {
  valuer: any = null;
  loading = true;
  error   = '';
  saving  = false;

  adminNotes      = '';
  rejectionReason = '';
  statusAction    = '';

  paymentNotes       = '';
  paymentRejectReason = '';
  paymentAction      = '';

  toastMsg   = '';
  toastError = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private adminService: AdminService
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadDetail(id);
  }

  loadDetail(id: number) {
    this.adminService.getValuerDetail(id).subscribe({
      next: res => {
        if (res.success) {
          this.valuer = res.data;
        } else {
          this.error = res.message;
        }
        this.loading = false;
      },
      error: err => {
        this.error   = err.error?.message || 'Failed to load valuer';
        this.loading = false;
      }
    });
  }

  imgSrc(path: string): string {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return IMG_BASE + path.replace(/\\/g, '/');
  }

  initials(name: string): string {
    return name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '??';
  }

  handleImgError(event: any) {
    event.target.style.display = 'none';
  }

  togglePaymentReject() {
    this.paymentAction = this.paymentAction === 'reject' ? '' : 'reject';
  }

  toggleStatusReject() {
    this.statusAction = this.statusAction === 'reject' ? '' : 'reject';
  }

  submitPaymentAction(action: 'verify' | 'reject') {
    if (action === 'reject' && !this.paymentRejectReason.trim()) {
      this.showToast('Please enter a rejection reason.', true);
      return;
    }
    this.saving = true;
    this.adminService.updatePaymentStatus(
      this.valuer.id, action, this.paymentNotes, this.paymentRejectReason
    ).subscribe({
      next: res => {
        if (res.success) {
          this.showToast(res.message);
          this.loadDetail(this.valuer.id);
        } else {
          this.showToast(res.message, true);
        }
        this.saving      = false;
        this.paymentAction = '';
      },
      error: err => {
        this.showToast(err.error?.message || 'Error updating payment', true);
        this.saving = false;
      }
    });
  }

  submitStatusAction(action: 'approve' | 'reject') {
    if (action === 'reject' && !this.rejectionReason.trim()) {
      this.showToast('Please enter a rejection reason.', true);
      return;
    }
    this.saving = true;
    this.adminService.updateValuerStatus(
      this.valuer.id, action, this.adminNotes, this.rejectionReason
    ).subscribe({
      next: res => {
        if (res.success) {
          this.showToast(res.message);
          this.loadDetail(this.valuer.id);
        } else {
          this.showToast(res.message, true);
        }
        this.saving      = false;
        this.statusAction = '';
      },
      error: err => {
        this.showToast(err.error?.message || 'Error updating status', true);
        this.saving = false;
      }
    });
  }

  showToast(msg: string, isError = false) {
    this.toastMsg   = msg;
    this.toastError = isError;
    setTimeout(() => { this.toastMsg = ''; }, 4000);
  }
}
