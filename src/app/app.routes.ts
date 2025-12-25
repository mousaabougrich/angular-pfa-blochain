import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Dashboard } from './pages/dashboard/dashboard';
import { Blockchain } from './pages/blockchain/blockchain';
import { Users } from './pages/users/users';
import { Staking } from './pages/staking/staking';
import { Settings } from './pages/settings/settings';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  // Redirect root to login
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  
  // Auth routes
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  
  // Admin Dashboard routes (protected)
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'blockchain', component: Blockchain, canActivate: [authGuard] },
  { path: 'users', component: Users, canActivate: [authGuard] },
  { path: 'staking', component: Staking, canActivate: [authGuard] },
  { path: 'settings', component: Settings, canActivate: [authGuard] },
  
  // Fallback - redirect to login
  { path: '**', redirectTo: '/login' }
];