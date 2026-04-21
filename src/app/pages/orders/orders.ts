import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { Order } from '../../models/order.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './orders.html',
  styleUrls: ['./orders.css']
})
export class OrdersComponent implements OnInit {

  orders: Order[] = [];
  isLoading = true;

  // ─── Track which orders are expanded ───
  // Key = order.id, Value = true/false
  // Using a Record type — no 'any' allowed!
  expandedOrders: Record<number, boolean> = {};

  constructor(
    private orderService: OrderService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    const user = this.authService.getCurrentUser();
    if (!user) return;

    this.isLoading = true;
    this.orderService.getOrders(user.id).subscribe({
      next: (orders: Order[]) => {

        // Show newest orders first
        this.orders = orders.sort(
          (a, b) => new Date(b.date).getTime()
                  - new Date(a.date).getTime()
        );

        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  // ─── Toggle expand/collapse for order items ───
  toggleOrder(orderId: number): void {
    this.expandedOrders[orderId] =
      !this.expandedOrders[orderId];
  }

  isExpanded(orderId: number): boolean {
    return !!this.expandedOrders[orderId];
  }

  // ─── Status badge CSS classes ───
  // Returns DaisyUI badge color class based on status
  getStatusClass(
    status: Order['status']
  ): string {
    const statusMap: Record<Order['status'], string> = {
      'pending':    'badge-warning',
      'processing': 'badge-info',
      'delivered':  'badge-success',
      'cancelled':  'badge-error'
    };
    return statusMap[status];
  }

  // ─── Status label (capitalized) ───
  getStatusLabel(status: Order['status']): string {
    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  // ─── Order item total ───
  getOrderItemTotal(
    price: number,
    quantity: number
  ): number {
    return price * quantity;
  }
}
