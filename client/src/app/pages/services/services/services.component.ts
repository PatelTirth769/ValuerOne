import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../../../config';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './services.component.html',
  styleUrl: './services.component.css'
})
export class ServicesComponent implements OnInit {
  private readonly API_URL = `${API_BASE_URL}/api/valuation`;

  // Dropdown options
  states: string[] = [];
  cities: string[] = [];
  propertyTypes: string[] = [];
  institutions: string[] = [];

  // Selected filters
  selectedState = '';
  selectedCity = '';
  selectedPropertyType = '';
  selectedInstitution = '';
  searchName = '';

  // Results
  results: any[] = [];
  hasSearched = false;
  isLoading = false;

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.loadFilterOptions();
  }

  loadFilterOptions(): void {
    this.http.get<any>(`${this.API_URL}/filter-options`).subscribe({
      next: (response) => {
        if (response.success) {
          this.states = response.data.states;
          this.cities = response.data.cities;
          this.propertyTypes = response.data.propertyTypes;
          this.institutions = response.data.institutions;
        }
      },
      error: (err) => console.error('Error loading filter options:', err)
    });
  }

  onSearch(): void {
    this.isLoading = true;
    this.hasSearched = true;

    const params: any = {};
    if (this.selectedState) params.state = this.selectedState;
    if (this.selectedCity) params.city = this.selectedCity;
    if (this.selectedPropertyType) params.property_type = this.selectedPropertyType;
    if (this.selectedInstitution) params.institution = this.selectedInstitution;
    if (this.searchName.trim()) params.property_name = this.searchName.trim();

    this.http.get<any>(`${this.API_URL}/search`, { params }).subscribe({
      next: (response) => {
        this.results = response.success ? response.data : [];
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Search error:', err);
        this.results = [];
        this.isLoading = false;
      }
    });
  }

  onClear(): void {
    this.selectedState = '';
    this.selectedCity = '';
    this.selectedPropertyType = '';
    this.selectedInstitution = '';
    this.searchName = '';
    this.results = [];
    this.hasSearched = false;
  }
}
