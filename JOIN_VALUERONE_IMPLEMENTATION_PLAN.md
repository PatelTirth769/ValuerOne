# Join ValuerOne — Full Implementation Plan
> Generated: February 18, 2026
> Based on: Join ValuerOne.csv analysis + existing project codebase analysis

---

## 1. PROJECT OVERVIEW

### What Currently Exists

| Layer | Current Feature |
|---|---|
| Auth | Register / Login / Forgot Password / Email Verify / Refresh Token |
| Valuation Registration | Simple form: property type, city, state, location, certificate upload, PAN, Aadhaar, phone, email |
| Customer Registration | Company name, email, phone, CIN, GST, organization, valuation size, employees, purpose |
| MySQL Tables | `users`, `valuation_registrations`, `customer_registrations`, `email_verification_tokens`, `password_reset_tokens`, `refresh_tokens` |

### What the CSV File Represents

The CSV is the **"Join ValuerOne"** form — a completely new, detailed **Valuer Onboarding Registration** module that lets valuers (individual professionals / firms) apply to join the ValuerOne platform directory.

It has **8 major sections** with complex multi-select data.

---

## 2. MYSQL DATABASE CHANGES

### 2.1 New Core Tables

---

#### TABLE 1: `valuer_registrations` (Main Profile Table)

```sql
CREATE TABLE IF NOT EXISTS valuer_registrations (
    id INT AUTO_INCREMENT PRIMARY KEY,

    -- Reference Number (auto-generated, e.g., NPB0001)
    reference_number VARCHAR(20) UNIQUE,

    -- Personal Details
    full_name          VARCHAR(255) NOT NULL,          -- Full Name as per PAN
    father_or_signatory_name VARCHAR(255),
    date_of_birth      DATE,
    gender             ENUM('Male', 'Female', 'Other'),
    profile_photo      VARCHAR(500),                   -- File upload path
    pan_number         VARCHAR(20) UNIQUE NOT NULL,

    -- Contact Details
    mobile             VARCHAR(15) UNIQUE NOT NULL,    -- Primary verification key
    email              VARCHAR(255) UNIQUE NOT NULL,   -- Secondary verification key
    office_address     TEXT,
    area               VARCHAR(100),
    city               VARCHAR(100),
    district           VARCHAR(100),
    state              VARCHAR(100),
    pin_code           VARCHAR(10),
    map_latitude       DECIMAL(10,8),
    map_longitude      DECIMAL(11,8),

    -- Experience Profile
    years_of_experience         INT,
    assignments_completed_range VARCHAR(50),           -- e.g. "50-100", "100-200"
    avg_ticket_size             VARCHAR(100),
    coverage_type               ENUM('Pan-India', 'Regional', 'Local'),

    -- Geographical Coverage
    primary_state              VARCHAR(100),
    willing_outstation         BOOLEAN DEFAULT FALSE,
    willing_emergency          BOOLEAN DEFAULT FALSE,
    willing_pan_india_travel   BOOLEAN DEFAULT FALSE,

    -- Commercial & Working Terms
    preferred_fee_band   VARCHAR(100),
    assignment_size      ENUM('Small', 'Medium', 'Large'),
    turnaround_time      ENUM('24-48 hrs', '3-5 days', 'Custom'),
    payment_modes        VARCHAR(255),                 -- Comma-separated or JSON

    -- Account Status
    status       ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    is_verified  BOOLEAN DEFAULT FALSE,

    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_pan (pan_number),
    INDEX idx_mobile (mobile),
    INDEX idx_email (email),
    INDEX idx_reference (reference_number),
    INDEX idx_state (state),
    INDEX idx_status (status)
);
```

---

#### TABLE 2: `valuer_ibbi_memberships` (IBBI Multi-Select)

```sql
CREATE TABLE IF NOT EXISTS valuer_ibbi_memberships (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    valuer_id  INT NOT NULL,
    category   ENUM('Individual', 'Entity') NOT NULL,
    asset_class ENUM('Land & Building', 'Plant & Machinery', 'Securities / Financial Assets') NOT NULL,

    FOREIGN KEY (valuer_id) REFERENCES valuer_registrations(id) ON DELETE CASCADE,
    INDEX idx_valuer (valuer_id)
);
```

---

#### TABLE 3: `valuer_rvo_memberships` (RVO Multi-Select with Certificate)

```sql
CREATE TABLE IF NOT EXISTS valuer_rvo_memberships (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    valuer_id         INT NOT NULL,
    rvo_name          VARCHAR(255) NOT NULL,
    membership_number VARCHAR(100),
    validity_date     DATE,
    certificate_path  VARCHAR(500),                   -- Uploaded membership certificate

    FOREIGN KEY (valuer_id) REFERENCES valuer_registrations(id) ON DELETE CASCADE,
    INDEX idx_valuer (valuer_id)
);
```

---

#### TABLE 4: `valuer_bank_empanelments` (Multi-Select Banks / NBFCs / Insurance)

```sql
CREATE TABLE IF NOT EXISTS valuer_bank_empanelments (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    valuer_id        INT NOT NULL,
    institution_type ENUM(
        'PSU Bank',
        'Private Bank',
        'NBFC',
        'ARC',
        'PSU Insurance',
        'Private Insurance',
        'Govt/Court/Other'
    ) NOT NULL,
    institution_name VARCHAR(255) NOT NULL,

    FOREIGN KEY (valuer_id) REFERENCES valuer_registrations(id) ON DELETE CASCADE,
    INDEX idx_valuer (valuer_id),
    INDEX idx_institution (institution_name)
);
```

---

#### TABLE 5: `valuer_speciality_areas` (Multi-Select Speciality)

```sql
CREATE TABLE IF NOT EXISTS valuer_speciality_areas (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    valuer_id   INT NOT NULL,
    asset_class VARCHAR(50) NOT NULL,                 -- 'Land & Building' | 'Plant & Machinery' | 'Securities'
    speciality  VARCHAR(255) NOT NULL,

    FOREIGN KEY (valuer_id) REFERENCES valuer_registrations(id) ON DELETE CASCADE,
    INDEX idx_valuer (valuer_id),
    INDEX idx_class (asset_class)
);
```

---

#### TABLE 6: `valuer_secondary_states` (Multi-Select Secondary States)

```sql
CREATE TABLE IF NOT EXISTS valuer_secondary_states (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    valuer_id  INT NOT NULL,
    state_name VARCHAR(100) NOT NULL,

    FOREIGN KEY (valuer_id) REFERENCES valuer_registrations(id) ON DELETE CASCADE,
    INDEX idx_valuer (valuer_id)
);
```

---

#### TABLE 7: `valuer_district_coverage` (Multi-Select Districts)

```sql
CREATE TABLE IF NOT EXISTS valuer_district_coverage (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    valuer_id    INT NOT NULL,
    district_name VARCHAR(100) NOT NULL,
    state_name    VARCHAR(100) NOT NULL,

    FOREIGN KEY (valuer_id) REFERENCES valuer_registrations(id) ON DELETE CASCADE,
    INDEX idx_valuer (valuer_id)
);
```

---

#### TABLE 8: `reference_number_sequences` (Auto-Reference Number Counter)

```sql
CREATE TABLE IF NOT EXISTS reference_number_sequences (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    zone          CHAR(1) NOT NULL,                   -- N, S, E, W
    state_code    CHAR(2) NOT NULL,                   -- PB, AP, MH, etc.
    last_sequence INT DEFAULT 0,

    UNIQUE KEY uq_zone_state (zone, state_code)
);
```

Reference Number Format: `[Zone][StateCode][Sequence padded to 4 digits]`
Example: `NPB0001` = North + Punjab + 0001

---

#### TABLE 9: `mobile_otp_tokens` (Phone OTP Verification)

```sql
CREATE TABLE IF NOT EXISTS mobile_otp_tokens (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    mobile     VARCHAR(15) NOT NULL,
    otp        VARCHAR(10) NOT NULL,
    expires_at DATETIME NOT NULL,
    is_used    BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_mobile (mobile)
);
```

---

### 2.2 Master Lookup / Seed Tables

---

#### TABLE 10: `master_rvo_list`

```sql
CREATE TABLE IF NOT EXISTS master_rvo_list (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    rvo_name VARCHAR(255) NOT NULL UNIQUE
);

-- Seed Data (14 RVOs from CSV):
INSERT INTO master_rvo_list (rvo_name) VALUES
('RVO Estate Managers and Appraisers Foundation'),
('IOV Registered Valuers Foundation'),
('IIV India registered Valuers Foundation'),
('ICMAI Registered Valuers Organisation'),
('ICAI Registered Valuers Organisation'),
('PVAI Valuation Professional Organisation'),
('CVSRTA Registered Valuers Association'),
('CEV Integral Appraisers Foundation'),
('Divya Jyoti Valuers Foundation'),
('Nandadeep Valuers Foundation'),
('International Business Valuers Association'),
('All India Valuers Association'),
('Assessors and Registered Valuers foundation');
```

---

#### TABLE 11: `master_psu_banks`

```sql
CREATE TABLE IF NOT EXISTS master_psu_banks (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    bank_name VARCHAR(255) NOT NULL UNIQUE
);

-- Seed Data (11 PSU Banks from CSV):
INSERT INTO master_psu_banks (bank_name) VALUES
('Bank of Baroda'),
('Bank Of India'),
('Canara Bank'),
('Central Bank of India'),
('Indian Bank'),
('Indian Overseas Bank'),
('Punjab & Sind Bank'),
('Punjab National Bank'),
('State Bank of India'),
('UCO Bank'),
('Union Bank of India');
```

---

#### TABLE 12: `master_private_banks`

```sql
CREATE TABLE IF NOT EXISTS master_private_banks (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    bank_name VARCHAR(255) NOT NULL UNIQUE
);

-- Seed Data (20 Private Banks from CSV):
INSERT INTO master_private_banks (bank_name) VALUES
('AXIS Bank Ltd.'),
('Bandhan Bank Limited'),
('CSB Bank Ltd.'),
('DCB Bank Ltd.'),
('Dhanlaxmi Bank Ltd.'),
('HDFC Bank Ltd.'),
('ICICI Bank Limited'),
('IDBI Bank Limited'),
('IDFC First Bank Ltd'),
('IndusInd Bank Limited'),
('Karnataka Bank Ltd.'),
('Kotak Mahindra Bank Limited'),
('RBL Bank Ltd'),
('Tamilnad Mercantile Bank Ltd.'),
('The Federal Bank Ltd.'),
('The Jammu & Kashmir Bank Ltd.'),
('The Karur Vysya Bank Ltd.'),
('The Nainital Bank Ltd.'),
('The South Indian Bank Ltd.'),
('Yes Bank Limited');
```

---

#### TABLE 13: `master_nbfcs`

```sql
CREATE TABLE IF NOT EXISTS master_nbfcs (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    nbfc_name VARCHAR(255) NOT NULL UNIQUE
);

-- Seed Data (14 NBFCs from CSV):
INSERT INTO master_nbfcs (nbfc_name) VALUES
('ECL Finance Limited'),
('IFCI Limited'),
('India Mortgage Guarantee Corporation Pvt. Ltd. (IMGC)'),
('India Renewable Energy Development Agency Ltd., IREDA'),
('L&T Finance Limited'),
('NATIONAL MINORITIES DEVELOPMENT & FINANCE CORPORATION'),
('NeoGrowth Credit Private Limited'),
('Poonawalla Fincorp Limited'),
('Power Finance Corporation Limited'),
('REPCO Bank Ltd.'),
('Repco Home Finance Limited'),
('SK Finance Limited'),
('Tata Capital Financial Services Limited');
```

---

#### TABLE 14: `master_psu_insurance`

```sql
CREATE TABLE IF NOT EXISTS master_psu_insurance (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    company_name   VARCHAR(255) NOT NULL UNIQUE
);

-- Seed Data (3 PSU Insurance from CSV):
INSERT INTO master_psu_insurance (company_name) VALUES
('The Oriental Insurance Company Limited'),
('The New India Assurance Company Limited'),
('United India Insurance Company Limited');
```

---

#### TABLE 15: `master_private_insurance`

```sql
CREATE TABLE IF NOT EXISTS master_private_insurance (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    company_name   VARCHAR(255) NOT NULL UNIQUE
);

-- Seed Data (10 Private Insurance from CSV):
INSERT INTO master_private_insurance (company_name) VALUES
('Bajaj Allianz General'),
('Cholamandalam MS General'),
('HDFC Ergo General'),
('ICICI Lombard General'),
('IFFCO-Tokio General'),
('Reliance General'),
('Royal Sundaram General'),
('SBI General'),
('Tata AIG General'),
('Universal Sompo General');
```

---

#### TABLE 16: `master_states_zones`

```sql
CREATE TABLE IF NOT EXISTS master_states_zones (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    state_name VARCHAR(100) NOT NULL UNIQUE,
    state_code CHAR(2) NOT NULL UNIQUE,
    zone       CHAR(1) NOT NULL              -- N, S, E, W
);

-- Seed Data (Partial, full list to expand):
INSERT INTO master_states_zones (state_name, state_code, zone) VALUES
('Punjab',               'PB', 'N'),
('Haryana',              'HR', 'N'),
('Himachal Pradesh',     'HP', 'N'),
('Uttar Pradesh',        'UP', 'N'),
('Uttarakhand',          'UK', 'N'),
('Delhi',                'DL', 'N'),
('Jammu & Kashmir',      'JK', 'N'),
('Chandigarh',           'CH', 'N'),
('Rajasthan',            'RJ', 'N'),
('Andhra Pradesh',       'AP', 'S'),
('Telangana',            'TS', 'S'),
('Tamil Nadu',           'TN', 'S'),
('Karnataka',            'KA', 'S'),
('Kerala',               'KL', 'S'),
('Puducherry',           'PY', 'S'),
('West Bengal',          'WB', 'E'),
('Assam',                'AS', 'E'),
('Odisha',               'OD', 'E'),
('Bihar',                'BR', 'E'),
('Jharkhand',            'JH', 'E'),
('Manipur',              'MN', 'E'),
('Meghalaya',            'ML', 'E'),
('Nagaland',             'NL', 'E'),
('Tripura',              'TR', 'E'),
('Sikkim',               'SK', 'E'),
('Maharashtra',          'MH', 'W'),
('Gujarat',              'GJ', 'W'),
('Goa',                  'GA', 'W'),
('Madhya Pradesh',       'MP', 'W'),
('Chhattisgarh',         'CG', 'W');
```

---

### 2.3 Alter Existing Tables

```sql
-- Add mobile field to existing users table
ALTER TABLE users
    ADD COLUMN mobile           VARCHAR(15) DEFAULT NULL AFTER username,
    ADD COLUMN mobile_verified  BOOLEAN DEFAULT FALSE AFTER mobile,
    ADD INDEX idx_mobile (mobile);
```

---

## 3. SERVER-SIDE CHANGES (Node.js / Express)

### 3.1 New Files to Create

| File | Purpose |
|---|---|
| `server/controllers/valuerController.js` | Handles all valuer registration & profile logic |
| `server/routes/valuerRoutes.js` | All `/api/valuer/*` route definitions |
| `server/setup_valuer_db.js` | New DB setup + seed script for all 7+ new tables |

---

### 3.2 Changes to Existing Files

#### `server/server.js`
- Add: `const valuerRoutes = require('./routes/valuerRoutes');`
- Add: `app.use('/api/valuer', valuerRoutes);`
- Update multer to handle **two simultaneous file uploads**: `profile_photo` + `membership_certificate`

#### `server/routes/authRoutes.js`
- Add: `router.post('/send-otp', authController.sendMobileOtp);`
- Add: `router.post('/verify-otp', authController.verifyMobileOtp);`

#### `server/controllers/authController.js`
- Add function: `sendMobileOtp` — generates 6-digit OTP, saves to `mobile_otp_tokens`, sends via SMS (or logs in dev mode)
- Add function: `verifyMobileOtp` — validates OTP and marks mobile as verified

---

### 3.3 New API Endpoints

| Method | Endpoint | Auth Required | Purpose |
|---|---|---|---|
| `POST` | `/api/valuer/register` | Yes | Submit full Join ValuerOne form (multipart/form-data) |
| `GET` | `/api/valuer/master-data` | No | Returns all dropdown lists for the form |
| `GET` | `/api/valuer/search` | No | Search/filter valuers by state, specialty, bank |
| `GET` | `/api/valuer/filter-options` | No | Distinct values for search filters |
| `GET` | `/api/valuer/:id` | Yes | Get valuer profile by ID |
| `GET` | `/api/valuer/reference/:ref_no` | No | Lookup valuer by reference number |
| `PUT` | `/api/valuer/:id` | Yes | Update valuer profile |
| `POST` | `/api/auth/send-otp` | No | Send mobile OTP |
| `POST` | `/api/auth/verify-otp` | No | Verify mobile OTP |

---

### 3.4 Reference Number Generation Logic (Server-Side)

```javascript
// In valuerController.js
async function generateReferenceNumber(state) {
    // 1. Lookup zone + state_code from master_states_zones
    const [rows] = await db.query(
        'SELECT zone, state_code FROM master_states_zones WHERE state_name = ?', [state]
    );
    const { zone, state_code } = rows[0];

    // 2. Increment sequence for this zone+state
    await db.query(`
        INSERT INTO reference_number_sequences (zone, state_code, last_sequence)
        VALUES (?, ?, 1)
        ON DUPLICATE KEY UPDATE last_sequence = last_sequence + 1
    `, [zone, state_code]);

    const [seqRows] = await db.query(
        'SELECT last_sequence FROM reference_number_sequences WHERE zone = ? AND state_code = ?',
        [zone, state_code]
    );
    const seq = String(seqRows[0].last_sequence).padStart(4, '0');

    // 3. Format: NPB0001
    return `${zone}${state_code}${seq}`;
}
```

---

### 3.5 File Upload Strategy (Multer)

Two fields need uploads:
- `profile_photo` — JPEG/PNG, max 2MB
- `membership_certificate` — PDF/image, max 5MB

```javascript
// In valuerRoutes.js
const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });
const uploadFields = upload.fields([
    { name: 'profile_photo', maxCount: 1 },
    { name: 'membership_certificate', maxCount: 5 }   // multiple RVO certs possible
]);
router.post('/register', authenticateToken, uploadFields, valuerController.registerValuer);
```

---

## 4. ANGULAR CLIENT CHANGES

### 4.1 New Components to Create

| Component Path | Purpose |
|---|---|
| `src/app/pages/join-valuerone/join-valuerone.component.ts` | 8-step wizard registration form |
| `src/app/pages/join-valuerone/join-valuerone.component.html` | Form template |
| `src/app/pages/join-valuerone/join-valuerone.component.css` | Form styles |
| `src/app/pages/valuer-profile/valuer-profile.component.ts` | Display valuer profile + reference number |
| `src/app/pages/valuer-search/valuer-search.component.ts` | Search/filter valuers directory |
| `src/app/shared/multi-select/multi-select.component.ts` | Reusable multi-select checkbox component |
| `src/app/services/valuer.service.ts` | HTTP service for all valuer API calls |

---

### 4.2 Changes to `app.routes.ts`

Add these new routes:

```typescript
{
    path: 'join',
    canActivate: [authGuard],
    loadComponent: () =>
        import('./pages/join-valuerone/join-valuerone.component')
            .then(m => m.JoinValuerOneComponent)
},
{
    path: 'valuer/:id',
    loadComponent: () =>
        import('./pages/valuer-profile/valuer-profile.component')
            .then(m => m.ValuerProfileComponent)
},
{
    path: 'find-valuer',
    loadComponent: () =>
        import('./pages/valuer-search/valuer-search.component')
            .then(m => m.ValuerSearchComponent)
}
```

---

### 4.3 New `valuer.service.ts`

```typescript
@Injectable({ providedIn: 'root' })
export class ValuerService {
    private apiUrl = 'http://localhost:5000/api/valuer';

    getMasterData()                          // GET /api/valuer/master-data
    registerValuer(formData: FormData)       // POST /api/valuer/register
    getValuerProfile(id: number)             // GET /api/valuer/:id
    searchValuers(filters: any)              // GET /api/valuer/search
    getFilterOptions()                       // GET /api/valuer/filter-options
    getByReferenceNumber(ref: string)        // GET /api/valuer/reference/:ref_no
    updateProfile(id: number, data: any)     // PUT /api/valuer/:id
}
```

---

### 4.4 The 8-Step "Join ValuerOne" Wizard Form

The form is a **multi-step wizard** with a progress indicator at the top.

---

#### STEP 1 — Personal Details

| Field | Type | Validation | Notes |
|---|---|---|---|
| Full Name (as per PAN) | Text | Required | |
| Father / Authorized Signatory Name | Text | Required | |
| Date of Birth / Incorporation Date | Date Picker | Required | |
| Gender | Radio: Male/Female/Other | Required | |
| Profile Photo | File Upload | Required, JPG/PNG, max 2MB | Passport size |
| PAN Number | Text | Required, PAN regex: `^[A-Z]{5}[0-9]{4}[A-Z]{1}$` | |

---

#### STEP 2 — Contact Details

| Field | Type | Validation | Notes |
|---|---|---|---|
| Mobile Number | Text + OTP Button | Required, 10 digits, must verify via OTP | Unique identifier |
| Email ID | Email | Required, valid email | Unique identifier |
| Office Address | Textarea | Required | |
| Area | Text | Optional | |
| City | Text | Required | |
| District | Text | Required | |
| State | Dropdown | Required | From `master_states_zones` |
| PIN Code | Text | Required, 6 digits | |
| Google Map Location | Lat/Long input or Map Picker | Optional | Latitude + Longitude fields |

---

#### STEP 3 — Professional Memberships (IBBI & RVO)

**IBBI Section:**

| Field | Type | Notes |
|---|---|---|
| IBBI Category | Multi-select checkbox | Individual / Entity |
| IBBI Asset Class | Multi-select checkbox | Land & Building / Plant & Machinery / Securities |

**RVO Section (can add multiple RVOs):**

| Field | Type | Notes |
|---|---|---|
| RVO Name | Multi-select checkbox | 13 options from `master_rvo_list` |
| Others (free text) | Text | For custom RVO |
| Membership Number | Text per RVO | |
| Validity Date | Date per RVO | |
| Upload Membership Certificate | File per RVO | PDF/image, max 5MB |

---

#### STEP 4 — Bank & Govt Empanelment

Each sub-section is a **multi-select checkbox group**:

| Group | Options | Source |
|---|---|---|
| PSU Banks | 11 banks | `master_psu_banks` |
| Private Banks | 20 banks | `master_private_banks` |
| NBFCs | 13 NBFCs | `master_nbfcs` |
| ARCs | Free text / dynamic | |
| PSU Insurance Companies | 3 companies | `master_psu_insurance` |
| Private Insurance Companies | 10 companies | `master_private_insurance` |
| Govt. Departments / Courts / Others | Free text | |

---

#### STEP 5 — Speciality Area

**Land & Building** (choose up to 2):
- Residential Property
- Commercial Property
- Industrial Property
- Agricultural Land
- Infrastructure Assets
- Others

**Plant & Machinery** (choose up to 3, from sub-categories):

| Sub-Category | Options |
|---|---|
| Heavy Duty | Cement Plants, Steel Plants, Chemical & Petrochemical Plants, Power Generation & Transmission, Automotive Manufacturing, Heavy Fabrication |
| Generic Production | Machine Tools, Plastics Machinery, Printing & Packaging, Textile Machinery, Food & Beverage Processing |
| Infrastructure | Mining & Quarrying, Construction, Agricultural, Telecommunications, Commercial Vehicles, Oil & Gas |
| Specialized Technology | Pharmaceutical & Biotech, Semiconductor Fab Equipment, Aerospace, Marine |

**Securities / Financial Assets** (select applicable):
- Securities / Financial Assets
- Intangible Assets
- Brand Valuation

---

#### STEP 6 — Experience Profile

| Field | Type | Validation |
|---|---|---|
| Years of Experience | Number | Required, min 0 |
| No. of Assignments Completed | Dropdown Range | Required |
| Average Ticket Size Handled | Text / Dropdown | Required |
| Coverage Type | Radio | Pan-India / Regional / Local |

**Assignment Completed Range Options:**
- Less than 10
- 10–50
- 50–100
- 100–200
- 200–500
- 500+

**Average Ticket Size Options:**
- Below ₹10 Lakhs
- ₹10–50 Lakhs
- ₹50 Lakhs–1 Crore
- ₹1–5 Crore
- Above ₹5 Crore

---

#### STEP 7 — Geographical Coverage

| Field | Type | Notes |
|---|---|---|
| Primary State | Dropdown | Required, from `master_states_zones` |
| Secondary State(s) | Multi-select dropdown | Optional, multiple states |
| District Coverage | Multi-select | Filtered by selected states |
| Willing for Outstation Assignments | Checkbox | |
| Willing for Emergency / Short-Notice | Checkbox | |
| Willing for Pan-India (with travel) | Checkbox | |

---

#### STEP 8 — Commercial & Working Terms

| Field | Type | Options |
|---|---|---|
| Preferred Fee Band | Text or Dropdown | Free text or predefined bands |
| Assignment Size | Radio | Small / Medium / Large |
| Turnaround Time | Radio | 24–48 hrs / 3–5 days / Custom |
| Payment Mode Accepted | Checkboxes | Bank Transfer / UPI / Cheque |

---

### 4.5 Reactive Form Structure (Angular)

```typescript
joinForm = this.fb.group({
    // Step 1
    personal: this.fb.group({
        full_name:               ['', Validators.required],
        father_or_signatory_name:['', Validators.required],
        date_of_birth:           ['', Validators.required],
        gender:                  ['', Validators.required],
        profile_photo:           ['', Validators.required],
        pan_number:              ['', [Validators.required, Validators.pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)]],
    }),
    // Step 2
    contact: this.fb.group({
        mobile:         ['', [Validators.required, Validators.pattern(/^[6-9][0-9]{9}$/)]],
        email:          ['', [Validators.required, Validators.email]],
        office_address: ['', Validators.required],
        area:           [''],
        city:           ['', Validators.required],
        district:       ['', Validators.required],
        state:          ['', Validators.required],
        pin_code:       ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]],
        map_latitude:   [''],
        map_longitude:  [''],
    }),
    // Step 3
    memberships: this.fb.group({
        ibbi_categories:  [[]],
        ibbi_asset_classes:[[]],
        rvo_memberships:  this.fb.array([]),   // Dynamic FormArray
    }),
    // Step 4
    empanelments: this.fb.group({
        psu_banks:        [[]],
        private_banks:    [[]],
        nbfcs:            [[]],
        arcs:             [[]],
        psu_insurance:    [[]],
        private_insurance:[[]],
        govt_others:      [''],
    }),
    // Step 5
    speciality: this.fb.group({
        land_building:    [[], [maxSelectValidator(2)]],
        plant_machinery:  [[], [maxSelectValidator(3)]],
        securities:       [[]],
    }),
    // Step 6
    experience: this.fb.group({
        years_of_experience:          ['', Validators.required],
        assignments_completed_range:  ['', Validators.required],
        avg_ticket_size:              ['', Validators.required],
        coverage_type:                ['', Validators.required],
    }),
    // Step 7
    geography: this.fb.group({
        primary_state:             ['', Validators.required],
        secondary_states:          [[]],
        district_coverage:         [[]],
        willing_outstation:        [false],
        willing_emergency:         [false],
        willing_pan_india_travel:  [false],
    }),
    // Step 8
    commercial: this.fb.group({
        preferred_fee_band: [''],
        assignment_size:    ['', Validators.required],
        turnaround_time:    ['', Validators.required],
        payment_modes:      [[], Validators.required],
    }),
});
```

---

### 4.6 Home Page Changes (`home.component.html`)

- Add a prominent **"Join ValuerOne"** button in the hero section alongside existing buttons
- Add **"Find a Valuer"** link/button in both hero and navigation

```html
<!-- Add to hero CTA buttons -->
<button class="btn accent" (click)="navigateToRegistration('/join')">
    Join ValuerOne (Valuers)
</button>
<button class="btn outline" (click)="navigateToRegistration('/find-valuer')">
    Find a Valuer
</button>
```

---

### 4.7 Header Navigation Changes (`header.component.html`)

Add new nav links:
- `Find a Valuer` → `/find-valuer`
- `Join as Valuer` → `/join`

---

## 5. OTP / VERIFICATION FLOW

### Mobile OTP Flow

```
User enters mobile number
       ↓
POST /api/auth/send-otp  →  Generate 6-digit OTP
                         →  Save to mobile_otp_tokens (expires in 10 mins)
                         →  Send via SMS gateway (or log in DEV_MODE)
       ↓
User enters OTP
       ↓
POST /api/auth/verify-otp  →  Validate OTP + expiry
                           →  Mark mobile as verified in session
                           →  Allow Step 2 to proceed
```

### Note on SMS Gateway
In DEV_MODE, OTP is logged to console.
For production, integrate: Twilio / MSG91 / Fast2SMS

---

## 6. IMPLEMENTATION PRIORITY ORDER

| Priority | Task | Files Affected |
|---|---|---|
| **1** | Create MySQL tables + seed data | `server/setup_valuer_db.js` (new) |
| **2** | Build `valuerController.js` with reference number logic | `server/controllers/valuerController.js` (new) |
| **3** | Build `valuerRoutes.js` with multer multi-upload | `server/routes/valuerRoutes.js` (new) |
| **4** | Register valuer routes in `server.js` | `server/server.js` |
| **5** | Add OTP endpoints to `authRoutes.js` + `authController.js` | `server/routes/authRoutes.js`, `server/controllers/authController.js` |
| **6** | Build reusable `multi-select.component` in Angular | `client/src/app/shared/multi-select/` |
| **7** | Build `valuer.service.ts` in Angular | `client/src/app/services/valuer.service.ts` |
| **8** | Build 8-step `join-valuerone` wizard component | `client/src/app/pages/join-valuerone/` |
| **9** | Add new routes to `app.routes.ts` | `client/src/app/app.routes.ts` |
| **10** | Update home page + header with new CTAs | `home.component.html`, `header.component.html` |
| **11** | Build `valuer-search` directory page | `client/src/app/pages/valuer-search/` |
| **12** | Build `valuer-profile` page (show reference number) | `client/src/app/pages/valuer-profile/` |

---

## 7. FILE TREE OF ALL NEW/CHANGED FILES

```
valuerone/
├── server/
│   ├── server.js                               [MODIFY] — add valuer routes
│   ├── setup_valuer_db.js                      [NEW]    — create all 9 new tables + seed
│   ├── controllers/
│   │   ├── authController.js                   [MODIFY] — add sendMobileOtp, verifyMobileOtp
│   │   └── valuerController.js                 [NEW]    — registerValuer, search, getProfile, etc.
│   └── routes/
│       ├── authRoutes.js                       [MODIFY] — add OTP routes
│       └── valuerRoutes.js                     [NEW]    — all /api/valuer/* routes
│
└── client/src/app/
    ├── app.routes.ts                           [MODIFY] — add /join, /find-valuer, /valuer/:id
    ├── services/
    │   └── valuer.service.ts                   [NEW]    — HTTP calls for valuer APIs
    ├── shared/
    │   └── multi-select/
    │       ├── multi-select.component.ts       [NEW]    — reusable multi-select checkbox
    │       ├── multi-select.component.html     [NEW]
    │       └── multi-select.component.css      [NEW]
    └── pages/
        ├── join-valuerone/
        │   ├── join-valuerone.component.ts     [NEW]    — 8-step wizard form
        │   ├── join-valuerone.component.html   [NEW]
        │   └── join-valuerone.component.css    [NEW]
        ├── valuer-profile/
        │   ├── valuer-profile.component.ts     [NEW]    — profile view with reference no.
        │   ├── valuer-profile.component.html   [NEW]
        │   └── valuer-profile.component.css    [NEW]
        ├── valuer-search/
        │   ├── valuer-search.component.ts      [NEW]    — search/filter valuers
        │   ├── valuer-search.component.html    [NEW]
        │   └── valuer-search.component.css     [NEW]
        └── home/
            └── home.component.html             [MODIFY] — add Join ValuerOne + Find a Valuer CTAs
```

---

## 8. SUMMARY OF COUNTS

| Category | Count |
|---|---|
| New MySQL Tables | 9 |
| Altered MySQL Tables | 1 (users) |
| Master/Seed Tables | 6 |
| New Server Files | 2 |
| Modified Server Files | 3 |
| New Angular Components | 6 |
| New Angular Services | 1 |
| Modified Angular Files | 3 |
| New API Endpoints | 9 |

---

*End of Plan — Ready for implementation.*
