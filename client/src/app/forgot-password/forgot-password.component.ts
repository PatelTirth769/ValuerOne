import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
    selector: 'app-forgot-password',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    template: `
        <div class="forgot-container">
            <div class="forgot-card">
                <h2>Forgot Password</h2>
                <p class="subtitle">Enter your email address and we'll send you a link to reset your password.</p>

                <div class="success-message" *ngIf="successMessage">
                    {{ successMessage }}
                </div>

                <div class="error-message-box" *ngIf="errorMessage">
                    {{ errorMessage }}
                </div>

                <form [formGroup]="forgotForm" (submit)="onSubmit($event)" *ngIf="!isSubmitted">
                    <div class="input-group">
                        <label>Email</label>
                        <input type="email" formControlName="email" placeholder="Enter your email"
                            [class.is-invalid]="isFieldInvalid('email')" [disabled]="isLoading">
                        <div class="error-message" *ngIf="forgotForm.get('email')?.hasError('required') && isFieldInvalid('email')">
                            Email is required.
                        </div>
                        <div class="error-message" *ngIf="forgotForm.get('email')?.hasError('email') && isFieldInvalid('email')">
                            Invalid email address.
                        </div>
                    </div>

                    <button type="submit" [disabled]="forgotForm.invalid || isLoading">
                        <span *ngIf="!isLoading">Send Reset Link</span>
                        <span *ngIf="isLoading">Sending...</span>
                    </button>
                </form>

                <p class="back-link">
                    <a routerLink="/login">← Back to Login</a>
                </p>
            </div>
        </div>
    `,
    styles: [`
        .forgot-container {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: #f8fafc;
        }

        .forgot-card {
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
export class ForgotPasswordComponent {
    forgotForm: FormGroup;
    isLoading = false;
    isSubmitted = false;
    successMessage = '';
    errorMessage = '';

    constructor(
        private fb: FormBuilder,
        private authService: AuthService
    ) {
        this.forgotForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]]
        });
    }

    onSubmit(event: Event) {
        event.preventDefault();
        this.errorMessage = '';
        this.successMessage = '';

        if (this.forgotForm.invalid) {
            this.forgotForm.markAllAsTouched();
            return;
        }

        this.isLoading = true;
        const { email } = this.forgotForm.value;

        this.authService.forgotPassword(email).subscribe({
            next: (response) => {
                this.isLoading = false;
                this.successMessage = response.message;
                this.isSubmitted = true;
            },
            error: (error) => {
                this.isLoading = false;
                this.errorMessage = error.error?.message || 'Failed to send reset email. Please try again.';
            }
        });
    }

    isFieldInvalid(fieldName: string): boolean {
        const field = this.forgotForm.get(fieldName);
        return field ? field.invalid && (field.dirty || field.touched) : false;
    }
}
