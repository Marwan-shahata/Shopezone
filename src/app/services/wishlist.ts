import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {

  private readonly STORAGE_KEY = 'shopzone_wishlist';

  // ─── BehaviorSubject for live count (like cart badge) ───
  private wishlistCountSubject = new BehaviorSubject<number>(0);
  wishlistCount$ = this.wishlistCountSubject.asObservable();

  constructor() {
    // Initialize count from localStorage on service creation
    this.updateCount();
  }

  // ─── Get all wishlist items ───
  getWishlist(): Product[] {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (!stored) return [];

    try {
      return JSON.parse(stored) as Product[];
    } catch {
      return [];
    }
  }

  // ─── Add to wishlist ───
  addToWishlist(product: Product): boolean {
    const wishlist = this.getWishlist();

    // Check if already in wishlist
    const exists = wishlist.some(p => p.id === product.id);
    if (exists) return false;

    wishlist.push(product);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(wishlist));
    this.updateCount();
    return true;
  }

  // ─── Remove from wishlist ───
  removeFromWishlist(productId: number): void {
    const wishlist = this.getWishlist();
    const filtered = wishlist.filter(p => p.id !== productId);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
    this.updateCount();
  }

  // ─── Check if product is in wishlist ───
  isInWishlist(productId: number): boolean {
    const wishlist = this.getWishlist();
    return wishlist.some(p => p.id === productId);
  }

  // ─── Toggle wishlist (add if not exists, remove if exists) ───
  toggleWishlist(product: Product): boolean {
    if (this.isInWishlist(product.id)) {
      this.removeFromWishlist(product.id);
      return false; // removed
    } else {
      this.addToWishlist(product);
      return true; // added
    }
  }

  // ─── Clear entire wishlist ───
  clearWishlist(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.updateCount();
  }

  // ─── Update count (private helper) ───
  private updateCount(): void {
    const count = this.getWishlist().length;
    this.wishlistCountSubject.next(count);
  }
}
