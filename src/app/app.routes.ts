import { Routes } from '@angular/router';

import { authGuard } from './guards/auth-guard';

import { LoginComponent } from './components/login/login';
import { MainComponent } from './components/main/main';
import { HomeRedirectComponent } from './components/home-redirect/home-redirect';

import { DashboardComponent } from './components/dashboard/dashboard';
import { ProduitComponent } from './components/produits/produits';
import { AchatsComponent } from './components/achats/achats';
import { VentesComponent } from './components/ventes/ventes';
import { DepensesComponent } from './components/depenses/depenses';
import { BeneficesPertesComponent } from './components/beneficePertes/beneficePertes';
import { UserComponent } from './components/users/users';
import { SettingsComponent } from './components/settings/settings';

export const routes: Routes = [

  // ==========================
  // Page par défaut
  // ==========================
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  // ==========================
  // Login
  // ==========================
  {
    path: 'login',
    component: LoginComponent
  },

  // ==========================
  // Application
  // ==========================
  {
    path: 'main',
    component: MainComponent,
    canActivate: [authGuard],

    children: [

      // Redirection intelligente
      {
        path: '',
        component: HomeRedirectComponent
      },

      {
        path: 'dashboard',
        component: DashboardComponent
      },

      {
        path: 'produits',
        component: ProduitComponent
      },

      {
        path: 'achats',
        component: AchatsComponent
      },

      {
        path: 'ventes',
        component: VentesComponent
      },

      {
        path: 'depenses',
        component: DepensesComponent
      },

      {
        path: 'beneficesPertes',
        component: BeneficesPertesComponent
      },

      {
        path: 'users',
        component: UserComponent
      },
      {
        path: 'settings',
        component: SettingsComponent
      }

    ]

  },

  // ==========================
  // Route inexistante
  // ==========================
  {
    path: '**',
    redirectTo: 'login'
  }

];