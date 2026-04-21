import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { mustMatch } from '../../validators/must-match.validator';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent implements OnInit {

  registerForm!: FormGroup;
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {

    // ─── Redirect if already logged in ───
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/products']);
      return;
    }

    // ─── Build Reactive Form ───
    this.registerForm = this.fb.group(
      {
        name: [
          '',
          [Validators.required, Validators.minLength(3)]
        ],
        email: [
          '',
          [Validators.required, Validators.email]
        ],
        password: [
          '',
          [Validators.required, Validators.minLength(8)]
        ],
        confirmPassword: [
          '',
          Validators.required
        ]
      },
      {
        // ─── Apply mustMatch at FormGroup level ───
        // This validator runs every time ANY field changes
        // It has access to ALL controls in the group
        validators: mustMatch('password', 'confirmPassword')
      }
    );
  }

  // ─── Getters for clean template access ───
  get name() { return this.registerForm.get('name')!; }
  get email() { return this.registerForm.get('email')!; }
  get password() { return this.registerForm.get('password')!; }
  get confirmPassword() {
    return this.registerForm.get('confirmPassword')!;
  }

  onSubmit(): void {
    if (this.registerForm.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // ─── Build user object without id ───
    // JSON Server auto-generates the id
    const newUser = {
      name: this.name.value,
      email: this.email.value,
      password: this.password.value,
      role: 'user' as const   // type assertion for union type
    };

    this.authService.register(newUser).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = 'Account created! Please log in.';

        // Navigate to login after short delay
        // so user can see the success message
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Registration failed. Please try again.';
      }
    });
  }
}
