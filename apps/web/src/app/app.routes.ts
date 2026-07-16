import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
    title: 'Executive Dashboard — OpsInsight AI',
  },
  {
    path: 'deviations',
    loadComponent: () =>
      import('./pages/deviations/deviations.component').then((m) => m.DeviationsComponent),
    title: 'Deviation Workbench — OpsInsight AI',
  },
  {
    path: 'deviations/:id',
    loadComponent: () =>
      import('./pages/deviation-detail/deviation-detail.component').then(
        (m) => m.DeviationDetailComponent,
      ),
    title: 'Deviation Detail — OpsInsight AI',
  },
  {
    path: 'investigation/:id',
    loadComponent: () =>
      import('./pages/investigation/investigation.component').then(
        (m) => m.InvestigationComponent,
      ),
    title: 'Investigation Brief — OpsInsight AI',
  },
  {
    path: 'audit',
    loadComponent: () =>
      import('./pages/audit/audit.component').then((m) => m.AuditComponent),
    title: 'Audit Trail — OpsInsight AI',
  },
  {
    path: 'portfolio',
    loadComponent: () =>
      import('./pages/portfolio/portfolio.component').then((m) => m.PortfolioComponent),
    title: 'AI Use-Case Portfolio — OpsInsight AI',
  },
  {
    path: 'business-case',
    loadComponent: () =>
      import('./pages/business-case/business-case.component').then(
        (m) => m.BusinessCaseComponent,
      ),
    title: 'Business Case Calculator — OpsInsight AI',
  },
  {
    path: 'about',
    loadComponent: () =>
      import('./pages/about/about.component').then((m) => m.AboutComponent),
    title: 'About — OpsInsight AI',
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
