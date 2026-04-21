import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'products',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component')
        .then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register')
        .then(m => m.RegisterComponent)
  },
  {
    path: 'products',
    loadComponent: () =>
      import('./pages/product-list/product-list')
        .then(m => m.ProductListComponent)
  },
  {
    path: 'products/:id',
    loadComponent: () =>
      import('./pages/product-detail/product-detail')
        .then(m => m.ProductDetailComponent)
  },
  {
    // 🔒 Protected Route
    path: 'cart',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/cart/cart')
        .then(m => m.CartComponent)
  },
  {
    // 🔒 Protected Route
    path: 'orders',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/orders/orders')
        .then(m => m.OrdersComponent)
  },
  {
    // 🔒 Protected Route
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/profile/profile')
        .then(m => m.ProfileComponent)
  },
  {
  path: 'about',
  loadComponent: () =>
    import('./pages/about/about')
      .then(m => m.AboutComponent)
  },
{
  path: 'wishlist',
  loadComponent: () =>
    import('./pages/wishlist/wishlist')
      .then(m => m.WishlistComponent)
},
  {
    path: '**',
    loadComponent: () =>
      import('./components/not-found/not-found')
        .then(m => m.NotFoundComponent)
  },

];
