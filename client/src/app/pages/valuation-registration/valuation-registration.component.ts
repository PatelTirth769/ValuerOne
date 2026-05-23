import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../../config';

@Component({
  selector: 'app-valuation-registration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './valuation-registration.component.html',
  styleUrl: './valuation-registration.component.css'
})
export class ValuationRegistrationComponent {
  valuationForm: FormGroup;
  selectedFile: File | null = null;

  constructor(private fb: FormBuilder, private http: HttpClient) {
    this.valuationForm = this.fb.group({
      property_type: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      location: ['', Validators.required],
      property_name: ['', Validators.required],
      institution: [''], // Optional
      certificate_upload: ['', Validators.required], // Validator checks if value is set (path)
      certificate_type: [''], // Optional
      pan: ['', [Validators.pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)]],
      aadhar: ['', [Validators.pattern(/^[2-9]{1}[0-9]{3}[0-9]{4}[0-9]{4}$/)]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onFileSelect(event: any) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      const validTypes = ['application/pdf'];
      const maxSize = 5 * 1024 * 1024; // 5MB

      // Check File Type
      if (!file.type.startsWith('image/') && !validTypes.includes(file.type)) {
        this.valuationForm.get('certificate_upload')?.setErrors({ invalidType: true });
        this.selectedFile = null;
        return;
      }

      // Check File Size
      if (file.size > maxSize) {
        this.valuationForm.get('certificate_upload')?.setErrors({ maxSize: true });
        this.selectedFile = null;
        return;
      }

      // Valid File
      this.selectedFile = file;
      // We must clear errors manually if previously invalid, but since input changed verify validation status
      // The 'required' validator might still be active if we don't set a value, but file input usually sets value.
      // However, we manually set errors above. If valid, we might need to update validity.
      this.valuationForm.patchValue({ certificate_upload: 'valid' }); // valid placeholder
      this.valuationForm.get('certificate_upload')?.setErrors(null);
    }
  }

  onSubmit(event: Event) {
    event.preventDefault(); // always prevent default logic

    if (this.valuationForm.invalid) {
      this.valuationForm.markAllAsTouched(); // Trigger validation messages
      return;
    }

    const formData = new FormData();
    // Append all form values
    Object.keys(this.valuationForm.controls).forEach(key => {
      const value = this.valuationForm.get(key)?.value;
      if (key !== 'certificate_upload') { // Skip file path string, we use selectedFile
        formData.append(key, value || '');
      }
    });

    if (this.selectedFile) {
      formData.append('certificate_upload', this.selectedFile);
    }

    console.log('Submitting Valuation Registration...');

    this.http.post(`${API_BASE_URL}/api/valuation/register`, formData).subscribe({
      next: (response: any) => {
        console.log('Success:', response);
        alert('Valuation Registered Successfully!');
        this.valuationForm.reset();
        this.selectedFile = null;
      },
      error: (error) => {
        console.error('Error:', error);
        alert('Failed to register valuation. Please try again.');
      }
    });
  }

  // Helper to check if a field is invalid and touched
  isFieldInvalid(fieldName: string): boolean {
    const field = this.valuationForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }
}
