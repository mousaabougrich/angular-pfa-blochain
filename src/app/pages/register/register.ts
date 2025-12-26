import { Component, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ThemeToggle } from '../../components/theme-toggle/theme-toggle';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ThemeToggle],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class Register {
  username = signal('');
  email = signal('');
  password = signal('');
  confirmPassword = signal('');
  fullName = signal('');
  phoneNumber = signal('');
  errorMessage = signal('');
  isLoading = signal(false);
  showPassword = signal(false);
  showConfirmPassword = signal(false);

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  togglePasswordVisibility() {
    this.showPassword.set(!this.showPassword());
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword.set(!this.showConfirmPassword());
  }

  onRegister() {
    this.errorMessage.set('');

    const username = this.username().trim();
    const email = this.email().trim();
    const password = this.password().trim();
    const confirmPassword = this.confirmPassword().trim();
    const phoneNumber = this.phoneNumber().trim();

    // Validation
    if (!username || !email || !password) {
      this.errorMessage.set('Please fill in all required fields');
      return;
    }

    if (username.length < 3) {
      this.errorMessage.set('Username must be at least 3 characters long');
      return;
    }

    if (password !== confirmPassword) {
      this.errorMessage.set('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      this.errorMessage.set('Password must be at least 6 characters long');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      this.errorMessage.set('Please enter a valid email address');
      return;
    }

    // Phone validation (optional). If provided, require E.164-like format: +[country][number]
    if (phoneNumber) {
      const phoneRegex = /^\+[1-9]\d{7,14}$/;
      if (!phoneRegex.test(phoneNumber)) {
        this.errorMessage.set('Invalid phone number format');
        return;
      }
    }

    this.isLoading.set(true);

    this.authService.register({
      username,
      email,
      password: this.password(),
      fullName: this.fullName().trim() || undefined,
      phoneNumber: phoneNumber || undefined
    }).subscribe({
      next: () => {
        this.authService.setFlashSuccessMessage('Registration successful');
        // Redirect to dashboard on successful registration
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.isLoading.set(false);
        if (error.status === 400) {
          const errorMsg = error.error?.message || 'Registration failed. Username or email may already exist.';
          this.errorMessage.set(errorMsg);
        } else if (error.status === 0) {
          this.errorMessage.set('Unable to connect to server. Please check your connection.');
        } else {
          this.errorMessage.set('Registration failed. Please try again later.');
        }
      }
    });
  }

  updateUsername(event: Event) {
    const input = event.target as HTMLInputElement;
    this.username.set(input.value);
  }

  updateEmail(event: Event) {
    const input = event.target as HTMLInputElement;
    this.email.set(input.value);
  }

  updatePassword(event: Event) {
    const input = event.target as HTMLInputElement;
    this.password.set(input.value);
  }

  updateConfirmPassword(event: Event) {
    const input = event.target as HTMLInputElement;
    this.confirmPassword.set(input.value);
  }

  updateFullName(event: Event) {
    const input = event.target as HTMLInputElement;
    this.fullName.set(input.value);
  }

  updatePhoneNumber(event: Event) {
    const input = event.target as HTMLInputElement;
    this.phoneNumber.set(input.value);
  }
}
