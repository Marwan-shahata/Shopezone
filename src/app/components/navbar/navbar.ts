import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { User } from '../../models/user.model'
import { WishlistService } from '../../services/wishlist';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})

export class Navbar implements OnInit, OnDestroy {
isLoggedIn = false;
  currentUser: User | null = null;
  cartCount = 0;
  wishlistCount = 0;
  private wishlistSub!: Subscription;

  // Store subscription to clean up on destroy
  private cartSub!: Subscription;

  constructor(
    private authService: AuthService,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Check auth state
    this.isLoggedIn = this.authService.isLoggedIn();
    this.currentUser = this.authService.getCurrentUser();

    // ─── Subscribe to live cart count ───
    // This subscription updates the badge in real time
    // whenever any component adds/removes a cart item
    this.cartSub = this.cartService.cartCount$.subscribe(
      (count: number) => {
        this.cartCount = count;
      }
    );

    // If logged in, load initial cart count
    if (this.isLoggedIn && this.currentUser) {
      this.cartService
        .getCartItems(this.currentUser.id)
        .subscribe();
    }

    // ─── Subscribe to wishlist count ───
    this.wishlistSub = this.wishlistService.wishlistCount$
      .subscribe(count => {
        this.wishlistCount = count;
      });
  }

  // ─── Called by logout button ───
  onLogout(): void {
    this.cartService.clearCart();
    this.authService.logout();
    this.isLoggedIn = false;
    this.currentUser = null;
  }

  // ─── Refresh auth state ───
  // Called when navigating between pages
  refreshAuthState(): void {
    this.isLoggedIn = this.authService.isLoggedIn();
    this.currentUser = this.authService.getCurrentUser();
  }

  // ─── Always unsubscribe on destroy ───
  // Prevents memory leaks
  ngOnDestroy(): void {
    if (this.cartSub) {
      this.cartSub.unsubscribe();
    }
    if (this.cartSub) this.cartSub.unsubscribe();
    if (this.wishlistSub) this.wishlistSub.unsubscribe();
  }
}
