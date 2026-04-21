import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../services/wishlist';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './wishlist.html',
  styleUrls: ['./wishlist.css']
})
export class WishlistComponent implements OnInit {

  wishlistItems: Product[] = [];

  // ─── Toast state ───
  showToast = false;
  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  constructor(
    private wishlistService: WishlistService,
    private cartService: CartService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadWishlist();
  }

  loadWishlist(): void {
    this.wishlistItems = this.wishlistService.getWishlist();
  }

  // ─── Remove from wishlist ───
  removeFromWishlist(product: Product): void {
    this.wishlistService.removeFromWishlist(product.id);
    this.wishlistItems = this.wishlistService.getWishlist();
    this.showToastMessage(
      `${product.name} removed from wishlist`,
      'success'
    );
  }

  // ─── Move to cart ───
  moveToCart(product: Product): void {
    const user = this.authService.getCurrentUser();

    if (!user) {
      this.showToastMessage('Please login first', 'error');
      return;
    }

    const cartItem = {
      userId: user.id,
      productId: product.id,
      quantity: 1,
      name: product.name,
      price: product.price
    };

    this.cartService.addToCart(cartItem).subscribe({
      next: () => {
        // Remove from wishlist after adding to cart
        this.wishlistService.removeFromWishlist(product.id);
        this.wishlistItems = this.wishlistService.getWishlist();
        this.showToastMessage(
          `${product.name} moved to cart!`,
          'success'
        );
      },
      error: () => {
        this.showToastMessage('Failed to add to cart', 'error');
      }
    });
  }

  // ─── Move all to cart ───
  moveAllToCart(): void {
    const user = this.authService.getCurrentUser();

    if (!user) {
      this.showToastMessage('Please login first', 'error');
      return;
    }

    if (this.wishlistItems.length === 0) return;

    let completed = 0;
    const total = this.wishlistItems.length;

    this.wishlistItems.forEach(product => {
      const cartItem = {
        userId: user.id,
        productId: product.id,
        quantity: 1,
        name: product.name,
        price: product.price
      };

      this.cartService.addToCart(cartItem).subscribe({
        next: () => {
          completed++;
          if (completed === total) {
            this.wishlistService.clearWishlist();
            this.wishlistItems = [];
            this.showToastMessage(
              'All items moved to cart!',
              'success'
            );
          }
        },
        error: () => {
          completed++;
        }
      });
    });
  }

  // ─── Get star arrays ───
  getFilledStars(rating: number): number[] {
    return Array(Math.floor(rating)).fill(0);
  }

  getEmptyStars(rating: number): number[] {
    return Array(5 - Math.floor(rating)).fill(0);
  }

  // ─── Toast helper ───
  showToastMessage(message: string, type: 'success' | 'error'): void {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }
}
