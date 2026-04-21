import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  loginForm!: FormGroup;
  errorMessage = '';
  isLoading = false;
  returnUrl = '/products';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private cartService: CartService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {

    // ─── Redirect if already logged in ───
    // If userId exists in localStorage, no need to login again
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/products']);
      return;
    }

    // ─── Get returnUrl from query params ───
    // AuthGuard passes ?returnUrl=/cart when redirecting
    this.returnUrl = this.route.snapshot.queryParams['returnUrl']
      || '/products';

    // ─── Build the Reactive Form ───
    this.loginForm = this.fb.group({
      email: [
        '',
        [Validators.required, Validators.email]
      ],
      password: [
        '',
        [Validators.required, Validators.minLength(8)]
      ]
    });
  }

  // ─── Getters for easy template access ───
  // Instead of loginForm.get('email') in template
  // we write just: email.invalid, email.errors etc.
  get email() {
    return this.loginForm.get('email')!;
  }

  get password() {
    return this.loginForm.get('password')!;
  }

  // ─── Form Submit ───
  onSubmit(): void {

    // Extra safety check — button should already be disabled
    if (this.loginForm.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';

    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: (users: User[]) => {
        this.isLoading = false;

        if (users.length > 0) {
          // ✅ Login successful
          // Interceptor already saved userId + currentUser
          // Now load cart count for the badge
          const user = users[0];
          this.cartService.getCartItems(user.id).subscribe();

          // Navigate to returnUrl or products
          this.router.navigate([this.returnUrl]);

        } else {
          // ❌ Empty array = wrong credentials
          this.errorMessage = 'Invalid email or password';
        }
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Something went wrong. Please try again.';
      }
    });
  }
}
