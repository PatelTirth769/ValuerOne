import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
    selector: 'app-verify-email',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
        <div class="verify-container">
            <div class="verify-card">
                <!-- Loading State -->
                <div *ngIf="isLoading" class="loading">
                    <div class="spinner"></div>
                    <h2>Verifying your email...</h2>
                    <p>Please wait while we verify your email address.</p>
                </div>

                <!-- Success State -->
                <div *ngIf="!isLoading && isSuccess" class="success">
                    <div class="icon success-icon">✓</div>
                    <h2>Email Verified!</h2>
                    <p>{{ message }}</p>
                    <a routerLink="/login" class="btn-primary">Go to Login</a>
                </div>

                <!-- Error State -->
                <div *ngIf="!isLoading && !isSuccess" class="error">
                    <div class="icon error-icon">✗</div>
                    <h2>Verification Failed</h2>
                    <p>{{ message }}</p>
                    <a routerLink="/login" class="btn-secondary">Back to Login</a>
                </div>
            </div>
        </div>
    `,
    styles: [`
        .verify-container {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: #f8fafc;
        }

        .verify-card {
            background: white;
            padding: 40px;
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
            text-align: center;
            max-width: 400px;
            width: 100%;
        }

        .loading h2, .success h2, .error h2 {
            color: #1e293b;
            margin-bottom: 12px;
        }

        .loading p, .success p, .error p {
            color: #64748b;
            margin-bottom: 24px;
        }

        .spinner {
            width: 50px;
            height: 50px;
            border: 4px solid #e2e8f0;
            border-top-color: #3b82f6;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 20px;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }

        .icon {
            width: 60px;
            height: 60px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 28px;
            margin: 0 auto 20px;
        }

        .success-icon {
            background: #dcfce7;
            color: #16a34a;
        }

        .error-icon {
            background: #fef2f2;
            color: #dc2626;
        }

        .btn-primary {
            display: inline-block;
            padding: 12px 32px;
            background: #3b82f6;
            color: white;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 600;
            transition: background 0.2s;
        }

        .btn-primary:hover {
            background: #2563eb;
        }

        .btn-secondary {
            display: inline-block;
            padding: 12px 32px;
            background: #f1f5f9;
            color: #64748b;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 600;
            transition: background 0.2s;
        }

        .btn-secondary:hover {
            background: #e2e8f0;
        }
    `]
})
export class VerifyEmailComponent implements OnInit {
    isLoading = true;
    isSuccess = false;
    message = '';

    constructor(
        private route: ActivatedRoute,
        private authService: AuthService,
        private router: Router
    ) { }

    ngOnInit() {
        const token = this.route.snapshot.queryParams['token'];

        if (!token) {
            this.isLoading = false;
            this.isSuccess = false;
            this.message = 'Invalid verification link. No token provided.';
            return;
        }

        this.authService.verifyEmail(token).subscribe({
            next: (response) => {
                this.isLoading = false;
                this.isSuccess = response.success;
                this.message = response.message;
            },
            error: (error) => {
                this.isLoading = false;
                this.isSuccess = false;
                this.message = error.error?.message || 'Email verification failed. The link may have expired.';
            }
        });
    }
}
