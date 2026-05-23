import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config';

const API = `${API_BASE_URL}/api/admin`;
const VALUER_API = `${API_BASE_URL}/api/valuer`;
const FEE_API = `${API_BASE_URL}/api/membership-fee`;

@Injectable({ providedIn: 'root' })
export class AdminService {

    constructor(private http: HttpClient) {}

    /** GET /api/admin/dashboard */
    getDashboardStats(): Observable<any> {
        return this.http.get(`${API}/dashboard`);
    }

    /** GET /api/admin/valuers */
    getValuerList(filters: {
        status?: string;
        payment_status?: string;
        search?: string;
        page?: number;
        limit?: number;
    } = {}): Observable<any> {
        let params = new HttpParams();
        Object.entries(filters).forEach(([k, v]) => {
            if (v !== undefined && v !== null && v !== '') params = params.set(k, String(v));
        });
        return this.http.get(`${API}/valuers`, { params });
    }

    /** GET /api/admin/valuers/:id */
    getValuerDetail(id: number): Observable<any> {
        return this.http.get(`${API}/valuers/${id}`);
    }

    /** PUT /api/admin/valuers/:id/status */
    updateValuerStatus(id: number, action: 'approve' | 'reject', notes?: string, rejection_reason?: string): Observable<any> {
        return this.http.put(`${API}/valuers/${id}/status`, { action, notes, rejection_reason });
    }

    /** PUT /api/admin/valuers/:id/payment */
    updatePaymentStatus(id: number, action: 'verify' | 'reject', notes?: string, rejection_reason?: string): Observable<any> {
        return this.http.put(`${API}/valuers/${id}/payment`, { action, notes, rejection_reason });
    }

    /** GET /api/admin/audit-log */
    getAuditLog(page = 1, limit = 50): Observable<any> {
        return this.http.get(`${API}/audit-log`, { params: new HttpParams().set('page', page).set('limit', limit) });
    }

    /** GET /api/membership-fee (public endpoint) */
    getMembershipFee(): Observable<any> {
        return this.http.get(FEE_API);
    }

    /** GET /api/valuer/my-application — valuer checks their own status */
    getMyApplication(): Observable<any> {
        return this.http.get(`${VALUER_API}/my-application`);
    }

    /** POST /api/valuer/:id/payment-upload */
    uploadPaymentCheck(valuerId: number, formData: FormData): Observable<any> {
        return this.http.post(`${VALUER_API}/${valuerId}/payment-upload`, formData);
    }
}
