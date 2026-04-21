import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';
import { CartItem } from '../../models/cart-item.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './cart.html',
  styleUrls: ['./cart.css']
})
export class CartComponent implements OnInit {

  cartItems: CartItem[] = [];
  isLoading = true;

  // ─── Toast state ───
  showToast = false;
  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  // ─── Order placement state ───
  isPlacingOrder = false;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    const user = this.authService.getCurrentUser();
    if (!user) return;

    this.isLoading = true;
    this.cartService.getCartItems(user.id).subscribe({
      next: (items: CartItem[]) => {
        this.cartItems = items;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  // ─── Called when quantity input changes ───
  // Template-driven: [(ngModel)] updates cartItem.quantity
  // then this method persists it to JSON Server
  onQuantityChange(item: CartItem): void {

    // Enforce minimum of 1
    if (item.quantity < 1) {
      item.quantity = 1;
    }

    // Enforce max of 99
    if (item.quantity > 99) {
      item.quantity = 99;
    }

    // PATCH to JSON Server immediately
    this.cartService.updateQuantity(item.id, item.quantity)
      .subscribe({
        error: () => {
          this.showToastMessage('Failed to update quantity', 'error');
        }
      });
  }

  // ─── Remove item from cart ───
  removeItem(item: CartItem): void {
    this.cartService.removeFromCart(item.id).subscribe({
      next: () => {
        // Remove from local array immediately
        // No need to re-fetch — optimistic update
        this.cartItems = this.cartItems.filter(
          i => i.id !== item.id
        );
        this.showToastMessage(
          `${item.name} removed from cart`,
          'success'
        );
      },
      error: () => {
        this.showToastMessage('Failed to remove item', 'error');
      }
    });
  }

  // ─── Computed total ───
  get orderTotal(): number {
    return this.cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }

  // ─── Place Order ───
  placeOrder(): void {
    const user = this.authService.getCurrentUser();
    if (!user || this.cartItems.length === 0) return;

    this.isPlacingOrder = true;

    const order = {
      userId: user.id,
      total: this.orderTotal,
      status: 'pending' as const,
      date: new Date().toISOString().split('T')[0],
      items: this.cartItems.map(item => ({
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        price: item.price
      }))
    };

    this.orderService.placeOrder(order).subscribe({
      next: () => {
        // Clear cart items from DB one by one
        const deleteRequests = this.cartItems.map(
          item => this.cartService.removeFromCart(item.id)
        );

        // Wait for all deletes then navigate
        let completed = 0;
        deleteRequests.forEach(req => {
          req.subscribe(() => {
            completed++;
            if (completed === deleteRequests.length) {
              this.cartItems = [];
              this.cartService.clearCart();
              this.isPlacingOrder = false;
              this.showToastMessage(
                'Order placed successfully!',
                'success'
              );
              setTimeout(() => {
                this.router.navigate(['/orders']);
              }, 1500);
            }
          });
        });
      },
      error: () => {
        this.isPlacingOrder = false;
        this.showToastMessage('Failed to place order', 'error');
      }
    });
  }

  // ─── Toast helper ───
  showToastMessage(
    message: string,
    type: 'success' | 'error'
  ): void {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }
}
