import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import {  Order } from '../../models/order.model';
import { User,  } from '../../models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class ProfileComponent implements OnInit {

  // ─── Read directly from localStorage ───
  // No API call needed — getCurrentUser() parses
  // the 'currentUser' key saved by the interceptor
  currentUser: User | null = null;
  userId: string | null = null;

  // ─── Order stats ───
  orders: Order[] = [];
  isLoadingOrders = true;

  // ─── Active sidebar section ───
  activeSection: 'profile' | 'orders' = 'profile';

  constructor(
    private authService: AuthService,
    private cartService: CartService,
    private orderService: OrderService
  ) {}

  ngOnInit(): void {

    // ─── Read from localStorage ───
    // This is proof the interceptor worked correctly
    this.currentUser = this.authService.getCurrentUser();
    this.userId = localStorage.getItem('userId');

    // Load order count for profile stats
    if (this.currentUser) {
      this.orderService.getOrders(this.currentUser.id)
        .subscribe({
          next: (orders: Order[]) => {
            this.orders = orders;
            this.isLoadingOrders = false;
          },
          error: () => {
            this.isLoadingOrders = false;
          }
        });
    }
  }

  // ─── Logout ───
  onLogout(): void {
    this.cartService.clearCart();
    this.authService.logout();
  }

  // ─── Get user initials for avatar ───
  getInitials(): string {
    if (!this.currentUser?.name) return '?';
    return this.currentUser.name
      .split(' ')
      .map((n: string) => n.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  }

  // ─── Count orders by status ───
  getOrderCountByStatus(
    status: Order['status']
  ): number {
    return this.orders.filter(
      o => o.status === status
    ).length;
  }

  // ─── Get total spent ───
  get totalSpent(): number {
    return this.orders.reduce(
      (sum, order) => sum + order.total,
      0
    );
  }
}
