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

    // Validation
    if (!this.username().trim() || !this.email().trim() || !this.password().trim()) {
      this.errorMessage.set('Please fill in all required fields');
      return;
    }

    if (this.password() !== this.confirmPassword()) {
      this.errorMessage.set('Passwords do not match');
      return;
    }

    if (this.password().length < 6) {
      this.errorMessage.set('Password must be at least 6 characters long');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email().trim())) {
      this.errorMessage.set('Please enter a valid email address');
      return;
    }

    this.isLoading.set(true);

    this.authService.register({
      username: this.username().trim(),
      email: this.email().trim(),
      password: this.password(),
      fullName: this.fullName().trim() || undefined,
      phoneNumber: this.phoneNumber().trim() || undefined
    }).subscribe({
      next: () => {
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
