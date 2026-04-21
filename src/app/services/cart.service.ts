import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CartItem } from '../models/cart-item.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private apiUrl = 'http://localhost:3000';

  // ─── BehaviorSubject: Live Cart Count ───
  // BehaviorSubject holds the CURRENT value and emits
  // it immediately to any new subscriber
  // Start at 0 — no items when app loads
  private cartCountSubject = new BehaviorSubject<number>(0);

  // Public observable — Navbar subscribes to this
  // We expose as Observable (read-only) not BehaviorSubject
  cartCount$ = this.cartCountSubject.asObservable();

  constructor(private http: HttpClient) {}

  // ─── Get cart items for current user ───
  getCartItems(userId: number): Observable<CartItem[]> {
    return this.http
      .get<CartItem[]>(`${this.apiUrl}/cart?userId=${userId}`)
      .pipe(
        tap((items: CartItem[]) => {
          // Update badge count whenever we fetch cart
          this.cartCountSubject.next(items.length);
        })
      );
  }

  // ─── Add item to cart ───
  addToCart(item: Omit<CartItem, 'id'>): Observable<CartItem> {
    return this.http
      .post<CartItem>(`${this.apiUrl}/cart`, item)
      .pipe(
        tap(() => {
          // Increment badge by 1 immediately
          // No need to re-fetch the whole cart
          const current = this.cartCountSubject.getValue();
          this.cartCountSubject.next(current + 1);
        })
      );
  }

  // ─── Update quantity ───
  updateQuantity(id: number, quantity: number): Observable<CartItem> {
    return this.http.patch<CartItem>(
      `${this.apiUrl}/cart/${id}`,
      { quantity }
    );
    // Note: quantity change doesn't affect item COUNT
    // so we don't update cartCountSubject here
  }

  // ─── Remove item from cart ───
  removeFromCart(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/cart/${id}`)
      .pipe(
        tap(() => {
          // Decrement badge by 1 immediately
          const current = this.cartCountSubject.getValue();
          this.cartCountSubject.next(Math.max(0, current - 1));
        })
      );
  }

  // ─── Clear cart (used after placing order) ───
  clearCart(): void {
    this.cartCountSubject.next(0);
  }

  // ─── Set count directly (used on login) ───
  setCartCount(count: number): void {
    this.cartCountSubject.next(count);
  }
}
