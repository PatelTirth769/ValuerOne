import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ValuerService } from '../../services/valuer.service';
import { MultiSelectComponent } from '../../shared/multi-select/multi-select.component';

@Component({
    selector: 'app-join-valuerone',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, MultiSelectComponent],
    templateUrl: './join-valuerone.component.html',
    styleUrl: './join-valuerone.component.css'
})
export class JoinValuerOneComponent implements OnInit {

    currentStep = 1;
    totalSteps = 8;
    isSubmitting = false;
    otpSent = false;
    otpVerified = false;
    devOtp = '';

    masterData: any = null;

    // Files
    profilePhotoFile: File | null = null;
    rvoFiles: { [index: number]: File } = {};

    // Multi-select state
    ibbiCategories: string[] = [];
    ibbiAssetClasses: string[] = [];
    selectedRvos: string[] = [];
    selectedPsuBanks: string[] = [];
    selectedPrivateBanks: string[] = [];
    selectedNbfcs: string[] = [];
    selectedArcs: string[] = [];
    selectedPsuInsurance: string[] = [];
    selectedPrivateInsurance: string[] = [];
    selectedLandBuilding: string[] = [];
    selectedPlantMachinery: string[] = [];
    selectedSecurities: string[] = [];
    selectedSecondaryStates: string[] = [];
    selectedDistricts: string[] = [];
    selectedPaymentModes: string[] = [];

    form!: FormGroup;

    steps = [
        { num: 1, label: 'Personal Details' },
        { num: 2, label: 'Contact Details' },
        { num: 3, label: 'IBBI & RVO' },
        { num: 4, label: 'Empanelment' },
        { num: 5, label: 'Speciality' },
        { num: 6, label: 'Experience' },
        { num: 7, label: 'Geography' },
        { num: 8, label: 'Commercial' },
    ];

    constructor(
        private fb: FormBuilder,
        private valuerService: ValuerService,
        private router: Router
    ) {}

    ngOnInit() {
        this.buildForm();
        this.valuerService.getMasterData().subscribe({
            next: (res) => { this.masterData = res.data; },
            error: () => alert('Failed to load form options. Please refresh.')
        });
    }

    buildForm() {
        this.form = this.fb.group({
            // Step 1
            full_name:               ['', Validators.required],
            father_or_signatory_name:['', Validators.required],
            date_of_birth:           ['', Validators.required],
            gender:                  ['', Validators.required],
            pan_number:              ['', [Validators.required, Validators.pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)]],
            // Step 2
            mobile:                  ['', [Validators.required, Validators.pattern(/^[6-9][0-9]{9}$/)]],
            otp:                     [''],
            email:                   ['', [Validators.required, Validators.email]],
            office_address:          ['', Validators.required],
            area:                    [''],
            city:                    ['', Validators.required],
            district:                ['', Validators.required],
            state:                   ['', Validators.required],
            pin_code:                ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]],
            map_latitude:            [''],
            map_longitude:           [''],
            // Step 3 — RVO memberships as FormArray
            rvo_memberships: this.fb.array([]),
            govt_others:             [''],
            // Step 6
            years_of_experience:    ['', Validators.required],
            assignments_completed_range: ['', Validators.required],
            avg_ticket_size:        ['', Validators.required],
            coverage_type:          ['', Validators.required],
            // Step 7
            primary_state:          ['', Validators.required],
            willing_outstation:     [false],
            willing_emergency:      [false],
            willing_pan_india_travel:[false],
            // Step 8
            preferred_fee_band:     [''],
            assignment_size:        ['', Validators.required],
            turnaround_time:        ['', Validators.required],
        });
    }

    get rvoArray(): FormArray {
        return this.form.get('rvo_memberships') as FormArray;
    }

    addRvo() {
        this.rvoArray.push(this.fb.group({
            rvo_name:         ['', Validators.required],
            membership_number:[''],
            validity_date:    [''],
        }));
    }

    removeRvo(i: number) {
        this.rvoArray.removeAt(i);
        delete this.rvoFiles[i];
    }

    onRvoCertSelect(event: any, index: number) {
        const file = event.target.files[0];
        if (file) this.rvoFiles[index] = file;
    }

    onProfilePhotoSelect(event: any) {
        const file = event.target.files[0];
        const allowed = ['image/jpeg', 'image/png', 'image/jpg'];
        if (file && allowed.includes(file.type) && file.size <= 2 * 1024 * 1024) {
            this.profilePhotoFile = file;
        } else {
            alert('Profile photo must be JPG/PNG and under 2MB.');
            event.target.value = '';
        }
    }

    sendOtp() {
        const mobile = this.form.get('mobile')?.value;
        if (!mobile || !/^[6-9][0-9]{9}$/.test(mobile)) {
            alert('Enter a valid 10-digit mobile number first.');
            return;
        }
        this.valuerService.sendOtp(mobile).subscribe({
            next: (res) => {
                this.otpSent = true;
                if (res.dev_otp) this.devOtp = res.dev_otp;
                alert(res.message);
            },
            error: () => alert('Failed to send OTP. Try again.')
        });
    }

    verifyOtp() {
        const mobile = this.form.get('mobile')?.value;
        const otp    = this.form.get('otp')?.value;
        this.valuerService.verifyOtp(mobile, otp).subscribe({
            next: (res) => {
                this.otpVerified = true;
                alert(res.message);
            },
            error: () => alert('Invalid or expired OTP.')
        });
    }

    nextStep() {
        if (this.currentStep < this.totalSteps) this.currentStep++;
    }

    prevStep() {
        if (this.currentStep > 1) this.currentStep--;
    }

    goToStep(n: number) { this.currentStep = n; }

    isStepValid(): boolean {
        switch (this.currentStep) {
            case 1: return (
                !!this.form.get('full_name')?.valid &&
                !!this.form.get('father_or_signatory_name')?.valid &&
                !!this.form.get('date_of_birth')?.valid &&
                !!this.form.get('gender')?.valid &&
                !!this.form.get('pan_number')?.valid &&
                !!this.profilePhotoFile
            );
            case 2: return (
                !!this.form.get('mobile')?.valid &&
                !!this.form.get('email')?.valid &&
                !!this.form.get('office_address')?.valid &&
                !!this.form.get('city')?.valid &&
                !!this.form.get('district')?.valid &&
                !!this.form.get('state')?.valid &&
                !!this.form.get('pin_code')?.valid &&
                this.otpVerified
            );
            case 6: return (
                !!this.form.get('years_of_experience')?.valid &&
                !!this.form.get('assignments_completed_range')?.valid &&
                !!this.form.get('avg_ticket_size')?.valid &&
                !!this.form.get('coverage_type')?.valid
            );
            case 7: return !!this.form.get('primary_state')?.valid;
            case 8: return (
                !!this.form.get('assignment_size')?.valid &&
                !!this.form.get('turnaround_time')?.valid &&
                this.selectedPaymentModes.length > 0
            );
            default: return true;
        }
    }

    onSubmit() {
        if (this.isSubmitting) return;
        this.isSubmitting = true;

        const fd = new FormData();

        // Personal
        fd.append('full_name', this.form.get('full_name')?.value);
        fd.append('father_or_signatory_name', this.form.get('father_or_signatory_name')?.value || '');
        fd.append('date_of_birth', this.form.get('date_of_birth')?.value || '');
        fd.append('gender', this.form.get('gender')?.value || '');
        fd.append('pan_number', this.form.get('pan_number')?.value);
        if (this.profilePhotoFile) fd.append('profile_photo', this.profilePhotoFile);

        // Contact
        fd.append('mobile', this.form.get('mobile')?.value);
        fd.append('email', this.form.get('email')?.value);
        fd.append('office_address', this.form.get('office_address')?.value || '');
        fd.append('area', this.form.get('area')?.value || '');
        fd.append('city', this.form.get('city')?.value || '');
        fd.append('district', this.form.get('district')?.value || '');
        fd.append('state', this.form.get('state')?.value || '');
        fd.append('pin_code', this.form.get('pin_code')?.value || '');
        fd.append('map_latitude', this.form.get('map_latitude')?.value || '');
        fd.append('map_longitude', this.form.get('map_longitude')?.value || '');

        // IBBI
        const ibbiMemberships = this.ibbiCategories.flatMap(cat =>
            this.ibbiAssetClasses.map(ac => ({ category: cat, asset_class: ac }))
        );
        fd.append('ibbi_memberships', JSON.stringify(ibbiMemberships));

        // RVO
        const rvoData = this.rvoArray.value;
        fd.append('rvo_memberships', JSON.stringify(rvoData));
        Object.values(this.rvoFiles).forEach(file => fd.append('membership_certificate', file));

        // Empanelments
        const empanelments: { institution_type: string, institution_name: string }[] = [];
        this.selectedPsuBanks.forEach(n => empanelments.push({ institution_type: 'PSU Bank', institution_name: n }));
        this.selectedPrivateBanks.forEach(n => empanelments.push({ institution_type: 'Private Bank', institution_name: n }));
        this.selectedNbfcs.forEach(n => empanelments.push({ institution_type: 'NBFC', institution_name: n }));
        this.selectedArcs.forEach(n => empanelments.push({ institution_type: 'ARC', institution_name: n }));
        this.selectedPsuInsurance.forEach(n => empanelments.push({ institution_type: 'PSU Insurance', institution_name: n }));
        this.selectedPrivateInsurance.forEach(n => empanelments.push({ institution_type: 'Private Insurance', institution_name: n }));
        const govtOthers = this.form.get('govt_others')?.value;
        if (govtOthers) empanelments.push({ institution_type: 'Govt/Court/Other', institution_name: govtOthers });
        fd.append('bank_empanelments', JSON.stringify(empanelments));

        // Speciality
        const specialities: { asset_class: string, speciality: string }[] = [];
        this.selectedLandBuilding.forEach(s => specialities.push({ asset_class: 'Land & Building', speciality: s }));
        this.selectedPlantMachinery.forEach(s => specialities.push({ asset_class: 'Plant & Machinery', speciality: s }));
        this.selectedSecurities.forEach(s => specialities.push({ asset_class: 'Securities', speciality: s }));
        fd.append('speciality_areas', JSON.stringify(specialities));

        // Experience
        fd.append('years_of_experience', this.form.get('years_of_experience')?.value || '');
        fd.append('assignments_completed_range', this.form.get('assignments_completed_range')?.value || '');
        fd.append('avg_ticket_size', this.form.get('avg_ticket_size')?.value || '');
        fd.append('coverage_type', this.form.get('coverage_type')?.value || '');

        // Geography
        fd.append('primary_state', this.form.get('primary_state')?.value || '');
        fd.append('secondary_states', JSON.stringify(this.selectedSecondaryStates));
        fd.append('district_coverage', JSON.stringify(this.selectedDistricts.map(d => ({ district_name: d, state_name: this.form.get('primary_state')?.value }))));
        fd.append('willing_outstation', String(this.form.get('willing_outstation')?.value));
        fd.append('willing_emergency', String(this.form.get('willing_emergency')?.value));
        fd.append('willing_pan_india_travel', String(this.form.get('willing_pan_india_travel')?.value));

        // Commercial
        fd.append('preferred_fee_band', this.form.get('preferred_fee_band')?.value || '');
        fd.append('assignment_size', this.form.get('assignment_size')?.value || '');
        fd.append('turnaround_time', this.form.get('turnaround_time')?.value || '');
        fd.append('payment_modes', this.selectedPaymentModes.join(', '));

        this.valuerService.registerValuer(fd).subscribe({
            next: (res) => {
                this.isSubmitting = false;
                this.router.navigate(['/join-success'], {
                    state: {
                        referenceNumber: res.data.reference_number,
                        valuerName: this.form.get('full_name')?.value,
                        email: this.form.get('email')?.value
                    }
                });
            },
            error: (err) => {
                this.isSubmitting = false;
                alert(err?.error?.message || 'Registration failed. Please try again.');
            }
        });
    }

    getStateNames(): string[] {
        return this.masterData?.states?.map((s: any) => s.state_name) || [];
    }

    getPlantMachineryFlat(): string[] {
        if (!this.masterData?.plant_machinery_specialities) return [];
        return Object.values(this.masterData.plant_machinery_specialities).flat() as string[];
    }
}
