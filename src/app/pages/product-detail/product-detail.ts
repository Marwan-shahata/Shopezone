import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/product.model';
import { WishlistService } from '../../services/wishlist';
import { ChangeDetectorRef } from '@angular/core'; 
@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-detail.html',
  styleUrls: ['./product-detail.css']
})
export class ProductDetailComponent implements OnInit {

  product: Product | null = null;
  isLoading = true;
  notFound = false;

  // ─── Quantity state ───
  quantity = 1;

  // ─── Toast state ───
  showToast = false;
  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private wishlistService: WishlistService

  ) {}

  ngOnInit(): void {
    // ─── Why ActivatedRoute? ───
    // ActivatedRoute gives us access to the current
    // route's parameters. For /products/3, it reads "3"
    // snapshot = read once (no need to track changes here)
    const idParam = this.route.snapshot.paramMap.get('id');

    if (!idParam) {
      this.router.navigate(['/products']);
      return;
    }

    const productId = Number(idParam);

    // Guard against non-numeric IDs in URL
    if (isNaN(productId)) {
      this.router.navigate(['/products']);
      return;
    }

    this.loadProduct(productId);
  }

  loadProduct(id: number): void {
  this.isLoading = true;
  this.productService.getProductById(id).subscribe({
    next: (product: Product) => {
      this.product = product;
      this.isLoading = false;

      this.cdr.detectChanges();
    },
    error: (err) => {
      this.isLoading = false;
      this.notFound = true;
      this.cdr.detectChanges();
    }
  });
}
  // ─── Quantity controls ───
  incrementQuantity(): void {
    if (this.product && this.quantity < this.product.stock) {
      this.quantity++;
    }
  }

  decrementQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  // ─── Validate quantity input ───
  // Called when user manually types in the input
  onQuantityChange(): void {
    if (!this.product) return;

    if (this.quantity < 1) {
      this.quantity = 1;
    }
    if (this.quantity > this.product.stock) {
      this.quantity = this.product.stock;
    }
  }

  // ─── Check if quantity is valid ───
  get isQuantityValid(): boolean {
    if (!this.product) return false;
    return this.quantity >= 1 && this.quantity <= this.product.stock;
  }

  // ─── Add to cart ───
  addToCart(): void {
    if (!this.product) return;

    const currentUser = this.authService.getCurrentUser();

    if (!currentUser) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: `/products/${this.product.id}` }
      });
      return;
    }

    if (!this.isQuantityValid) return;

    const cartItem = {
      userId: currentUser.id,
      productId: this.product.id,
      quantity: this.quantity,
      name: this.product.name,
      price: this.product.price
    };

    this.cartService.addToCart(cartItem).subscribe({
      next: () => {
        this.showToastMessage(
          `${this.product!.name} added to cart!`,
          'success'
        );
      },
      error: () => {
        this.showToastMessage(
          'Failed to add item. Try again.',
          'error'
        );
      }
    });
  }

  // ─── Star rating helpers ───
  getFilledStars(rating: number): number[] {
    return Array(Math.floor(rating)).fill(0);
  }

  getEmptyStars(rating: number): number[] {
    return Array(5 - Math.floor(rating)).fill(0);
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
  // ─── NEW: Toggle Wishlist ───
  toggleWishlist(): void {
    if (!this.product) return;

    const added = this.wishlistService.toggleWishlist(this.product);

    if (added) {
      this.showToastMessage(
        `${this.product.name} added to wishlist! ❤️`,
        'success'
      );
    } else {
      this.showToastMessage(
        `${this.product.name} removed from wishlist`,
        'success'
      );
    }
  }

  // ─── NEW: Check if in wishlist ───
  isInWishlist(): boolean {
    if (!this.product) return false;
    return this.wishlistService.isInWishlist(this.product.id);
  }
}
