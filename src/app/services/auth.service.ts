import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'http://localhost:3000';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  // ✅ Called by LoginComponent
  // Returns Observable<User[]> because JSON Server
  // always returns an array when using query params
  login(email: string, password: string): Observable<User[]> {
    return this.http.get<User[]>(
      `${this.apiUrl}/users?email=${email}&password=${password}`
    );
  }

  // ✅ Called by RegisterComponent
  register(user: Omit<User, 'id'>): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/users`, user);
  }

  // ✅ Called by AuthGuard + Navbar
  isLoggedIn(): boolean {
    const userId = localStorage.getItem('userId');
    return userId !== null && userId !== '';
  }

  // ✅ Called by ProfileComponent + Navbar
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) return null;
    return JSON.parse(userStr) as User;
  }

  // ✅ Called by Navbar logout button
  // ONLY place where localStorage is cleared
  logout(): void {
    localStorage.removeItem('userId');
    localStorage.removeItem('currentUser');
    this.router.navigate(['/login']);
  }
}
