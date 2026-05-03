import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ValuerService } from '../../services/valuer.service';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-my-application',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, DatePipe],
  template: `
    <div class="page-wrap">
      <div class="container">

        <!-- Loading -->
        <div class="loading-state" *ngIf="loading">
          <div class="spinner"></div>
          <p>Loading your application...</p>
        </div>

        <!-- No application found -->
        <div class="no-app" *ngIf="!loading && !app && !error">
          <div class="icon">📋</div>
          <h2>No Application Found</h2>
          <p>You haven't submitted a valuer application yet.</p>
          <a routerLink="/join" class="btn-primary">Join ValuerOne</a>
        </div>

        <!-- Error -->
        <div class="error-state" *ngIf="error && !app">
          <p>{{ error }}</p>
          <a routerLink="/join" class="btn-primary">Join ValuerOne</a>
        </div>

        <!-- Application Found -->
        <div *ngIf="!loading && app">

          <!-- Header -->
          <div class="page-header">
            <h1>My Application</h1>
            <p>Track the status of your ValuerOne membership</p>
          </div>

          <!-- Status Timeline -->
          <div class="timeline-card">
            <div class="ref-number">Reference: <strong>{{ app.reference_number }}</strong></div>

            <div class="timeline">
              <div class="step" [class.done]="true" [class.active]="app.status === 'pending'">
                <div class="step-icon">📝</div>
                <div class="step-body">
                  <div class="step-title">Application Submitted</div>
                  <div class="step-desc">{{ app.created_at | date:'dd MMM yyyy' }}</div>
                </div>
              </div>

              <div class="step-connector" [class.done]="app.payment_status !== 'pending'"></div>

              <div class="step" [class.done]="app.payment_status !== 'pending'"
                               [class.active]="app.payment_status === 'pending'">
                <div class="step-icon">💳</div>
                <div class="step-body">
                  <div class="step-title">Payment Check Upload</div>
                  <div class="step-desc" *ngIf="app.payment_status === 'pending'">Upload your cheque photo below</div>
                  <div class="step-desc" *ngIf="app.payment_status !== 'pending'">
                    Uploaded: {{ app.payment_uploaded_at | date:'dd MMM yyyy' }}
                  </div>
                </div>
              </div>

              <div class="step-connector" [class.done]="app.payment_status === 'verified' || app.payment_status === 'uploaded'"></div>

              <div class="step" [class.done]="app.payment_status === 'verified'"
                               [class.active]="app.payment_status === 'uploaded'">
                <div class="step-icon">🔍</div>
                <div class="step-body">
                  <div class="step-title">Admin Review</div>
                  <div class="step-desc" *ngIf="app.payment_status === 'uploaded'">Under review (2-3 business days)</div>
                  <div class="step-desc" *ngIf="app.payment_status === 'verified'">Payment verified</div>
                  <div class="step-desc rejected" *ngIf="app.payment_status === 'rejected'">
                    Payment rejected: {{ app.payment_rejection_reason }}
                  </div>
                </div>
              </div>

              <div class="step-connector" [class.done]="app.status === 'approved'"></div>

              <div class="step" [class.done]="app.status === 'approved'"
                               [class.active]="app.status === 'under_review'"
                               [class.rejected]="app.status === 'rejected'">
                <div class="step-icon">{{ app.status === 'approved' ? '✅' : app.status === 'rejected' ? '❌' : '⏳' }}</div>
                <div class="step-body">
                  <div class="step-title">Final Decision</div>
                  <div class="step-desc" *ngIf="app.status === 'approved'">
                    ✅ Approved! Your profile is live.
                  </div>
                  <div class="step-desc" *ngIf="app.status === 'rejected'">
                    ❌ Rejected: {{ app.rejection_reason }}
                  </div>
                  <div class="step-desc" *ngIf="app.status === 'pending' || app.status === 'under_review'">
                    Awaiting admin decision
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Membership Fee Info (if payment not yet uploaded) -->
          <div class="fee-info-card" *ngIf="app.payment_status === 'pending' || app.payment_status === 'rejected'">
            <h3>💰 Membership Fee Information</h3>
            <div class="fee-amount" *ngIf="feeInfo">
              ₹{{ feeInfo.amount | number }} <span class="per-year">per year</span>
            </div>
            <p>Draw a cheque payable to <strong>"ValuerOne"</strong> for the membership fee.</p>
            <ul>
              <li>Take a clear photo of the front of the cheque</li>
              <li>Ensure the cheque number, date, amount and bank details are clearly visible</li>
              <li>Upload the photo using the form below</li>
              <li>Mail the physical cheque to our office (address in confirmation email)</li>
            </ul>
          </div>

          <!-- Payment Upload Form -->
          <div class="upload-card" *ngIf="app.payment_status === 'pending' || app.payment_status === 'rejected'">
            <h3>📸 Upload Payment Check Photo</h3>
            <p class="sub">Upload a clear photo of your signed cheque for membership fee payment</p>

            <div class="form-grid">
              <div class="form-group">
                <label>Cheque Amount (₹) <span class="req">*</span></label>
                <input class="input" type="number" [(ngModel)]="paymentForm.payment_amount"
                       placeholder="e.g. 5000" />
              </div>
              <div class="form-group">
                <label>Cheque Date <span class="req">*</span></label>
                <input class="input" type="date" [(ngModel)]="paymentForm.payment_date" />
              </div>
              <div class="form-group">
                <label>Bank Name <span class="req">*</span></label>
                <input class="input" type="text" [(ngModel)]="paymentForm.payment_bank"
                       placeholder="e.g. State Bank of India" />
              </div>
              <div class="form-group">
                <label>Cheque Number <span class="req">*</span></label>
                <input class="input" type="text" [(ngModel)]="paymentForm.payment_cheque_number"
                       placeholder="6-digit cheque number" />
              </div>
            </div>

            <!-- File Upload -->
            <div class="file-upload-zone"
                 [class.has-file]="selectedFile"
                 (click)="fileInput.click()"
                 (dragover)="$event.preventDefault()"
                 (drop)="onDrop($event)">
              <input #fileInput type="file" accept="image/jpeg,image/png,image/jpg,application/pdf"
                     (change)="onFileChange($event)" style="display:none" />
              <div *ngIf="!selectedFile" class="upload-placeholder">
                <div class="upload-icon">📤</div>
                <p>Click or drag & drop cheque photo here</p>
                <small>JPG, PNG or PDF · max 5MB</small>
              </div>
              <div *ngIf="selectedFile" class="file-preview">
                <div class="file-name">📄 {{ selectedFile.name }}</div>
                <img *ngIf="previewUrl" [src]="previewUrl" class="preview-img" alt="Check preview" />
              </div>
            </div>

            <!-- Error / Success -->
            <div class="form-error" *ngIf="formError">{{ formError }}</div>
            <div class="form-success" *ngIf="formSuccess">{{ formSuccess }}</div>

            <button class="btn-submit" (click)="submitPayment()" [disabled]="submitting">
              {{ submitting ? 'Uploading...' : 'Submit Payment Check' }}
            </button>
          </div>

          <!-- Approved — show link to profile -->
          <div class="approved-card" *ngIf="app.status === 'approved'">
            <div class="approved-icon">🎉</div>
            <h2>Congratulations!</h2>
            <p>Your profile is now live on ValuerOne.</p>
            <a routerLink="/find-valuer" class="btn-primary">View Directory</a>
          </div>

        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-wrap { background: #f0f2f5; min-height: 100vh; padding: 40px 20px; }
    .container { max-width: 760px; margin: 0 auto; }
    .page-header { margin-bottom: 28px; }
    .page-header h1 { margin: 0 0 6px; font-size: 28px; color: #1a1a2e; }
    .page-header p { margin: 0; color: #666; font-size: 15px; }

    /* Timeline */
    .timeline-card {
      background: #fff;
      border-radius: 16px;
      padding: 28px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.06);
      margin-bottom: 24px;
    }
    .ref-number {
      font-size: 13px;
      color: #888;
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 1px solid #f0f0f0;
    }
    .ref-number strong { color: #1a1a2e; font-family: monospace; font-size: 16px; letter-spacing: 2px; }

    .timeline { display: flex; flex-direction: column; gap: 0; }
    .step { display: flex; gap: 16px; align-items: flex-start; }
    .step-connector {
      width: 2px;
      height: 28px;
      background: #e0e0e0;
      margin: 4px 0 4px 19px;
    }
    .step-connector.done { background: #27ae60; }
    .step-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #f0f0f0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      flex-shrink: 0;
    }
    .step.done .step-icon { background: #e8f5e9; }
    .step.active .step-icon { background: #e3f2fd; box-shadow: 0 0 0 4px rgba(33,150,243,0.15); }
    .step.rejected .step-icon { background: #fce8e6; }
    .step-body { flex: 1; padding-top: 6px; }
    .step-title { font-weight: 600; font-size: 14px; color: #1a1a2e; }
    .step-desc { font-size: 13px; color: #666; margin-top: 2px; }
    .step-desc.rejected { color: #e74c3c; }

    /* Fee info */
    .fee-info-card {
      background: #fff8e1;
      border: 1px solid #ffe082;
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 24px;
    }
    .fee-info-card h3 { margin: 0 0 12px; font-size: 16px; color: #1a1a2e; }
    .fee-amount { font-size: 32px; font-weight: 800; color: #1a1a2e; margin-bottom: 8px; }
    .per-year { font-size: 14px; font-weight: 400; color: #666; }
    .fee-info-card p, .fee-info-card ul { color: #555; font-size: 14px; }
    .fee-info-card li { margin-bottom: 4px; }

    /* Upload card */
    .upload-card {
      background: #fff;
      border-radius: 16px;
      padding: 28px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.06);
      margin-bottom: 24px;
    }
    .upload-card h3 { margin: 0 0 6px; font-size: 18px; color: #1a1a2e; }
    .upload-card .sub { margin: 0 0 24px; color: #666; font-size: 14px; }

    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
    .form-group label { display: block; font-size: 12px; font-weight: 600; color: #555; margin-bottom: 5px; }
    .req { color: #e74c3c; }
    .input {
      width: 100%;
      padding: 10px 14px;
      border: 1px solid #ddd;
      border-radius: 8px;
      font-size: 14px;
      box-sizing: border-box;
      outline: none;
      transition: border-color 0.18s;
    }
    .input:focus { border-color: #6c63ff; }

    .file-upload-zone {
      border: 2px dashed #d0d0d0;
      border-radius: 12px;
      padding: 32px;
      text-align: center;
      cursor: pointer;
      margin-bottom: 16px;
      transition: all 0.18s;
      background: #fafafa;
    }
    .file-upload-zone:hover { border-color: #6c63ff; background: #f0f0ff; }
    .file-upload-zone.has-file { border-color: #27ae60; background: #f0fdf4; }
    .upload-icon { font-size: 40px; margin-bottom: 12px; }
    .upload-placeholder p { margin: 0 0 4px; color: #555; font-size: 15px; }
    .upload-placeholder small { color: #999; font-size: 12px; }
    .file-name { font-size: 14px; font-weight: 600; color: #27ae60; margin-bottom: 12px; }
    .preview-img { max-width: 320px; max-height: 240px; border-radius: 8px; object-fit: contain; border: 1px solid #e0e0e0; }

    .form-error   { color: #e74c3c; font-size: 13px; margin-bottom: 12px; padding: 8px 12px; background: #fce8e6; border-radius: 6px; }
    .form-success { color: #27ae60; font-size: 13px; margin-bottom: 12px; padding: 8px 12px; background: #e8f5e9; border-radius: 6px; }

    .btn-submit {
      width: 100%;
      padding: 14px;
      background: #6c63ff;
      color: #fff;
      border: none;
      border-radius: 10px;
      font-size: 16px;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.18s;
    }
    .btn-submit:hover:not(:disabled) { background: #5a52e0; }
    .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

    /* Approved card */
    .approved-card {
      background: #e8f5e9;
      border-radius: 16px;
      padding: 40px;
      text-align: center;
      margin-bottom: 24px;
    }
    .approved-icon { font-size: 56px; margin-bottom: 12px; }
    .approved-card h2 { margin: 0 0 8px; color: #1a1a2e; }
    .approved-card p { margin: 0 0 20px; color: #555; }

    .btn-primary {
      display: inline-block;
      padding: 12px 28px;
      background: #6c63ff;
      color: #fff;
      border-radius: 10px;
      text-decoration: none;
      font-weight: 700;
      font-size: 15px;
    }
    .btn-primary:hover { background: #5a52e0; }

    /* Loading/No app */
    .loading-state { text-align: center; padding: 80px 20px; }
    .spinner {
      width: 40px; height: 40px;
      border: 4px solid #e0e0e0;
      border-top-color: #6c63ff;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin: 0 auto 16px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .no-app, .error-state {
      text-align: center; padding: 80px 20px;
      background: #fff; border-radius: 16px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.06);
    }
    .no-app .icon { font-size: 48px; margin-bottom: 12px; }
    .no-app h2 { margin: 0 0 8px; color: #1a1a2e; }
    .no-app p, .error-state p { margin: 0 0 20px; color: #666; }
    .error-state p { color: #e74c3c; }

    @media(max-width: 600px) {
      .form-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class MyApplicationComponent implements OnInit {
  app: any = null;
  loading  = true;
  error    = '';
  feeInfo: any = null;

  selectedFile: File | null = null;
  previewUrl: string | null = null;
  submitting = false;
  formError  = '';
  formSuccess = '';

  paymentForm = {
    payment_amount:        '',
    payment_date:          '',
    payment_bank:          '',
    payment_cheque_number: ''
  };

  constructor(
    private valuerService: ValuerService,
    private adminService: AdminService
  ) {}

  ngOnInit() {
    this.valuerService.getMyApplication().subscribe({
      next: res => {
        if (res.success) {
          this.app = res.data;
          if (this.app?.payment_status === 'pending' || this.app?.payment_status === 'rejected') {
            this.loadFee();
          }
        } else {
          this.error = res.message;
        }
        this.loading = false;
      },
      error: err => {
        if (err.status === 404) {
          this.app = null;
        } else {
          this.error = err.error?.message || 'Failed to load application';
        }
        this.loading = false;
      }
    });
  }

  loadFee() {
    this.adminService.getMembershipFee().subscribe({
      next: res => { if (res.success) this.feeInfo = res.data; }
    });
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.setFile(input.files[0]);
    }
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file) this.setFile(file);
  }

  setFile(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      this.formError = 'File too large. Maximum 5MB allowed.';
      return;
    }
    this.selectedFile = file;
    this.formError = '';
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = e => { this.previewUrl = e.target?.result as string; };
      reader.readAsDataURL(file);
    } else {
      this.previewUrl = null;
    }
  }

  submitPayment() {
    this.formError  = '';
    this.formSuccess = '';

    if (!this.selectedFile) {
      this.formError = 'Please select a cheque photo.';
      return;
    }
    if (!this.paymentForm.payment_amount) {
      this.formError = 'Please enter the cheque amount.';
      return;
    }
    if (!this.paymentForm.payment_date) {
      this.formError = 'Please enter the cheque date.';
      return;
    }
    if (!this.paymentForm.payment_bank) {
      this.formError = 'Please enter the bank name.';
      return;
    }
    if (!this.paymentForm.payment_cheque_number) {
      this.formError = 'Please enter the cheque number.';
      return;
    }

    const fd = new FormData();
    fd.append('payment_check_photo',   this.selectedFile);
    fd.append('payment_amount',        this.paymentForm.payment_amount);
    fd.append('payment_date',          this.paymentForm.payment_date);
    fd.append('payment_bank',          this.paymentForm.payment_bank);
    fd.append('payment_cheque_number', this.paymentForm.payment_cheque_number);

    this.submitting = true;
    this.valuerService.uploadPaymentCheck(this.app.id, fd).subscribe({
      next: res => {
        if (res.success) {
          this.formSuccess     = res.message;
          this.app.payment_status = 'uploaded';
          this.selectedFile    = null;
          this.previewUrl      = null;
        } else {
          this.formError = res.message;
        }
        this.submitting = false;
      },
      error: err => {
        this.formError  = err.error?.message || 'Upload failed. Please try again.';
        this.submitting = false;
      }
    });
  }
}
