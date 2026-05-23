import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { ValuerService } from '../../services/valuer.service';
import { API_BASE_URL } from '../../config';

@Component({
    selector: 'app-valuer-profile',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './valuer-profile.component.html',
    styleUrl: './valuer-profile.component.css'
})
export class ValuerProfileComponent implements OnInit {

    valuer: any = null;
    isLoading = true;
    error = '';

    constructor(
        private route: ActivatedRoute,
        private valuerService: ValuerService
    ) {}

    ngOnInit() {
        const id = Number(this.route.snapshot.paramMap.get('id'));
        this.valuerService.getValuerProfile(id).subscribe({
            next: (res) => {
                this.valuer = res.data;
                this.isLoading = false;
            },
            error: () => {
                this.error = 'Could not load valuer profile.';
                this.isLoading = false;
            }
        });
    }

    getPhotoUrl(): string {
        if (!this.valuer?.profile_photo) return '/assets/images/default-avatar.png';
        const path = this.valuer.profile_photo.replace(/\\/g, '/');
        return `${API_BASE_URL}/${path}`;
    }

    getSpecialitiesByClass(): { cls: string; items: any[] }[] {
        const map: Record<string, any[]> = {};
        (this.valuer?.speciality_areas || []).forEach((s: any) => {
            const cls = s.speciality_class || 'General';
            if (!map[cls]) map[cls] = [];
            map[cls].push(s);
        });
        return Object.entries(map).map(([cls, items]) => ({ cls, items }));
    }

    getEmpanelmentsByType(): { type: string; items: any[] }[] {
        const map: Record<string, any[]> = {};
        (this.valuer?.bank_empanelments || []).forEach((e: any) => {
            const type = e.institution_type || 'Other';
            if (!map[type]) map[type] = [];
            map[type].push(e);
        });
        return Object.entries(map).map(([type, items]) => ({ type, items }));
    }

    getSecondaryStates(): string[] {
        return (this.valuer?.secondary_states || []).map((s: any) => s.state);
    }
}
