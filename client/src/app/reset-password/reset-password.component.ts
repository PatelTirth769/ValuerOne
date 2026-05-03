import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
    selector: 'app-reset-password',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    template: `
        <div class="reset-container">
            <div class="reset-card">
                <h2>Reset Password</h2>
                <p class="subtitle">Enter your new password below.</p>

                <div class="success-message" *ngIf="successMessage">
                    {{ successMessage }}
                    <a routerLink="/login" class="login-link">Go to Login</a>
                </div>

                <div class="error-message-box" *ngIf="errorMessage">
                    {{ errorMessage }}
                </div>

                <form [formGroup]="resetForm" (submit)="onSubmit($event)" *ngIf="!isSuccess">
                    <div class="input-group">
                        <label>New Password</label>
                        <input type="password" formControlName="password" placeholder="Enter new password"
                            [class.is-invalid]="isFieldInvalid('password')" [disabled]="isLoading">
                        <div class="error-message" *ngIf="resetForm.get('password')?.hasError('required') && isFieldInvalid('password')">
                            Password is required.
                        </div>
                        <div class="error-message" *ngIf="(resetForm.get('password')?.hasError('minlength') || resetForm.get('password')?.hasError('pattern')) && isFieldInvalid('password')">
                            Password must be 8+ chars (A-Z, a-z, 0-9, special).
                        </div>
                    </div>

                    <div class="input-group">
                        <label>Confirm Password</label>
                        <input type="password" formControlName="confirmPassword" placeholder="Confirm new password"
                            [class.is-invalid]="isFieldInvalid('confirmPassword')" [disabled]="isLoading">
                        <div class="error-message" *ngIf="resetForm.get('confirmPassword')?.hasError('required') && isFieldInvalid('confirmPassword')">
                            Please confirm your password.
                        </div>
                        <div class="error-message" *ngIf="resetForm.hasError('mismatch') && isFieldInvalid('confirmPassword')">
                            Passwords do not match.
                        </div>
                    </div>

                    <button type="submit" [disabled]="resetForm.invalid || isLoading">
                        <span *ngIf="!isLoading">Reset Password</span>
                        <span *ngIf="isLoading">Resetting...</span>
                    </button>
                </form>

                <p class="back-link">
                    <a routerLink="/login">← Back to Login</a>
                </p>
            </div>
        </div>
    `,
    styles: [`
        .reset-container {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: #f8fafc;
        }

        .reset-card {
            background: white;
            padding: 40px;
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
            max-width: 400px;
            width: 100%;
        }

        h2 {
            text-align: center;
            color: #1e293b;
            margin-bottom: 8px;
        }

        .subtitle {
            text-align: center;
            color: #64748b;
            margin-bottom: 24px;
            font-size: 0.95rem;
        }

        .input-group {
            margin-bottom: 20px;
        }

        .input-group label {
            display: block;
            margin-bottom: 8px;
            color: #64748b;
            font-size: 0.9rem;
            font-weight: 500;
        }

        .input-group input {
            width: 100%;
            padding: 12px;
            border-radius: 8px;
            border: 1px solid #cbd5e1;
            font-size: 1rem;
            box-sizing: border-box;
        }

        .input-group input:focus {
            border-color: #3b82f6;
            outline: none;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .input-group input.is-invalid {
            border-color: #dc2626;
        }

        .input-group input:disabled {
            background: #f1f5f9;
        }

        .error-message {
            color: #dc2626;
            font-size: 0.85rem;
            margin-top: 5px;
        }

        .error-message-box {
            background: #fef2f2;
            color: #dc2626;
            padding: 12px 16px;
            border-radius: 8px;
            margin-bottom: 20px;
            font-size: 0.9rem;
        }

        .success-message {
            background: #dcfce7;
            color: #166534;
            padding: 12px 16px;
            border-radius: 8px;
            margin-bottom: 20px;
            font-size: 0.9rem;
        }

        .login-link {
            display: block;
            margin-top: 10px;
            color: #166534;
            font-weight: 600;
        }

        button[type="submit"] {
            width: 100%;
            padding: 12px;
            background: #3b82f6;
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
        }

        button[type="submit"]:hover {
            background: #2563eb;
        }

        button[type="submit"]:disabled {
            background: #94a3b8;
            cursor: not-allowed;
        }

        .back-link {
            text-align: center;
            margin-top: 20px;
        }

        .back-link a {
            color: #3b82f6;
            text-decoration: none;
            font-weight: 500;
        }

        .back-link a:hover {
            text-decoration: underline;
        }
    `]
})
export class ResetPasswordComponent implements OnInit {
    resetForm: FormGroup;
    isLoading = false;
    isSuccess = false;
    successMessage = '';
    errorMessage = '';
    private token = '';

    constructor(
        private fb: FormBuilder,
        private route: ActivatedRoute,
        private router: Router,
        private authService: AuthService
    ) {
        this.resetForm = this.fb.group({
            password: ['', [
                Validators.required,
                Validators.minLength(8),
                Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
            ]],
            confirmPassword: ['', Validators.required]
        }, { validators: this.passwordMatchValidator });
    }

    ngOnInit() {
        this.token = this.route.snapshot.queryParams['token'];

        if (!this.token) {
            this.errorMessage = 'Invalid reset link. No token provided.';
        }
    }

    passwordMatchValidator(form: FormGroup) {
        const password = form.get('password');
        const confirmPassword = form.get('confirmPassword');

        if (password && confirmPassword && password.value !== confirmPassword.value) {
            return { mismatch: true };
        }
        return null;
    }

    onSubmit(event: Event) {
        event.preventDefault();
        this.errorMessage = '';
        this.successMessage = '';

        if (this.resetForm.invalid) {
            this.resetForm.markAllAsTouched();
            return;
        }

        if (!this.token) {
            this.errorMessage = 'Invalid reset token.';
            return;
        }

        this.isLoading = true;
        const { password } = this.resetForm.value;

        this.authService.resetPassword(this.token, password).subscribe({
            next: (response) => {
                this.isLoading = false;
                this.isSuccess = true;
                this.successMessage = response.message;
            },
            error: (error) => {
                this.isLoading = false;
                this.errorMessage = error.error?.message || 'Failed to reset password. The link may have expired.';
            }
        });
    }

    isFieldInvalid(fieldName: string): boolean {
        const field = this.resetForm.get(fieldName);
        return field ? field.invalid && (field.dirty || field.touched) : false;
    }
}
