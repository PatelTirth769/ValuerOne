import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject, tap, catchError, throwError } from 'rxjs';
import { API_BASE_URL } from '../config';

export interface User {
    id: number;
    username: string;
    email: string;
    role?: 'user' | 'admin';
    profileImage?: string;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    data?: {
        user: User;
        accessToken: string;
        refreshToken: string;
    };
}

export interface ApiResponse {
    success: boolean;
    message: string;
    data?: any;
    code?: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly API_URL = `${API_BASE_URL}/api/auth`;
    private readonly ACCESS_TOKEN_KEY = 'accessToken';
    private readonly REFRESH_TOKEN_KEY = 'refreshToken';
    private readonly USER_KEY = 'user';

    private currentUserSubject = new BehaviorSubject<User | null>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    public isAuthenticated = signal(false);

    constructor(
        private http: HttpClient,
        private router: Router
    ) {
        this.loadStoredUser();
    }

    private loadStoredUser(): void {
        if (typeof window !== 'undefined') {
            const storedUser = localStorage.getItem(this.USER_KEY);
            const accessToken = localStorage.getItem(this.ACCESS_TOKEN_KEY);

            if (storedUser && accessToken) {
                this.currentUserSubject.next(JSON.parse(storedUser));
                this.isAuthenticated.set(true);
            }
        }
    }

    register(username: string, email: string, password: string): Observable<ApiResponse> {
        return this.http.post<ApiResponse>(`${this.API_URL}/register`, {
            username,
            email,
            password
        });
    }

    login(email: string, password: string): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.API_URL}/login`, {
            email,
            password
        }).pipe(
            tap(response => {
                if (response.success && response.data) {
                    this.storeTokens(response.data.accessToken, response.data.refreshToken);
                    this.storeUser(response.data.user);
                    this.currentUserSubject.next(response.data.user);
                    this.isAuthenticated.set(true);
                }
            })
        );
    }

    logout(): Observable<ApiResponse> {
        const refreshToken = this.getRefreshToken();
        return this.http.post<ApiResponse>(`${this.API_URL}/logout`, { refreshToken }).pipe(
            tap(() => this.clearSession()),
            catchError(error => {
                this.clearSession();
                return throwError(() => error);
            })
        );
    }

    refreshToken(): Observable<{ success: boolean; data: { accessToken: string } }> {
        const refreshToken = this.getRefreshToken();
        return this.http.post<{ success: boolean; data: { accessToken: string } }>(
            `${this.API_URL}/refresh-token`,
            { refreshToken }
        ).pipe(
            tap(response => {
                if (response.success && response.data) {
                    this.storeTokens(response.data.accessToken, refreshToken!);
                }
            })
        );
    }

    verifyEmail(token: string): Observable<ApiResponse> {
        return this.http.get<ApiResponse>(`${this.API_URL}/verify-email?token=${token}`);
    }

    resendVerification(email: string): Observable<ApiResponse> {
        return this.http.post<ApiResponse>(`${this.API_URL}/resend-verification`, { email });
    }

    forgotPassword(email: string): Observable<ApiResponse> {
        return this.http.post<ApiResponse>(`${this.API_URL}/forgot-password`, { email });
    }

    resetPassword(token: string, newPassword: string): Observable<ApiResponse> {
        return this.http.post<ApiResponse>(`${this.API_URL}/reset-password`, { token, newPassword });
    }

    getProfile(): Observable<ApiResponse> {
        return this.http.get<ApiResponse>(`${this.API_URL}/me`);
    }

    // Token management
    getAccessToken(): string | null {
        if (typeof window !== 'undefined') {
            return localStorage.getItem(this.ACCESS_TOKEN_KEY);
        }
        return null;
    }

    getRefreshToken(): string | null {
        if (typeof window !== 'undefined') {
            return localStorage.getItem(this.REFRESH_TOKEN_KEY);
        }
        return null;
    }

    private storeTokens(accessToken: string, refreshToken: string): void {
        if (typeof window !== 'undefined') {
            localStorage.setItem(this.ACCESS_TOKEN_KEY, accessToken);
            localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
        }
    }

    private storeUser(user: User): void {
        if (typeof window !== 'undefined') {
            localStorage.setItem(this.USER_KEY, JSON.stringify(user));
        }
    }

    clearSession(): void {
        if (typeof window !== 'undefined') {
            localStorage.removeItem(this.ACCESS_TOKEN_KEY);
            localStorage.removeItem(this.REFRESH_TOKEN_KEY);
            localStorage.removeItem(this.USER_KEY);
        }
        this.currentUserSubject.next(null);
        this.isAuthenticated.set(false);
    }

    logoutAndRedirect(): void {
        this.logout().subscribe({
            next: () => this.router.navigate(['/login']),
            error: () => this.router.navigate(['/login'])
        });
    }

    get currentUser(): User | null {
        return this.currentUserSubject.value;
    }
}
