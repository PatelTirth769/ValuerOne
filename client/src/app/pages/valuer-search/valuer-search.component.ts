import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ValuerService } from '../../services/valuer.service';

@Component({
    selector: 'app-valuer-search',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule],
    templateUrl: './valuer-search.component.html',
    styleUrl: './valuer-search.component.css'
})
export class ValuerSearchComponent implements OnInit {

    filters = {
        name: '',
        state: '',
        city: '',
        speciality: '',
        institution: '',
        coverage_type: '',
        reference_number: ''
    };

    filterOptions: any = { states: [], cities: [], specialities: [], coverage_types: [] };
    results: any[] = [];
    isLoading = false;
    hasSearched = false;
    totalResults = 0;

    constructor(private valuerService: ValuerService) {}

    ngOnInit() {
        this.valuerService.getFilterOptions().subscribe({
            next: (res) => { this.filterOptions = res.data; },
            error: () => {}
        });
    }

    search() {
        this.isLoading = true;
        this.hasSearched = true;
        this.valuerService.searchValuers(this.filters).subscribe({
            next: (res) => {
                this.results = res.data;
                this.totalResults = res.count;
                this.isLoading = false;
            },
            error: () => {
                this.isLoading = false;
                alert('Search failed. Please try again.');
            }
        });
    }

    resetFilters() {
        this.filters = { name: '', state: '', city: '', speciality: '', institution: '', coverage_type: '', reference_number: '' };
        this.results = [];
        this.hasSearched = false;
    }
}
