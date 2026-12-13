import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'orders',
  },
  {
    path: 'orders',
    title: 'Pedidos en tiempo real',
    loadComponent: () =>
      import('./orders/orders-live.component').then(
        (module) => module.OrdersLiveComponent,
      ),
  },
  {
    path: '**',
    redirectTo: 'orders',
  },
];