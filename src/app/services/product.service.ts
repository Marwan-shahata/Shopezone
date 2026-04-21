import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl = 'http://localhost:3000';

  // ─── Simple in-memory cache ───
  private productsCache: Product[] | null = null;
  private productCache: Map<number, Product> = new Map();

  constructor(private http: HttpClient) {}

  getAllProducts(): Observable<Product[]> {

    // Return cached data if available
    if (this.productsCache) {
      return of(this.productsCache);
    }

    return this.http.get<Product[]>(`${this.apiUrl}/products`).pipe(
      tap(products => {
        // Save to cache
        this.productsCache = products;
        // Also cache each product individually
        products.forEach(p => this.productCache.set(p.id, p));
      })
    );
  }

  getProductById(id: number): Observable<Product> {

    // Return cached product if available
    // This is why detail page loads instantly after visiting list
    const cached = this.productCache.get(id);
    if (cached) {
      return of(cached);
    }

    return this.http.get<Product>(
      `${this.apiUrl}/products/${id}`
    ).pipe(
      tap(product => {
        this.productCache.set(id, product);
      })
    );
  }

  getByCategory(category: string): Observable<Product[]> {
    return this.http.get<Product[]>(
      `${this.apiUrl}/products?category=${category}`
    );
  }

  // ─── Clear cache (call if products change) ───
  clearCache(): void {
    this.productsCache = null;
    this.productCache.clear();
  }
}
