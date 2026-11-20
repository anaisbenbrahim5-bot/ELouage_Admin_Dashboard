import { Routes } from '@angular/router';
import { LigneComponent } from './components/pages/ligne-component/ligne-component';
import { SidebarLayout } from './components/layouts/sidebar-layout/sidebar-layout';
import { LouagisteComponent } from './components/pages/louagiste-component/louagiste-component';
import { PlanningComponent } from './components/pages/planning-component/planning-component';
import { StationComponent } from './components/pages/station-component/station-component';
import { LoginComponent } from './components/pages/login-component/login-component';
import { authGuard } from './gaurds/auth-guard';
import { PassagerComponent } from './components/pages/passager-component/passager-component';
import { PlainteComponent } from './components/pages/plainte-component/plainte-component';

export const routes: Routes = [
      {path: 'login',component: LoginComponent},
      {
    path: '',
    component: SidebarLayout,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'lignes', pathMatch: 'full' },
      { path: 'lignes', component: LigneComponent },
      { path: 'stations', component: StationComponent },
      { path: 'louagistes', component: LouagisteComponent },
      {path: 'passagers', component : PassagerComponent},
      { path: 'plannings', component: PlanningComponent },
      {path : 'plaintes', component:PlainteComponent}
    ]
  },
  { path: '**', redirectTo: 'lignes' }
];
