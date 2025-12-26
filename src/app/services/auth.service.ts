import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  fullName?: string;
  phoneNumber?: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
  fullName: string;
  roles: string[];
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;
  private readonly flashSuccessKey = 'flashSuccessMessage';

  setFlashSuccessMessage(message: string): void {
    localStorage.setItem(this.flashSuccessKey, message);
  }

  consumeFlashSuccessMessage(): string {
    const message = localStorage.getItem(this.flashSuccessKey) ?? '';
    if (message) {
      localStorage.removeItem(this.flashSuccessKey);
    }
    return message;
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, credentials)
      .pipe(
        tap(response => {
          // Store token and user info in localStorage
          localStorage.setItem('authToken', response.token);
          localStorage.setItem('userRole', response.roles.join(','));
          localStorage.setItem('userId', response.id.toString());
          localStorage.setItem('username', response.username);
        })
      );
  }

  register(userData: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/register`, userData)
      .pipe(
        tap(response => {
          // Store token and user info in localStorage
          localStorage.setItem('authToken', response.token);
          localStorage.setItem('userRole', response.roles.join(','));
          localStorage.setItem('userId', response.id.toString());
          localStorage.setItem('username', response.username);
        })
      );
  }

  logout(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
  }

  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getUserRoles(): string[] {
    const roles = localStorage.getItem('userRole');
    return roles ? roles.split(',') : [];
  }

  hasRole(role: string): boolean {
    return this.getUserRoles().includes(role);
  }
}
