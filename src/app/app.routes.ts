import { Routes } from '@angular/router';
import { TabsPage } from './tabs/tabs.page';
import { unlockGuard } from './auth/unlock.guard';

export const routes: Routes = [
  {
    path: 'lock',
    loadComponent: () => import('./auth/lock.page').then(m => m.LockPage),
  },
  {
    path: '',
    component: TabsPage,
    canActivate: [unlockGuard],
    children: [
      {
        path: 'home',
        loadComponent: () => import('./home/home.page').then(m => m.HomePage),
      },
      {
        path: 'budget',
        loadComponent: () => import('./budget/budget.page').then(m => m.BudgetPage),
      },
      {
        path: 'stats',
        loadComponent: () => import('./stats/stats.page').then(m => m.StatsPage),
      },
      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },
];
