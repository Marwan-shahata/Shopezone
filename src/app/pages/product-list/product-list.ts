import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/product.model';
import { WishlistService } from '../../services/wishlist';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './product-list.html',
  styleUrls: ['./product-list.css']
})
export class ProductListComponent implements OnInit {

  // ─── All products from API ───
  allProducts: Product[] = [];

  // ─── Available categories for dropdown ───
  categories: string[] = ['All', 'Electronics', 'Fashion', 'Home', 'Sports'];

  // ─── Filter state — bound with [(ngModel)] ───
  searchTerm = '';
  selectedCategory = 'All';

  // ─── UI state ───
  isLoading = true;
  toastMessage = '';
  showToast = false;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
    private wishlistService: WishlistService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  // loadProducts(): void {
  //   this.isLoading = true;
  //   this.productService.getAllProducts().subscribe({
  //     next: (products: Product[]) => {
  //       this.allProducts = products;
  //       this.isLoading = false;
  //     },
  //     error: () => {
  //       this.isLoading = false;
  //     }
  //   });
  // }
  loadProducts(): void {
  this.isLoading = true;
  this.productService.getAllProducts().subscribe({
    next: (products: Product[]) => {
      console.log('✅ Products loaded:', products);
      this.allProducts = products;
      this.isLoading = false;
    },
    error: (err) => {
      console.error('❌ Error loading products:', err);
      this.isLoading = false;
    }
  });
  this.startAutoSlide();


}

  // ─── Computed filtered list ───
  // This GETTER runs every time Angular checks for changes
  // Both filters are always active simultaneously
  get filteredProducts(): Product[] {
    return this.allProducts.filter(product => {

      // Search filter — case insensitive name match
      const matchesSearch = product.name
        .toLowerCase()
        .includes(this.searchTerm.toLowerCase().trim());

      // Category filter — 'All' means no category filter
      const matchesCategory =
        this.selectedCategory === 'All' ||
        product.category === this.selectedCategory;

      // Product must satisfy BOTH conditions
      return matchesSearch && matchesCategory;
    });
  }

  // ─── Star rating helper ───
  // Returns array for *ngFor to render stars
  getStars(rating: number): number[] {
    return Array(Math.floor(rating)).fill(0);
  }

  // ─── Add to cart ───
  addToCart(product: Product): void {

    const currentUser = this.authService.getCurrentUser();

    if (!currentUser) {
      this.showToastMessage('Please login to add items to cart');
      return;
    }

    const cartItem = {
      userId: currentUser.id,
      productId: product.id,
      quantity: 1,
      name: product.name,
      price: product.price
    };

    this.cartService.addToCart(cartItem).subscribe({
      next: () => {
        this.showToastMessage(`${product.name} added to cart!`);
      },
      error: () => {
        this.showToastMessage('Failed to add item. Try again.');
      }
    });
  }
  // ─── NEW: Toggle Wishlist ───
  toggleWishlist(product: Product, event: Event): void {
    event.stopPropagation();

    const added = this.wishlistService.toggleWishlist(product);

    if (added) {
      this.showToastMessage(`${product.name} added to wishlist! ❤️`);
    } else {
      this.showToastMessage(`${product.name} removed from wishlist`);
    }
  }

  // ─── NEW: Check if in wishlist ───
  isInWishlist(productId: number): boolean {
    return this.wishlistService.isInWishlist(productId);
  }


  // ─── Toast notification ───
  showToastMessage(message: string): void {
    this.toastMessage = message;
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }

currentSlide = 0;
interval: any;
touchStartX = 0;
touchEndX = 0;

slides = [
  {
    subtitle: 'iPhone 14 Series',
    title: 'Up to 10% off Voucher',
    image: 'http://localhost:4200/iphone.png'

  },
  {
    subtitle: 'Nebusi men\'s watches',
    title: 'Discount 20%',
    image: 'http://localhost:4200/watch.png'
  },
  {
    subtitle: 'Accessories',
    title: 'Best Deals',
    image: 'perfum.jpg'
  }
];



// AUTO SLIDE
startAutoSlide() {
  this.interval = setInterval(() => {
    this.next();
  }, 500);
}

pauseSlide() {
  clearInterval(this.interval);
}

// NAVIGATION
next() {
  this.currentSlide = (this.currentSlide + 1) % this.slides.length;
}

prev() {
  this.currentSlide =
    (this.currentSlide - 1 + this.slides.length) % this.slides.length;
}

goToSlide(index: number) {
  this.currentSlide = index;
}

// SWIPE (Mobile 🔥)
onTouchStart(event: TouchEvent) {
  this.touchStartX = event.changedTouches[0].screenX;
}

onTouchEnd(event: TouchEvent) {
  this.touchEndX = event.changedTouches[0].screenX;

  if (this.touchEndX < this.touchStartX - 50) {
    this.next(); // swipe left
  }

  if (this.touchEndX > this.touchStartX + 50) {
    this.prev(); // swipe right
  }
}

ngOnDestroy() {
  clearInterval(this.interval);
}

}
