import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'public', pathMatch: 'full' },
  {
    path: 'public',
    loadComponent: () =>
      import('./components/public-display/public-display.component').then(
        (m) => m.PublicDisplayComponent
      ),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./components/investorlogin/investorlogin.component').then(
        (m) => m.InvestorloginComponent
      ),
  },
  {
    path: 'investorscreen',
    loadComponent: () =>
      import('./components/investorscreen/investorscreen.component').then(
        (m) => m.InvestorscreenComponent
      ),
  },
];
