import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config';

const API = `${API_BASE_URL}/api/valuer`;

@Injectable({ providedIn: 'root' })
export class ValuerService {

    constructor(private http: HttpClient) {}

    /** GET /api/valuer/master-data — all dropdown lists */
    getMasterData(): Observable<any> {
        return this.http.get(`${API}/master-data`);
    }

    /** POST /api/valuer/register — submit Join ValuerOne form */
    registerValuer(formData: FormData): Observable<any> {
        return this.http.post(`${API}/register`, formData);
    }

    /** GET /api/valuer/search — search approved valuers */
    searchValuers(filters: {
        state?: string;
        city?: string;
        speciality?: string;
        institution?: string;
        coverage_type?: string;
        name?: string;
        reference_number?: string;
    }): Observable<any> {
        let params = new HttpParams();
        Object.entries(filters).forEach(([k, v]) => {
            if (v) params = params.set(k, v);
        });
        return this.http.get(`${API}/search`, { params });
    }

    /** GET /api/valuer/filter-options — distinct values for filter dropdowns */
    getFilterOptions(): Observable<any> {
        return this.http.get(`${API}/filter-options`);
    }

    /** GET /api/valuer/reference/:ref_no — lookup by reference number */
    getByReferenceNumber(refNo: string): Observable<any> {
        return this.http.get(`${API}/reference/${refNo}`);
    }

    /** GET /api/valuer/:id — full profile */
    getValuerProfile(id: number): Observable<any> {
        return this.http.get(`${API}/${id}`);
    }

    /** PUT /api/valuer/:id — update profile */
    updateValuerProfile(id: number, data: any): Observable<any> {
        return this.http.put(`${API}/${id}`, data);
    }

    /** POST /api/auth/send-otp — send mobile OTP */
    sendOtp(mobile: string): Observable<any> {
        return this.http.post(`${API_BASE_URL}/api/auth/send-otp`, { mobile });
    }

    /** POST /api/auth/verify-otp — verify mobile OTP */
    verifyOtp(mobile: string, otp: string): Observable<any> {
        return this.http.post(`${API_BASE_URL}/api/auth/verify-otp`, { mobile, otp });
    }

    /** GET /api/valuer/my-application — logged-in valuer's application status */
    getMyApplication(): Observable<any> {
        return this.http.get(`${API}/my-application`);
    }

    /** POST /api/valuer/:id/payment-upload — upload check photo for payment */
    uploadPaymentCheck(valuerId: number, formData: FormData): Observable<any> {
        return this.http.post(`${API}/${valuerId}/payment-upload`, formData);
    }
}
