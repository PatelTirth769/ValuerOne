import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () =>
            import('./pages/home/home.component')
                .then(m => m.HomeComponent)
    },
    {
        path: 'about',
        loadComponent: () =>
            import('./pages/about/about.component')
                .then(m => m.AboutComponent)
    },
    {
        path: 'contact',
        loadComponent: () =>
            import('./pages/contact/contact.component')
                .then(m => m.ContactComponent)
    },
    {
        path: 'customer-registration',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./pages/customer-registration/customer-registration.component')
                .then(m => m.CustomerRegistrationComponent)
    },
    {
        path: 'valuation-registration',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./pages/valuation-registration/valuation-registration.component')
                .then(m => m.ValuationRegistrationComponent)
    },
    {
        path: 'services',
        loadComponent: () =>
            import('./pages/services/services/services.component')
                .then(m => m.ServicesComponent),
        children: [
            {
                path: 'land-building',
                loadComponent: () =>
                    import('./pages/services/land-valuation/land-valuation.component')
                        .then(m => m.LandValuationComponent)
            },
            {
                path: 'bank',
                loadComponent: () =>
                    import('./pages/services/bank-valuation/bank-valuation.component')
                        .then(m => m.BankValuationComponent)
            },
            {
                path: 'court',
                loadComponent: () =>
                    import('./pages/services/court-valuation/court-valuation.component')
                        .then(m => m.CourtValuationComponent)
            },
            {
                path: 'insurance',
                loadComponent: () =>
                    import('./pages/services/insurance-valuation/insurance-valuation.component')
                        .then(m => m.InsuranceValuationComponent)
            }
        ]
    },
    {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () =>
            import('./login/login.component')
                .then(m => m.LoginComponent)
    },
    {
        path: 'register',
        canActivate: [guestGuard],
        loadComponent: () =>
            import('./register/register.component')
                .then(m => m.RegisterComponent)
    },
    {
        path: 'verify-email',
        canActivate: [guestGuard],
        loadComponent: () =>
            import('./verify-email/verify-email.component')
                .then(m => m.VerifyEmailComponent)
    },
    {
        path: 'forgot-password',
        canActivate: [guestGuard],
        loadComponent: () =>
            import('./forgot-password/forgot-password.component')
                .then(m => m.ForgotPasswordComponent)
    },
    {
        path: 'reset-password',
        canActivate: [guestGuard],
        loadComponent: () =>
            import('./reset-password/reset-password.component')
                .then(m => m.ResetPasswordComponent)
    },
    {
        path: 'join',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./pages/join-valuerone/join-valuerone.component')
                .then(m => m.JoinValuerOneComponent)
    },
    {
        path: 'join-success',
        loadComponent: () =>
            import('./pages/join-success/join-success.component')
                .then(m => m.JoinSuccessComponent)
    },
    {
        path: 'find-valuer',
        loadComponent: () =>
            import('./pages/valuer-search/valuer-search.component')
                .then(m => m.ValuerSearchComponent)
    },
    {
        path: 'valuer/:id',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./pages/valuer-profile/valuer-profile.component')
                .then(m => m.ValuerProfileComponent)
    },

    // ─── Valuer: My Application Status + Payment Upload ─────────────────────
    {
        path: 'my-application',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./pages/my-application/my-application.component')
                .then(m => m.MyApplicationComponent)
    },

    // ─── Admin Panel ────────────────────────────────────────────────────────
    {
        path: 'admin',
        canActivate: [adminGuard],
        loadComponent: () =>
            import('./pages/admin/admin-shell/admin-shell.component')
                .then(m => m.AdminShellComponent),
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            {
                path: 'dashboard',
                loadComponent: () =>
                    import('./pages/admin/admin-dashboard/admin-dashboard.component')
                        .then(m => m.AdminDashboardComponent)
            },
            {
                path: 'valuers',
                loadComponent: () =>
                    import('./pages/admin/admin-valuer-list/admin-valuer-list.component')
                        .then(m => m.AdminValuerListComponent)
            },
            {
                path: 'valuers/:id',
                loadComponent: () =>
                    import('./pages/admin/admin-valuer-detail/admin-valuer-detail.component')
                        .then(m => m.AdminValuerDetailComponent)
            },
            {
                path: 'audit-log',
                loadComponent: () =>
                    import('./pages/admin/admin-audit-log/admin-audit-log.component')
                        .then(m => m.AdminAuditLogComponent)
            }
        ]
    }
];
